// routes/Feed/feed-index.mjs

import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import multer from 'multer';
import dotenv from 'dotenv';
import { v2 as cloudinary } from 'cloudinary';
import { isAuthenticatedUser } from '../../middlewares/jwt-authenticator.mjs';

dotenv.config();

const router = Router();
const prisma = new PrismaClient();

// Multer setup for file uploads (in-memory)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB per file
    files: 10
  },
  fileFilter(req, file, cb) {
    const allowedTypes = [
      'image/jpeg', 'image/jpg', 'image/png', 'image/gif',
      'video/mp4', 'video/mov', 'video/quicktime',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type: ${file.mimetype}. Only images, videos, and documents allowed.`));
    }
  }
});

// Cloudinary config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Helper: Upload buffer to Cloudinary
const uploadToCloudinary = async (buffer, folder = 'feed_attachments') => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result) => {
        if (error) return reject(new Error(`Cloudinary upload failed: ${error.message}`));
        resolve(result);
      }
    );
    uploadStream.end(buffer);
  });
};

// Socket.IO instance (set from server-index.mjs)
let io = null;
export const setSocketIO = (socketIO) => {
  io = socketIO;
  console.log('Socket.IO set for feed module');
};



// GET /api/feed - Get all posts with author info and likes
router.get('/', isAuthenticatedUser, async (req, res) => {
  try {
  console.log('🔐 GET /api/feed - req.user =', req.user);
  console.log('🍪 req.cookies =', req.cookies);
  console.log('📡 Starting fetch posts...');

    const posts = await prisma.post.findMany({
      include: {
        author: {
          select: {
            user_id: true,
            name: true,
            email: true,
            profile_picture: true
          }
        },
        likes: true, // Fetch all likes to calculate counts and check status
        _count: {
          select: { comments: true }
        }
      },
      orderBy: { createdAt: 'desc' } // Usually feed is descending
    });

    const sanitized = posts.map(post => {
      // Calculate counts
      const likeCount = post.likes.filter(l => l.type === 'LIKE').length;
      const dislikeCount = post.likes.filter(l => l.type === 'DISLIKE').length;

      // Check if current user liked
      const userLike = post.likes.find(l => l.userId === userId);
      const isLiked = userLike?.type === 'LIKE';

      // Remove raw likes array to save bandwidth if not needed, or keep for detail
      // Here we just return the aggregates
      const { likes, ...postData } = post;

      return {
        ...postData,
        likes: likeCount,
        dislikes: dislikeCount,
        isLiked,
        comments: post._count.comments,
        attachments: Array.isArray(post.attachments) ? post.attachments : []
      };
    });

    console.log(`✅ Fetched ${sanitized.length} posts`);
    res.json(sanitized);
  } catch (error) {
    console.error('🚨 Fetch posts error:', error);
    res.status(500).json({ error: 'Failed to load feed' });
  }
});

// POST /api/feed - Create a new post
router.post('/', isAuthenticatedUser, upload.array('attachments', 10), async (req, res) => {
  const { content, tag } = req.body;
  const authorId = req.user.user_id;

  try {
    // Validate: either content or attachment
    const hasContent = content && content.trim().length > 0;
    const hasAttachments = req.files && req.files.length > 0;

    if (!hasContent && !hasAttachments) {
      return res.status(400).json({
        error: 'Post must have either text content or at least one attachment.'
      });
    }

    // Validate tag
    const upperTag = (tag || '').trim().toUpperCase();
    if (!['REIT', 'SSB'].includes(upperTag)) {
      return res.status(400).json({ error: 'Tag must be REIT or SSB' });
    }

    // Upload files to Cloudinary
    const attachments = [];
    if (hasAttachments) {
      for (const file of req.files) {
        try {
          const result = await uploadToCloudinary(file.buffer);
          attachments.push({
            filename: file.originalname,
            url: result.secure_url,
            type: result.resource_type,
            format: result.format,
            size: result.bytes
          });
        } catch (uploadError) {
          console.error(' Cloudinary upload failed:', uploadError.message);
          return res.status(500).json({ error: 'File upload failed' });
        }
      }
    }

    // Save post to DB (uses post_id as primary key)
    const post = await prisma.post.create({
      data: {
        content: hasContent ? content.trim() : null,
        tag: upperTag,
        attachments,
        authorId
      },
      include: {
        author: {
          select: {
            user_id: true,
            name: true,
            email: true,
            profile_picture: true
          }
        }
      }
    });

    console.log(` Post created by ${authorId}: ${post.post_id}`);

    // Emit real-time event
    if (io) {
      io.emit('post:created', {
        ...post,
        attachments
      });
    }

    res.status(201).json(post);
  } catch (error) {
    console.error(' Create post error:', error);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

// DELETE /api/feed/:post_id - Delete own post
router.delete('/:post_id', isAuthenticatedUser, async (req, res) => {
  const { post_id } = req.params;
  const userId = req.user.user_id;

  try {
    const post = await prisma.post.findUnique({
      where: { post_id }
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (post.authorId !== userId) {
      console.log(`❌ User ${userId} tried to delete post ${post_id} (author: ${post.authorId})`);
      return res.status(403).json({ error: 'Not authorized to delete this post' });
    }

    await prisma.post.delete({ where: { post_id } });

    console.log(`✅ Post deleted: ${post_id}`);

    // Emit real-time delete event
    if (io) {
      io.emit('post:deleted', post_id);
    }

    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('🚨 Delete post error:', error);
    res.status(500).json({ error: 'Failed to delete post' });
  }
});

// POST /feed/:post_id/like
// POST /feed/:post_id/like
router.post('/:post_id/like', isAuthenticatedUser, async (req, res) => {
  const { post_id } = req.params;
  const { type } = req.body; // "LIKE", "DISLIKE", or null
  const userId = req.user.user_id;

  try {
    const likeWhere = { userId_postId: { userId, postId: post_id } };
    const existing = await prisma.like.findUnique({
      where: likeWhere
    });

    if (type === null) {
      // Remove like
      if (existing) {
        await prisma.like.delete({ where: likeWhere });
      }
    } else {
      // Create or update like
      if (existing) {
        await prisma.like.update({
          where: likeWhere,
          data: { type }
        });
      } else {
        await prisma.like.create({
          data: { userId, postId: post_id, type }
        });
      }
    }

    // Get updated counts
    const likes = await prisma.like.groupBy({
      by: ['type'],
      _count: true,
      where: { postId: post_id }
    });

    const counts = { LIKE: 0, DISLIKE: 0 };
    likes.forEach(l => counts[l.type] = l._count);

    // Real-time update
    if (io) io.emit('post:liked', { post_id, likes: counts });

    res.json(counts);
  } catch (err) {
    console.error('Failed to update like:', err);
    res.status(500).json({ error: 'Failed to like' });
  }
});

// GET /feed/:post_id/like - Get like/dislike counts
router.get('/:post_id/like', async (req, res) => {
  const { post_id } = req.params;

  try {
    const likes = await prisma.like.groupBy({
      by: ['type'],
      _count: true,
      where: { postId: post_id }
    });

    const counts = {
      LIKE: 0,
      DISLIKE: 0
    };

    likes.forEach(l => {
      if (l.type === 'LIKE') counts.LIKE = l._count;
      if (l.type === 'DISLIKE') counts.DISLIKE = l._count;
    });

    res.json(counts);
  } catch (err) {
    console.error('Failed to load like counts:', err);
    res.status(500).json({ error: 'Failed to load like counts' });
  }
});

// POST /feed/:post_id/comment
router.post('/:post_id/comment', isAuthenticatedUser, async (req, res) => {
  const { post_id } = req.params;
  const { content } = req.body;
  const userId = req.user.user_id;

  try {
    const comment = await prisma.comment.create({
      data: {
        content,
        userId,
        postId: post_id
      },
      include: {
        user: {
          select: { name: true, profile_picture: true }
        }
      }
    });

    const count = await prisma.comment.count({ where: { postId: post_id } });

    if (io) io.emit('post:commented', { post_id, comment, count });

    res.json({ comment, count });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to comment' });
  }
});

// GET /feed/:post_id/comments
router.get('/:post_id/comments', async (req, res) => {
  const { post_id } = req.params;
  try {
    const comments = await prisma.comment.findMany({
      where: { postId: post_id },
      include: {
        user: {
          select: { name: true, profile_picture: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load comments' });
  }
});

export default router;