
import { GoogleGenAI, Type } from "@google/genai";
import { ExtractionResult } from "../types.ts";

export const extractBankData = async (base64Image: string): Promise<ExtractionResult> => {
  const apiKey = (process.env && process.env.API_KEY) || "";
  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = `
    Extract from this bank screenshot:
    - date (YYYY-MM-DD)
    - time (24h)
    - amount (Float)
    - journalId (Unique ref)
    - sender (Full name)
    - receiver (Full name)
    Return JSON only.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/png' } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            date: { type: Type.STRING },
            time: { type: Type.STRING },
            amount: { type: Type.NUMBER },
            journalId: { type: Type.STRING },
            sender: { type: Type.STRING },
            receiver: { type: Type.STRING },
          },
          required: ["date", "time", "amount", "journalId", "sender", "receiver"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("Verification engine timeout.");
    
    return JSON.parse(text) as ExtractionResult;
  } catch (error) {
    console.error("Gemini Error:", error);
    throw new Error("Critical forensic failure. Ensure clear image quality.");
  }
};
