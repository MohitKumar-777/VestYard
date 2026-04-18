import express from "express";
import jwt from "jsonwebtoken";

const router = express.Router();
router.post("/", (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: "Email required" });

  const token = jwt.sign({ email, otpVerified: true }, process.env.JWT_SECRET, { expiresIn: "5m" });
  res.json({ token });
});
export default router;