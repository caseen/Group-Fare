
import { GoogleGenAI, Type } from "@google/genai";
import { PassportData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const extractPassportData = async (base64Data: string, mimeType: string): Promise<Partial<PassportData>> => {
  // Using gemini-3-flash-preview for the fastest possible response time
  const model = 'gemini-3-flash-preview';
  
  // Strip metadata prefix if present in the base64 string
  const data = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: mimeType,
            data: data,
          },
        },
        {
          text: "OCR: Extract Passport fields. If multiple pages, use the page containing the main identity information. Return ONLY JSON."
        }
      ]
    },
    config: {
      responseMimeType: "application/json",
      thinkingConfig: { thinkingBudget: 0 },
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          firstName: { type: Type.STRING },
          lastName: { type: Type.STRING },
          passportNumber: { type: Type.STRING },
          dateOfBirth: { type: Type.STRING, description: "YYYY-MM-DD" },
          expiryDate: { type: Type.STRING, description: "YYYY-MM-DD" },
          nationality: { type: Type.STRING },
          sex: { type: Type.STRING },
          mrz: { type: Type.STRING }
        },
        required: ["firstName", "lastName", "passportNumber", "dateOfBirth", "expiryDate"]
      }
    }
  });

  try {
    const jsonStr = response.text.trim();
    const result = JSON.parse(jsonStr);
    return result;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("Extraction failed. Please ensure the document is clear and contains identity info.");
  }
};
