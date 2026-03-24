
import { GoogleGenAI, Type } from "@google/genai";
import { Sentiment } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeNews = async (content: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze this crypto news for sentiment (BULLISH, BEARISH, or NEUTRAL) and provide a 1-sentence summary: "${content}" 并将内容全部翻译为简体中文`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentiment: {
              type: Type.STRING,
              description: "Sentiment of the news item",
            },
            summary: {
              type: Type.STRING,
              description: "Brief summary of the news",
            },
            isUrgent: {
              type: Type.BOOLEAN,
              description: "Whether this news is likely to cause immediate market volatility",
            }
          },
          required: ["sentiment", "summary", "isUrgent"]
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return {
      sentiment: result.sentiment as Sentiment,
      summary: result.summary,
      isUrgent: result.isUrgent,
      error: null
    };
  } catch (error: any) {
    console.error("Gemini Analysis Error:", error);
    
    // Check if it's a rate limit error (429)
    const isRateLimited = error?.message?.includes('429') || error?.status === 429;
    
    return {
      sentiment: Sentiment.NEUTRAL,
      summary: content,
      isUrgent: false,
      error: isRateLimited ? 'RATE_LIMIT_EXCEEDED' : 'UNKNOWN_ERROR'
    };
  }
};
