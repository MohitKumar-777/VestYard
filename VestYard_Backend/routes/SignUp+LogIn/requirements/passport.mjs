// routes/SignUp+LogIn/requirements/passport.mjs

import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

// ✅ Serialize user into session
passport.serializeUser((user, done) => {
  console.log('🔐 serializeUser:', user.user_id);
  done(null, user.user_id); // stores user_id in session
});

// ✅ Deserialize user from session
passport.deserializeUser(async (user_id, done) => {
  console.log('🔁 deserializeUser called with:', user_id);
  try {
    const user = await prisma.userbase.findUnique({
      where: { user_id }
    });

    if (!user) {
      console.log('❌ User not found in DB for user_id:', user_id);
      return done(null, false);
    }

    console.log('✅ User restored:', user.email);
    done(null, user); // → req.user = user
  } catch (err) {
    console.error('🚨 deserializeUser error:', err);
    done(err, null);
  }
});

// Google Strategy - Only initialize if keys are present
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: `${process.env.BACKEND_URL}/auth/google/callback`,
        passReqToCallback: true,
      },
      async (req, accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails[0].value;
          console.log(`🔐 Google OAuth: Attempting login/signup for email: ${email}`);

          let user = await prisma.userbase.findUnique({ where: { email } });

          if (!user) {
            console.log("🆕 No existing user found, creating new Google user in DB...");
            user = await prisma.userbase.create({
              data: {
                name: profile.displayName,
                email,
                isGoogleUser: true,
                password: "",
              },
            });
            console.log(`✅ New Google user created: ${user.user_id}`);
          } else {
            console.log(`✅ Existing user found for Google login: ${user.user_id}`);
          }

          return done(null, user);
        } catch (err) {
          console.error("❌ Error in Google Strategy callback:", err);
          return done(err, null);
        }
      }
    )
  );
} else {
  console.warn("⚠️  Google OAuth keys missing. Google Login disabled.");
}

export default passport;