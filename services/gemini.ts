
import { GoogleGenAI } from "@google/genai";
import { AppModel, AspectRatio, ImageSize } from "../types";

export class GeminiService {
  private static getAI() {
    const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("Neural Uplink Error: No API Key detected. Please authenticate.");
    }
    return new GoogleGenAI({ apiKey });
  }

  static async generateImage(prompt: string, model: AppModel, aspectRatio: AspectRatio, size: ImageSize = '1K'): Promise<string> {
    const ai = this.getAI();
    
    const timeoutPromise = new Promise<never>((_, reject) => 
      setTimeout(() => reject(new Error("Neural Uplink Timeout: The request took too long. Please try again.")), 60000)
    );

    const generatePromise = (async () => {
      const response = await ai.models.generateContent({
        model: model,
        contents: { parts: [{ text: prompt }] },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio,
            ...(model === AppModel.PRO ? { imageSize: size } : {})
          }
        }
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      throw new Error("No image data returned");
    })();

    return Promise.race([generatePromise, timeoutPromise]);
  }

  static async editImage(prompt: string, base64Image: string, mimeType: string, model: AppModel, aspectRatio: AspectRatio, size: ImageSize = '1K'): Promise<string> {
    const ai = this.getAI();
    const cleanBase64 = base64Image.replace(/^data:image\/\w+;base64,/, "");

    const timeoutPromise = new Promise<never>((_, reject) => 
      setTimeout(() => reject(new Error("Neural Uplink Timeout: The request took too long. Please try again.")), 60000)
    );

    const editPromise = (async () => {
      const response = await ai.models.generateContent({
        model: model,
        contents: {
          parts: [
            { inlineData: { data: cleanBase64, mimeType: mimeType } },
            { text: prompt }
          ]
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio,
            ...(model === AppModel.PRO ? { imageSize: size } : {})
          }
        }
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      throw new Error("No edited image data returned");
    })();

    return Promise.race([editPromise, timeoutPromise]);
  }
}
