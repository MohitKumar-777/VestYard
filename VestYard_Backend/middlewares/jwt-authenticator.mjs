// middlewares/jwt-authenticator.mjs
import jwt from "jsonwebtoken";

export const isAuthenticatedUser = (req, res, next) => {
  console.log('🔐 [Auth] isAuthenticatedUser middleware triggered');
  console.log('🍪 [Auth] req.headers.cookie =', req.headers.cookie);
  console.log('🍪 [Auth] req.cookies =', req.cookies);

  const token = req.cookies?.accessToken;

  if (!token) {
    console.log('❌ [Auth] No accessToken cookie found');
    return res.status(401).json({ 
      success: false, 
      message: "Access denied. No token provided.", 
      code: "UNAUTHORIZED" 
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('✅ [Auth] JWT successfully verified:', decoded);
    
    req.user = decoded;
    console.log('📎 [Auth] Attached to req.user =', req.user);

    console.log('➡️ [Auth] Calling next() to proceed to route handler...');
    return next(); // Ensure no code runs after this
  } catch (err) {
    console.error('🚨 [Auth] JWT verification failed:', err.message);
    let message = "Invalid or expired token.";
    if (err.name === "TokenExpiredError") {
      message = "Token has expired.";
    } else if (err.name === "JsonWebTokenError") {
      message = "Invalid token signature.";
    }

    return res.status(401).json({ 
      success: false, 
      message, 
      code: "UNAUTHORIZED" 
    });
  }
};