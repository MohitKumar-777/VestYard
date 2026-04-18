// signup+login-index.mjs
import express from "express";

import signupRoute from "./auth/signup.mjs";
import loginRoute from "./auth/login.mjs";
import googleAuthRoutes from "./auth/google-auth.mjs";
import verifyOtpRoute from "./auth/verify-otp.mjs";
import forgotPasswordRouter from './auth/forgot-password.mjs';
import resetPasswordRouter from './auth/reset-password.mjs';
import sendOTPRouter from './auth/send-otp.mjs';
import createSignupTokenRouter from "./auth/create-signup-token.mjs";

const router = express.Router();

// Mount OTP Routes
router.use("/send-otp", sendOTPRouter);
router.use("/verify-otp", verifyOtpRoute);

// Forgot Password Routes
router.use("/forgot-password", forgotPasswordRouter);
router.use("/reset-password", resetPasswordRouter);

// Auth Routes
router.use("/auth", googleAuthRoutes);
router.use("/signup", signupRoute);
router.use("/login", loginRoute);
router.use("/create-signup-token", createSignupTokenRouter);

export default router;
