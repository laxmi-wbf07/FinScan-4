
import { GoogleGenAI, Type } from "@google/genai";

export const extractBankData = async (base64Image) => {
  const apiKey = (window.process?.env?.API_KEY) || "";
  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = "Extract from bank screenshot: date (YYYY-MM-DD), time (24h), amount (Float), journalId, sender, receiver. Return JSON only.";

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

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Forensic Engine Error:", error);
    throw new Error("Critical verification failure. Ensure image clarity.");
  }
};
