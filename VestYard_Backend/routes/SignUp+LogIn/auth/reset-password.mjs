import express from 'express';
import { body, validationResult } from 'express-validator';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';
import redisClient from '../../../middlewares/redis-client.mjs';

const router = express.Router();
const prisma = new PrismaClient();

router.post(
  '/',
  body('email').isEmail().withMessage('Valid email required'),
  body('newPassword').isLength({ min: 6 }).withMessage('Password too short'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, newPassword } = req.body;
    try {
      const hashed = await bcrypt.hash(newPassword, 12);
      await prisma.userbase.update({
        where: { email },
        data: { password: hashed }
      });
      // Optionally delete any remaining OTP key
      await redisClient.del(`otp:forgot-password:${email}`);
      res.status(200).json({ message: 'Password updated successfully' });
    } catch (err) {
      console.error('Reset-password error:', err);
      res.status(500).json({ message: 'Failed to reset password' });
    }
  }
);

export default router;