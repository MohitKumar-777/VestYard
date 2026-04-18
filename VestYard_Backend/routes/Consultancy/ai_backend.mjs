import express from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

// Create POST endpoint for AI chat
router.post("/chat", async (req, res) => {
  const { query } = req.body;
  
  if (!query) {
    return res.status(400).json({ success: false, error: "Query is required" });
  }

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 10000,
      },
    });

    const result = await model.generateContent(query);
    const response = result.response;
    const text = response.text();

    return res.json({ 
      success: true, 
      response: text 
    });

  } catch (error) {
    console.error("Gemini API Error:", error);
    return res.status(500).json({ 
      success: false, 
      error: "AI service error" 
    });
  }
});

export default router;