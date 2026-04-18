import { body, validationResult } from "express-validator";

export const validateSignup = [
  body("name")
    .trim()
    .notEmpty().withMessage("Name is required"),

  body("email")
    .trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Invalid email format"),

  body("password")
    .notEmpty().withMessage("Password is required")
    .isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),

  (req, res, next) => {
    const errors = validationResult(req);

    console.log("🔍 Validating signup input...");
    console.log("📥 Name:", req.body.name);
    console.log("📥 Email:", req.body.email);
    console.log("📥 Password length:", req.body.password?.length || 0);

    if (!errors.isEmpty()) {
      console.log("❌ Signup validation failed:", errors.array());
      return res.status(400).json({
        errors: errors.array().map(err => ({ field: err.param, msg: err.msg }))
      });
    }

    console.log("✅ Signup input validation passed");
    next();
  }
];
