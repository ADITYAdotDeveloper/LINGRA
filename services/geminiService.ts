
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { LanguageEntry } from "../types";

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

const dissectionSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    hindi: { type: Type.STRING, description: "The sentence translated/transliterated to Hindi (Devanagari)" },
    hinglish: { type: Type.STRING, description: "The Hindi sentence in Latin script (Standard)" },
    casual_hinglish: { type: Type.STRING, description: "How a native speaker would casually say this in Hinglish (Slang/Colloquial)" },
    tamil: { type: Type.STRING, description: "The sentence translated to Tamil" },
    english_gloss: { type: Type.STRING, description: "A natural English translation/meaning" },
    dissection: {
      type: Type.ARRAY,
      description: "Word-by-word breakdown",
      items: {
        type: Type.OBJECT,
        properties: {
          word: { type: Type.STRING, description: "Original word segment (or Hindi equivalent)" },
          hinglish: { type: Type.STRING, description: "Pronunciation" },
          tamil: { type: Type.STRING, description: "Tamil equivalent" },
          meaning: { type: Type.STRING, description: "English meaning of this specific word" }
        },
        required: ["word", "hinglish", "tamil", "meaning"]
      }
    }
  },
  required: ["hindi", "hinglish", "casual_hinglish", "tamil", "english_gloss", "dissection"]
};

export const processTextEntry = async (text: string): Promise<Omit<LanguageEntry, 'id' | 'created_at'>> => {
  if (!GEMINI_API_KEY) {
    throw new Error("Gemini API Key is missing.");
  }

  const prompt = `
    You are a world-class linguist. Analyze the following input text. 
    The input text can be in English, Hindi, Hinglish, or Tamil.
    
    Your task:
    1. Interpret the meaning.
    2. Convert it to Hindi (Devanagari).
    3. Convert it to Hinglish (Latin script).
    4. Provide a "Casual Hinglish" version (how friends speak to each other, using slang if appropriate).
    5. Translate it to Tamil.
    6. Provide a clear English gloss/meaning.
    7. Break it down word-by-word into a dissection table.

    Input Text: "${text}"
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: dissectionSchema,
        systemInstruction: "You are a precise translator assistant. Always output strict JSON."
      }
    });

    const result = JSON.parse(response.text);

    return {
      input_text: text,
      hindi: result.hindi,
      hinglish: result.hinglish,
      casual_hinglish: result.casual_hinglish,
      tamil: result.tamil,
      english_gloss: result.english_gloss,
      dissection: result.dissection
    };
  } catch (error) {
    console.error("Gemini processing error:", error);
    throw error;
  }
};

export const generateQuizQuestions = async (entries: LanguageEntry[]): Promise<any[]> => {
  if (entries.length < 3) return [];

  // Randomly select recent entries
  const historyContext = JSON.stringify(entries.slice(0, 10).map(e => ({ hindi: e.hindi, meaning: e.english_gloss })));

  const prompt = `
    Create 5 multiple-choice quiz questions based on this learning history.
    Focus on vocabulary and translation.
    
    History: ${historyContext}

    Output JSON format:
    [
      {
        "question": "string",
        "options": ["string", "string", "string", "string"],
        "correctAnswer": "string"
      }
    ]
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });
    return JSON.parse(response.text);
  } catch (e) {
    console.error(e);
    return [];
  }
};
