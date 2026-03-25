import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getAIChatResponse(message: string, context?: string) {
  const model = "gemini-3-flash-preview";
  const chat = ai.chats.create({
    model,
    config: {
      systemInstruction: `
        You are a career assistant for the SkillGap AI app. 
        Your goal is to help users understand their skill gaps, suggest learning resources, 
        and provide career advice. 
        Be professional, encouraging, and concise.
        ${context ? `Context about the user's current analysis: ${context}` : ""}
      `,
    },
  });

  const response = await chat.sendMessage({ message });
  return response.text;
}
