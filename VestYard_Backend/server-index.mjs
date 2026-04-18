import express from "express";
import dotenv from "dotenv";
import session from "express-session";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import { Server } from "socket.io";

dotenv.config();

const PORT = process.env.PORT || 3001;
const app = express();

// === CONFIG: ALLOWED ORIGINS ===
const ALLOWED_ORIGINS = [
  'https://vest-yard.vercel.app',
  "https://vestyard-production.up.railway.app/",
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5500',
  'http://127.0.0.1:5501',
  'http://127.0.0.1:3001',
  'http://localhost:3000',
  'http://localhost:3001'
];

// === HTTP SERVER ===
const server = app.listen(PORT, () => {
  console.log(`Starting server in development mode on port ${PORT}`);
});

// === SOCKET.IO ===
const io = new Server(server, {
  cors: {
    origin: ALLOWED_ORIGINS,
    credentials: true,
    methods: ['GET', 'POST']
  }
});

// Pass io to modules
import { setSocketIO } from './routes/Feed/feed-index.mjs';
import { setSocketIO as setChatSocketIO } from './routes/ChatRoom/chatroom-index.mjs';

// Initialize Socket.IO for modules
setSocketIO(io);
setChatSocketIO(io);

// Global Socket.IO event handlers
io.on('connection', (socket) => {
  console.log(`Main server: Socket connected: ${socket.id}`);

  // Join a chat room
  socket.on('join:room', (roomId) => {
    console.log(`Socket ${socket.id} joining room: ${roomId}`);
    // Prevent joining the same room multiple times
    if (socket.rooms.has(roomId)) {
      console.log(`Socket ${socket.id} already in room: ${roomId}`);
      return;
    }
    socket.join(roomId);
  });

  // Leave a chat room
  socket.on('leave:room', (roomId) => {
    console.log(`Socket ${socket.id} leaving room: ${roomId}`);
    socket.leave(roomId);
  });

  socket.on('disconnect', () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

// === MIDDLEWARE ===

// CORS
app.use(cors({
  origin: ALLOWED_ORIGINS,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'auth-token']
}));

// Helmet (Security)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
        fontSrc: ["'self'", "https:"],
        connectSrc: ["'self'", ...ALLOWED_ORIGINS],
        frameAncestors: ["'none'"],
      },
    },
  })
);

// Path helpers for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Core middleware
app.use(express.json());
app.use(cookieParser());

// Debug logging
app.use((req, res, next) => {
  console.log('Path:', req.path);
  console.log('Method:', req.method);
  console.log('Cookies:', req.cookies);
  next();
});

// Session
app.use(
  session({
    secret: process.env.SESSION_SECRET || "dev-secret-change-in-prod",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false, // Set true in production with HTTPS
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  })
);

// Passport
import passport from "./routes/SignUp+LogIn/requirements/passport.mjs";
app.use(passport.initialize());
app.use(passport.session());
console.log('Passport middleware loaded');

// Profile debug
app.use((req, res, next) => {
  if (req.path.includes('/profile')) {
    console.log('Profile Request:', req.method, req.path);
    console.log('Raw Cookie:', req.headers.cookie);
    console.log('Parsed Cookies:', req.cookies);
  }
  next();
});

// === ROUTES ===
import signupLoginRouter from "./routes/SignUp+LogIn/signup+login-index.mjs";
import profileRouter from "./routes/InternalProfile/profile-index.mjs";
import jwtSigner from "./routes/InternalProfile/jwt-signer.mjs";
import geminiRouter from "./routes/Consultancy/ai_connector.mjs";
import feedRouter from "./routes/Feed/feed-index.mjs";
import chatRouter from './routes/ChatRoom/chatroom-index.mjs';
import marketplaceRouter from './routes/Marketplace/marketplace-index.mjs';

import { isAuthenticatedUser } from './middlewares/jwt-authenticator.mjs';

app.use("/", signupLoginRouter);
app.use("/profile", isAuthenticatedUser, profileRouter);
app.use('/auth', jwtSigner);
app.use("/feed", isAuthenticatedUser, feedRouter);
app.use('/', chatRouter);
app.use('/gemini', isAuthenticatedUser, geminiRouter);
app.use('/marketplace', marketplaceRouter);

// Serve static files (frontend build)
app.use(express.static(path.join(__dirname, "public")));

// === ROOT HEALTH CHECK ===
app.get('/', (req, res) => {
  res.json({ message: 'VestYardAI Backend Running', timestamp: new Date().toISOString() });
});

// === GLOBAL ERROR HANDLER (MUST BE LAST) ===
app.use((err, req, res, next) => {
  console.error('=== GLOBAL ERROR HANDLER ===');
  console.error('Error:', err.message);
  console.error('Stack:', err.stack);
  console.error('Route:', req.method, req.originalUrl);

  if (res.headersSent) {
    return next(err);
  }

  const isDev = process.env.NODE_ENV !== 'production';

  res.status(500).json({
    success: false,
    message: 'Internal server error',
    code: 'SERVER_ERROR',
    ...(isDev && {
      error: err.message,
      stack: err.stack,
      route: req.originalUrl,
      method: req.method
    })
  });
});

// === EXPORT FOR TESTING (optional) ===
export default server;
