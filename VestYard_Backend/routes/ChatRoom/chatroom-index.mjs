import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { isAuthenticatedUser } from '../../middlewares/jwt-authenticator.mjs';
import { check, validationResult } from 'express-validator';
import rateLimit from 'express-rate-limit';

const router = Router();
const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'], // Enable logging
});

// Rate limiting
const sendMessageLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // 30 messages per minute
  keyGenerator: (req) => req.user.user_id
});

// Multer setup with limits and file type validation
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'video/mp4', 'video/mpeg'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'), false);
    }
  }
});

// Cloudinary config with validation
// Cloudinary config with validation
const requiredEnvVars = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'];
requiredEnvVars.forEach((varName) => {
  if (!process.env[varName]) {
    console.warn(`Missing environment variable: ${varName} (Chat uploads will fail)`);
  }
});
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Helper: Upload buffer to Cloudinary
const uploadToCloudinary = async (buffer, folder = 'chat_files') => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'auto' },
      (error, result) => {
        if (error) return reject(new Error(`Upload failed: ${error.message}`));
        resolve(result);
      }
    );
    uploadStream.end(buffer);
  });
};

// Socket.IO instance
let io = null;
export const setSocketIO = (socketIO) => {
  if (!socketIO || typeof socketIO.emit !== 'function') {
    console.error('Invalid Socket.IO instance provided');
    return;
  }
  if (!io) {
    io = socketIO;
    console.log('✅ Socket.IO set for chat module');
    io.on('connection', (socket) => {
      console.log(`Chat module: Socket connected: ${socket.id}`);

      socket.on('joinRoom', async (roomId) => {
        const userId = socket.auth?.userId;
        if (!userId || !roomId) {
          socket.emit('error', 'Missing userId or roomId');
          return;
        }
        const room = await prisma.ChatRoom.findUnique({
          where: { id: roomId }
        });
        if (!room) {
          socket.emit('error', 'Room does not exist');
          return;
        }
        const isMember = await prisma.ChatRoom.findFirst({
          where: { id: roomId, members: { some: { userId } } }
        });
        if (isMember) {
          socket.join(roomId);
          console.log(`User ${userId} joined room ${roomId}`);
        } else {
          socket.emit('error', 'Unauthorized room access');
        }
      });

      socket.on('leaveRoom', (roomId) => {
        socket.leave(roomId);
        console.log(`Socket ${socket.id} left room ${roomId}`);
      });
    });
  }
};

export const cleanupSocketIO = () => {
  if (io) {
    io.removeAllListeners();
    io = null;
    console.log('Socket.IO listeners cleaned up');
  }
};

// Remove or move to user routes if not needed
router.get('/profile/me', isAuthenticatedUser, (req, res) => {
  res.json({
    authenticated: true,
    user: {
      user_id: req.user.user_id,
      name: req.user.name,
      email: req.user.email,
      profile_picture: req.user.profile_picture
    }
  });
});

router.get(
  '/chat/:room/messages',
  isAuthenticatedUser,
  [
    check('room').isString().isLength({ min: 1, max: 50 })
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { room } = req.params;
    const { page = 1, limit = 50 } = req.query;

    try {
      // Verify ChatRoom model exists
      if (!prisma.ChatRoom) {
        console.error('Prisma ChatRoom model is undefined');
        return res.status(500).json({ error: 'Internal server error: ChatRoom model not found' });
      }

      const roomExists = await prisma.ChatRoom.findFirst({
        where: { id: room, members: { some: { userId: req.user.user_id } } }
      });
      if (!roomExists) {
        return res.status(403).json({ error: 'User not authorized for this room' });
      }

      const messages = await prisma.message.findMany({
        where: { chatRoom: room },
        include: {
          sender: { select: { user_id: true, name: true, profile_picture: true } },
          receipts: { where: { userId: req.user.user_id }, select: { status: true } }
        },
        orderBy: { createdAt: 'asc' },
        skip: (page - 1) * parseInt(limit),
        take: parseInt(limit)
      });
      res.json(messages);
    } catch (err) {
      console.error('Failed to load messages:', { message: err.message, stack: err.stack });
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

router.post(
  '/chat/:room/send',
  isAuthenticatedUser,
  sendMessageLimiter,
  upload.single('file'),
  [
    check('room').isString().isLength({ min: 1, max: 50 }),
    check('content').optional().isString().isLength({ max: 1000 })
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { room } = req.params;
    const { content } = req.body;
    const senderId = req.user.user_id;

    try {
      const roomExists = await prisma.ChatRoom.findFirst({
        where: { id: room, members: { some: { userId: senderId } } }
      });
      if (!roomExists) {
        return res.status(403).json({ error: 'User not authorized for this room' });
      }

      let fileUrl = null;
      let fileType = null;
      let fileName = null;

      if (req.file) {
        try {
          const result = await uploadToCloudinary(req.file.buffer);
          fileUrl = result.secure_url;
          fileType = result.resource_type;
          fileName = req.file.originalname;
        } catch (uploadError) {
          console.error('File upload error:', uploadError);
          return res.status(500).json({ error: 'File upload failed' });
        }
      }

      const message = await prisma.message.create({
        data: {
          content: content || null,
          fileUrl,
          fileType,
          fileName,
          senderId,
          chatRoom: room
        },
        include: {
          sender: { select: { user_id: true, name: true, profile_picture: true } }
        }
      });

      await prisma.receipt.create({
        data: {
          messageId: message.id,
          userId: senderId,
          status: 'sent'
        }
      });

      if (io) {
        const messageWithTimestamp = { ...message, _emitTime: Date.now(), chatRoom: room };
        io.to(room).emit('message:new', messageWithTimestamp);
        console.log(`Emitted message:new to room ${room} with ID ${message.id}`);
      } else {
        console.warn('Socket.IO not initialized, skipping emit');
      }

      res.json(message);
    } catch (err) {
      console.error('Error in /chat/:room/send:', { message: err.message, stack: err.stack });
      if (err instanceof multer.MulterError) {
        return res.status(400).json({ error: 'File upload error: ' + err.message });
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

router.post(
  '/chat/receipt',
  isAuthenticatedUser,
  [
    check('messageId').isInt(),
    check('status').isIn(['sent', 'delivered', 'read'])
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { messageId, status } = req.body;
    const userId = req.user.user_id;

    try {
      const message = await prisma.message.findUnique({
        where: { id: messageId },
        include: { room: { include: { members: { where: { userId } } } } }
      });
      if (!message || message.room.members.length === 0) {
        return res.status(403).json({ error: 'User not authorized for this room' });
      }

      const receipt = await prisma.receipt.upsert({
        where: { messageId_userId: { messageId, userId } },
        create: {
          status,
          message: { connect: { id: messageId } },
          user: { connect: { user_id: userId } }
        },
        update: { status }
      });

      if (io) {
        io.to(`user:${userId}`).emit('receipt:updated', { messageId, userId, status });
      } else {
        console.warn('Socket.IO not initialized, skipping emit');
      }

      res.json(receipt);
    } catch (err) {
      console.error('Failed to update receipt:', { message: err.message, stack: err.stack });
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

export default router;