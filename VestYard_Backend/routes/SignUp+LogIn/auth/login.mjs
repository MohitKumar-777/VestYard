// routes/SignUp+LogIn/login-index.mjs

import express from "express";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import { comparePassword } from "../requirements/signup-hash-password.mjs";
import { validateLogin } from "../requirements/login-expressValidator.mjs";

const router = express.Router();
const prisma = new PrismaClient();

router.post("/", validateLogin, async (req, res, next) => {
  const { email, password, role } = req.body;
  console.log(`🔐 Login attempt with email: ${email} for role: ${role}`);

  try {
    const user = await prisma.userbase.findUnique({ where: { email } });
    if (!user) {
      console.log("❌ No user found with email:", email);
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
      console.log("❌ Password mismatch for user:", email);
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // ✅ Create JWT
    const token = jwt.sign(
      { user_id: user.user_id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    // ✅ Set HttpOnly cookie
    res.cookie("accessToken", token, {
      httpOnly: true,
      // secure: process.env.NODE_ENV === "production",
      secure: true,
      sameSite: "none",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: "/",
    });

    console.log("✅ Login successful for user:", email);
    console.log(`🔑 JWT issued for ${email}: ${token}`);

    // Return response
    res.json({
      message: "Login successful",
      token,
      user: { id: user.user_id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error("🚨 Login error:", err);
    res.status(500).json({ error: "Login failed" });
  }
});

export default router;