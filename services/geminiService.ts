import { GoogleGenAI, Type } from "@google/genai";
import { CATEGORIES } from '../constants';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Convert File to base64
const fileToGenerativePart = async (file: File) => {
  return new Promise<{ inlineData: { data: string; mimeType: string } }>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const suggestCategory = async (goodsName: string, image?: File | null): Promise<string | null> => {
  try {
    const categoryNames = CATEGORIES.map(c => c.name).join(', ');
    const promptText = `
      Analyze the item based on the name "${goodsName}" ${image ? 'and the provided image' : ''}.
      Match it to exactly one of the following categories: [${categoryNames}].
      Return the result in JSON format with a single key "category".
    `;

    const parts: any[] = [{ text: promptText }];
    
    if (image) {
      const imagePart = await fileToGenerativePart(image);
      parts.push(imagePart);
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING, enum: CATEGORIES.map(c => c.name) }
          }
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return result.category || null;
  } catch (error) {
    console.error("Gemini suggestion failed:", error);
    return null;
  }
};
