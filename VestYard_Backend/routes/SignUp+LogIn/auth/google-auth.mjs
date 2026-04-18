import express from "express";
import jwt from "jsonwebtoken";
import passport from "../requirements/passport.mjs";
import dotenv from "dotenv";
import crypto from "crypto";

dotenv.config();
const router = express.Router();

// Step 1: Initiate Google Login with state
router.get("/google", (req, res, next) => {
  const state = crypto.randomUUID(); // CSRF protection
  res.cookie("oauth_state", state, { httpOnly: true, secure: true, sameSite: "Lax" });
  console.log("🌐 Initiating Google OAuth, state =", state);

  passport.authenticate("google", {
    scope: ["profile", "email"],
    state,
    session: false,
  })(req, res, next);
});

// Step 2: Google callback
router.get(
  "/google/callback",
  passport.authenticate("google", { session: false, failureRedirect: "/login-failed" }),
  (req, res) => {
    const expectedState = req.cookies.oauth_state;
    const returnedState = req.query.state;

    console.log("🔁 Google OAuth callback received");
    console.log("🔐 Expected state:", expectedState);
    console.log("🔐 Returned state:", returnedState);

    if (!expectedState || expectedState !== returnedState) {
      console.log("❌ State mismatch in OAuth callback");
      return res.status(403).send("Invalid state parameter.");
    }

    const user = req.user;

    if (!user || !user.user_id || !user.email) {
      console.log("❌ Missing user info from Google");
      return res.status(400).send("User info missing");
    }

    console.log(`✅ Google OAuth success for user: ${user.email}`);

    const token = jwt.sign(
      { user_id: user.user_id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "Lax",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    console.log("🍪 JWT cookie set, redirecting to frontend");

    return res.redirect(`${process.env.FRONTEND_URL}/google-success`);
  }
);

export default router;
