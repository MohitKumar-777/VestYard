import express from 'express';
import redisClient from '../../../middlewares/redis-client.mjs';

const router = express.Router();

// Make sure your verify-otp endpoint expects email, otp, and signupToken
router.post('/', async (req, res) => {
  const { email, otp, signupToken } = req.body;

  if (!email || !otp || !signupToken) {
    return res.status(400).json({
      success: false,
      message: 'Email, OTP and signup token are required'
    });
  }

  try {
    const redisKey = `otp:${signupToken}:${email}`;
    const storedOtp = await redisClient.get(redisKey);

    if (!storedOtp) {
      return res.status(400).json({ message: 'OTP expired or not found. Please request a new one.' });
    }

    if (storedOtp !== otp) {
      return res.status(400).json({ message: 'Incorrect OTP. Please try again.' });
    }

    await redisClient.del(redisKey);

    // OTP is correct, now get a signup token
    const tokenRes = await fetch('http://localhost:3001/create-signup-token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok) {
      return res.status(500).json({ message: 'Failed to create signup token' });
    }

    res.status(200).json({ message: 'OTP verified successfully', token: tokenData.token });
  } catch (err) {
    console.error('OTP verification error:', err);
    res.status(500).json({ message: 'OTP verification failed' });
  }
});

export default router;