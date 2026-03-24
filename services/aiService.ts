
import { GoogleGenAI, Type } from "@google/genai";
import { Sentiment, Language } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const analyzeNews = async (content: string, targetLanguage: Language = Language.SIMPLIFIED_CHINESE) => {
  const provider = process.env.AI_PROVIDER || 'gemini';

  if (provider === 'gemini') {
    return analyzeWithGemini(content, targetLanguage);
  } else {
    return analyzeWithBackend(content, targetLanguage);
  }
};

const analyzeWithGemini = async (content: string, targetLanguage: Language) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze this crypto news for sentiment (BULLISH, BEARISH, or NEUTRAL) and provide a 1-sentence summary: "${content}" 并将内容全部翻译为${targetLanguage}`,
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
    const isRateLimited = error?.message?.includes('429') || error?.status === 429;
    return {
      sentiment: Sentiment.NEUTRAL,
      summary: content,
      isUrgent: false,
      error: isRateLimited ? 'RATE_LIMIT_EXCEEDED' : 'UNKNOWN_ERROR'
    };
  }
};

const analyzeWithBackend = async (content: string, targetLanguage: Language) => {
  try {
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, targetLanguage }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Backend analysis failed');
    }

    const result = await response.json();
    return {
      sentiment: result.sentiment as Sentiment,
      summary: result.summary,
      isUrgent: result.isUrgent,
      error: null
    };
  } catch (error: any) {
    console.error("Backend AI Analysis Error:", error);
    return {
      sentiment: Sentiment.NEUTRAL,
      summary: content,
      isUrgent: false,
      error: 'BACKEND_ERROR'
    };
  }
};
