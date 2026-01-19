import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { VISION_SYSTEM_INSTRUCTION } from '../constants';
import { Detection } from '../types';

const apiKeys = (import.meta.env.VITE_API_KEY || '').split(',').map((k: string) => k.trim()).filter((k: string) => k.length > 0);
let currentKeyIndex = 0;

const getAiClient = () => {
  if (apiKeys.length === 0) {
    console.error("No API keys found in VITE_API_KEY");
    // Fallback to empty string or handle gracefully, though the SDK will likely throw
    return new GoogleGenAI({ apiKey: "" });
  }
  return new GoogleGenAI({ apiKey: apiKeys[currentKeyIndex] });
};

const rotateKey = () => {
  if (apiKeys.length <= 1) return false;
  currentKeyIndex = (currentKeyIndex + 1) % apiKeys.length;
  console.log(`Switching to API Key Index: ${currentKeyIndex}`);
  return true;
};

export const analyzeSafetyImage = async (base64Image: string): Promise<Detection[]> => {
  let attempts = 0;
  const maxAttempts = Math.max(1, apiKeys.length);

  while (attempts < maxAttempts) {
    try {
      const ai = getAiClient();
      const model = 'gemini-2.5-flash';

      // Clean base64 string if needed
      const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|webp);base64,/, '');

      const response: GenerateContentResponse = await ai.models.generateContent({
        model: model,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: cleanBase64
              }
            },
            {
              text: "Analyze this maritime surveillance frame. Output valid JSON only."
            }
          ]
        },
        config: {
          systemInstruction: VISION_SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          temperature: 0.3,
        }
      });

      const text = response.text;
      if (!text) return [];

      // Robust parsing: Remove markdown code blocks if present
      let cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();

      // Attempt to extract JSON object if the model included extra text
      const firstBrace = cleanText.indexOf('{');
      const lastBrace = cleanText.lastIndexOf('}');

      if (firstBrace !== -1 && lastBrace !== -1) {
        cleanText = cleanText.substring(firstBrace, lastBrace + 1);
      }

      try {
        const result = JSON.parse(cleanText);
        return result.detections || [];
      } catch (parseError) {
        console.error("Failed to parse Gemini JSON:", cleanText);
        return [];
      }

    } catch (error: any) {
      console.error(`Gemini Vision Error (Key Index ${currentKeyIndex}):`, error);

      // Check for exhaustion/quota errors or generic 429s
      const isQuotaError = error.toString().includes('429') ||
        error.toString().toLowerCase().includes('exhausted') ||
        error.toString().toLowerCase().includes('quota');

      if (isQuotaError) {
        if (rotateKey()) {
          attempts++;
          continue; // Retry with new key
        }
      }

      return []; // Stop trying if not a quota error or no more keys
    }
  }
  return [];
};

export const getSafetyAdvice = async (query: string, context: string): Promise<string> => {
  let attempts = 0;
  const maxAttempts = Math.max(1, apiKeys.length);

  while (attempts < maxAttempts) {
    try {
      const ai = getAiClient(); // Use the dynamic client getter
      const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: `You are Sentry, the Smart Vision AI Maritime Safety Consultant. 
          Your role is to assist the Ship's Captain and Safety Officer by interpreting safety alerts, providing SOLAS (Safety of Life at Sea) regulatory context, and suggesting immediate corrective actions.
          Keep answers concise, professional, and actionable. Focus on maritime safety standards.`
        }
      });

      const prompt = `Context: ${context}\nUser Question: ${query}`;

      const response = await chat.sendMessage({ message: prompt });
      return response.text || "I apologize, I could not generate advice at this moment.";

    } catch (error: any) {
      console.error(`Gemini Chat Error (Key Index ${currentKeyIndex}):`, error);

      const isQuotaError = error.toString().includes('429') ||
        error.toString().toLowerCase().includes('exhausted') ||
        error.toString().toLowerCase().includes('quota');

      if (isQuotaError) {
        if (rotateKey()) {
          attempts++;
          continue;
        }
      }
      return "Error communicating with AI safety consultant.";
    }
  }
  return "Error communicating with AI safety consultant.";
};