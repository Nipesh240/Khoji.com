
import { GoogleGenAI } from "@google/genai";
import { AIInsight, GroundingSource } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    // Strictly follow the SDK initialization requirement
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async getSpatialInsights(lat: number, lng: number, query: string): Promise<AIInsight> {
    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-2.5-flash-lite-latest",
        contents: `I am currently at coordinates (${lat}, ${lng}). ${query}`,
        config: {
          tools: [{ googleMaps: {} }],
          toolConfig: {
            retrievalConfig: {
              latLng: {
                latitude: lat,
                longitude: lng
              }
            }
          }
        },
      });

      const text = response.text || "I couldn't find specific information for this location.";
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      
      const sources: GroundingSource[] = chunks
        .filter(chunk => chunk.maps)
        .map(chunk => ({
          title: chunk.maps?.title || "Map Location",
          uri: chunk.maps?.uri || "#"
        }));

      return { text, sources };
    } catch (error) {
      console.error("Gemini Error:", error);
      return {
        text: "Error connecting to AI service. Please check your connectivity or API key configuration.",
        sources: []
      };
    }
  }
}

export const geminiService = new GeminiService();
