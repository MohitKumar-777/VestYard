
import express from 'express';
import rateLimit from 'express-rate-limit';
import { ipKeyGenerator } from 'express-rate-limit'; // 👈 helper
import crypto from 'crypto';
import redisClient from '../../../middlewares/redis-client.mjs';
import { sendOTPEmail } from '../requirements/email-service.mjs';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// IPv6-safe rate-limiter
const otpRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,     // 15 min
  max: 5,
  keyGenerator(req) {
    // fallback to safe IP generator
    return req.query.apiKey || ipKeyGenerator(req.ip, 64);
  },
  handler(_, res) {
    return res.status(429).json({ message: 'Too many OTP requests. Please try later.' });
  }
});

router.post('/', otpRateLimiter, async (req, res) => {
  const { email, context } = req.body;

  if (!email || !context) {
    return res.status(400).json({ message: 'Email and context are required.' });
  }

  try {
    const user = await prisma.userbase.findUnique({ where: { email } });

    if (context === 'signup' && user) {
      return res.status(400).json({ message: 'User already registered. Please login.' });
    }
    if (context === 'forgot-password' && !user) {
      return res.status(404).json({ message: 'User not found. Please sign up first.' });
    }

    const otp = crypto.randomInt(100_000, 1_000_000).toString();
    const signupToken = crypto.randomBytes(32).toString('hex');
    
    await redisClient.setEx(`otp:${signupToken}:${email}`, 600, otp);
    await sendOTPEmail(email, otp);

    res.status(200).json({ message: 'OTP sent successfully', signupToken });
  } catch (err) {
    console.error('OTP send error:', err);
    res.status(500).json({ message: 'Failed to send OTP' });
  }
});

export default router;