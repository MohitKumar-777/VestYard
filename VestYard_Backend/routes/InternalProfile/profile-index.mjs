// routes/InternalProfile/profile-index.mjs
import express from "express";
import rateLimit from "express-rate-limit"; // 👈 Import
import profileRoutes from "./profile-router-5ops.mjs"
import addressRoutes from "./address-router.mjs"

const router = express.Router();

// ✅ Define profile-specific rate limiter
const profileLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // 50 requests per IP
  message: {
    success: false,
    message: 'Too many requests to profile. Please slow down.',
    code: 'PROFILE_RATE_LIMITED'
  },
  standardHeaders: true, // Adds RateLimit-* headers
  legacyHeaders: false,
  // Optional: only count failed requests
  // skipSuccessfulRequests: true
});

// ✅ Apply limiter to all routes under /profile
router.use(profileLimiter);

// ✅ Now mount child routers
router.use('/', profileRoutes);           // e.g., /profile/me, /profile/name
router.use('/address', addressRoutes);   // e.g., /profile/address

export default router;