// routes/InternalProfile/jwt-signer.mjs

import express from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET;
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;

// Validate secrets and fallback
if (!JWT_SECRET) {
  console.warn('Missing JWT_SECRET in environment. Using default temporary secret.');
}
if (!REFRESH_TOKEN_SECRET) {
  console.warn('Missing REFRESH_TOKEN_SECRET in environment. Using default temporary secret.');
}

const FINAL_JWT_SECRET = JWT_SECRET || 'temp_jwt_secret_dev_only';
const FINAL_REFRESH_SECRET = REFRESH_TOKEN_SECRET || 'temp_refresh_secret_dev_only';

// === POST /login ===
router.post('/login', async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({
      success: false,
      message: 'Email required'
    });
  }

  const user = await prisma.userbase.findUnique({ where: { email } });
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  // Create new tokens
  const accessToken = jwt.sign(
    { user_id: user.user_id, email: user.email },
    JWT_SECRET,
    { expiresIn: '15m' }
  );

  const refreshToken = jwt.sign(
    { user_id: user.user_id },
    FINAL_REFRESH_SECRET,
    { expiresIn: '7d' }
  );

  // ✅ Clear old accessToken to prevent duplicates
  res.clearCookie('accessToken', { path: '/' });
  res.clearCookie('refreshToken', { path: '/' });

  // Set new cookies
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    // domain removed to default to current host
    secure: process.env.NODE_ENV === 'production', // Set to true in HTTPS
    sameSite: 'Lax', // Allows same-site requests in dev when both use 127.0.0.1
    maxAge: 15 * 60 * 1000, // 15 minutes
    domain: '127.0.0.1',
    path: '/'
  });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'Lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days,
    domain: '127.0.0.1',
    path: '/'
  });

  res.json({
    success: true,
    message: 'Logged in',

    user: {
      user_id: user.user_id,
      name: user.name,
      username: user.username,
      email: user.email,
      profile_picture: user.profile_picture
    }

  });
});

// === POST /refresh ===
router.post('/refresh', async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  if (!refreshToken) {
    return res.status(401).json({
      success: false,
      message: 'No refresh token found',
      code: 'UNAUTHORIZED'
    });
  }

  jwt.verify(refreshToken, FINAL_REFRESH_SECRET, async (err, decoded) => {
    if (err) {
      return res.status(403).json({
        success: false,
        message: 'Invalid or expired refresh token',
        code: 'FORBIDDEN'
      });
    }

    const user = await prisma.userbase.findUnique({
      where: { user_id: decoded.user_id }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User no longer exists',
        code: 'USER_NOT_FOUND'
      });
    }

    const newAccessToken = jwt.sign(
      { user_id: user.user_id, email: user.email },
      FINAL_JWT_SECRET,
      { expiresIn: '15m' }
    );

    // ✅ Clear old accessToken before setting new one
    res.clearCookie('accessToken', { path: '/' });

    res.cookie('accessToken', newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
      maxAge: 15 * 60 * 1000,
      path: '/'
    });

    res.json({ success: true, message: 'Refreshed' });
  });
});

// === POST /logout ===
router.post('/logout', (req, res) => {
  // ✅ Clear both cookies
  res.clearCookie('accessToken', { path: '/' });
  res.clearCookie('refreshToken', { path: '/' });

  res.json({ success: true, message: 'Logged out' });
});


export default router;