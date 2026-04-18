import express from 'express';
import { body, validationResult } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import redisClient from '../../../middlewares/redis-client.mjs';
import { sendOTPEmail } from '../requirements/email-service.mjs';

const router = express.Router();
const prisma = new PrismaClient();

router.post(
  '/',
  body('email').isEmail().withMessage('Valid email is required'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email } = req.body;
    try {
      const user = await prisma.userbase.findUnique({ where: { email } });
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      const otp = Math.floor(100_000 + Math.random() * 900_000).toString();
      await redisClient.setEx(`otp:forgot-password:${email}`, 600, otp);
      await sendOTPEmail(email, otp, 'Reset your VestYard password');

      return res.status(200).json({ message: 'OTP sent to email' });
    } catch (error) {
      console.error('🔥 Forgot-password error:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  }
);

export default router;