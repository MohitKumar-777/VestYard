import express from 'express';
import cloudinary from 'cloudinary';
import { PrismaClient } from '@prisma/client';
import { isAuthenticatedUser } from '../../middlewares/jwt-authenticator.mjs';
import jwtsigner from './jwt-signer.mjs';
import { upload } from './cloudinary-multer-setup.mjs';
import { body, validationResult } from 'express-validator';


const router = express.Router();
const prisma = new PrismaClient();

// Error handler middleware
const handleError = (error, req, res, next) => {
  console.error(`Error in ${req.method} ${req.path}:`, error);
  res.status(500).json({ 
    success: false, 
    message: 'Something went wrong. Please try again.', 
    code: 'SERVER_ERROR' 
  });
};

// Safe user ID extractor
const getUserId = (req) => {
  const userId = req.user?.user_id || req.user?.id;
  if (!userId) throw new Error('Invalid token: missing user ID');
  return userId;
};

// === GET /me ===
router.get('/me', isAuthenticatedUser, async (req, res, next) => {
  try {
    const user = await prisma.userbase.findUnique({
      where: { email: req.user.email },
      select: {
        user_id: true,
        username: true,
        name: true,
        email: true,
        phone_number: true,
        profile_picture: true,
        invested_amount: true,
        invested_count: true,
        aadhar_kyc: true,
        phone_verified: true,
      },
    });

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found', 
        code: 'USER_NOT_FOUND' 
      });
    }

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});

// === PATCH /name ===
router.patch('/name',
  isAuthenticatedUser,
  body('name')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Name must be between 3 and 100 characters'),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: errors.array()[0].msg,
          code: 'VALIDATION_ERROR'
        });
      }

      const userId = getUserId(req);
      const { name } = req.body;

      const updated = await prisma.userbase.update({
        where: { user_id: userId },
        data: { name: name.trim() },
        select: { name: true }
      });

      res.json({ success: true, data: updated });
    } catch (error) {
      next(error);
    }
  }
);

// === PATCH /username ===
router.patch('/username',
  isAuthenticatedUser,
  body('username')
    .trim()
    .isLength({ min: 3, max: 20 })
    .withMessage('Username must be 3–20 characters')
    .matches(/^[a-zA-Z0-9_]+$/, 'i')
    .withMessage('Username can only contain letters, numbers, and underscores'),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: errors.array()[0].msg,
          code: 'VALIDATION_ERROR'
        });
      }

      const userId = getUserId(req);
      const { username } = req.body;

      // Check if username is taken by another user
      const existingUser = await prisma.userbase.findFirst({
        where: {
          username: { equals: username.trim(), mode: 'insensitive' },
          NOT: { user_id: userId }
        }
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'Username already taken',
          code: 'USERNAME_TAKEN'
        });
      }

      const updated = await prisma.userbase.update({
        where: { user_id: userId },
        data: { username: username.trim() },
        select: { username: true }
      });

      res.json({ success: true, data: updated });
    } catch (error) {
      next(error);
    }
  }
);

// === PATCH /phone ===
router.patch('/phone',
  isAuthenticatedUser,
  body('phone')
    .matches(/^\+?[1-9]\d{1,14}$/)
    .withMessage('Enter a valid international phone number (e.g., +919876543210)'),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: errors.array()[0].msg,
          code: 'VALIDATION_ERROR'
        });
      }

      const userId = getUserId(req);
      const { phone } = req.body;

      const updated = await prisma.userbase.update({
        where: { user_id: userId },
        data: { phone_number: phone },
        select: { phone_number: true, phone_verified: true }
      });

      res.json({ success: true, data: updated });
    } catch (error) {
      next(error);
    }
  }
);

// === PATCH /picture ===
router.patch('/picture',
  isAuthenticatedUser,
  upload.single('profile_picture'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded',
          code: 'NO_FILE'
        });
      }

      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(req.file.mimetype)) {
        return res.status(400).json({
          success: false,
          message: 'Only JPEG, PNG, and WebP images are allowed',
          code: 'INVALID_FILE_TYPE'
        });
      }

      if (req.file.size > 5 * 1024 * 1024) {
        return res.status(400).json({
          success: false,
          message: 'File size must be less than 5MB',
          code: 'FILE_TOO_LARGE'
        });
      }

      const userId = getUserId(req);
      const updated = await prisma.userbase.update({
        where: { user_id: userId },
        data: { profile_picture: req.file.path },
        select: { profile_picture: true }
      });

      res.json({ success: true, data: updated });
    } catch (error) {
      next(error);
    }
  }
);

// === DELETE /picture ===
router.delete('/picture', isAuthenticatedUser, async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const user = await prisma.userbase.findUnique({
      where: { user_id: userId },
      select: { profile_picture: true }
    });

    if (user?.profile_picture) {
      const publicId = user.profile_picture.split('/').pop().split('.')[0];
      await cloudinary.uploader.destroy(`vestyard_profiles/${publicId}`).catch(console.warn);
    }

    await prisma.userbase.update({
      where: { user_id: userId },
      data: { profile_picture: null }
    });

    res.json({ success: true, message: 'Profile picture removed' });
  } catch (error) {
    next(error);
  }
});

router.get('/users', isAuthenticatedUser, async (req, res) => {
  try {
    const users = await prisma.userbase.findMany({
      select: {
        user_id: true,
        name: true,
        username: true,
        profile_picture: true
      }
    });
    res.json(users);
  } catch (err) {
    console.error('Failed to fetch users:', err);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// === Auth Routes ===
router.use('/auth', jwtsigner);

// === Error Handler ===
router.use(handleError);

export default router;