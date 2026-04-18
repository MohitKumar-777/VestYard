import express from "express";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../requirements/signup-hash-password.mjs";
import { validateSignup } from "../requirements/signup-expressValidator.mjs";
import jwt from "jsonwebtoken";

const router = express.Router();
const prisma = new PrismaClient();

router.post("/", validateSignup, async (req, res) => {
  const { name, email, password, token } = req.body;

  console.log("📥 Signup request received:", { name, email });

  try {
    if (!token) {
      console.warn("❌ Signup blocked: Missing OTP verification token.");
      return res.status(401).json({ message: "OTP verification token missing" });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log("✅ OTP token verified successfully for:", decoded.email);
    } catch (err) {
      console.error("❌ Invalid or expired OTP token:", err.message);
      return res.status(401).json({ message: "Invalid or expired OTP token" });
    }

    if (!decoded.otpVerified || decoded.email !== email) {
      console.warn("❌ OTP verification failed: Email mismatch or not verified.");
      return res.status(403).json({ message: "OTP not verified for this email" });
    }

    const existingUser = await prisma.userbase.findUnique({ where: { email } });
    if (existingUser) {
      console.warn("⚠️ Signup blocked: Email already exists:", email);
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashed = await hashPassword(password);
    console.log("🔐 Password hashed successfully for:", email);

    const user = await prisma.userbase.create({
      data: { name, email, password: hashed },
    });

    console.log("🎉 User created in DB:", {
      id: user.user_id,
      name: user.name,
      email: user.email,
    });

    res.status(201).json({
      message: "User created successfully",
      user: { id: user.user_id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error("🔥 Signup error:", err);
    res.status(500).json({ message: "Signup failed" });
  }
});

export default router;
