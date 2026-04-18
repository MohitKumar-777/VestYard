import { body, validationResult } from "express-validator";

export const validateLogin = [
  body("email")
    .trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Invalid email format"),

  body("password")
    .notEmpty().withMessage("Password is required"),

  (req, res, next) => {
    const errors = validationResult(req);
    
    console.log("🔍 Validating login input...");
    console.log("📥 Email:", req.body.email);
    console.log("📥 Password provided:", req.body.password ? "Yes" : "No");

    if (!errors.isEmpty()) {
      console.log("❌ Login validation failed:", errors.array());
      return res.status(400).json({
        errors: errors.array().map(err => ({ field: err.param, msg: err.msg }))
      });
    }

    console.log("✅ Login input validation passed");
    next();
  }
];
