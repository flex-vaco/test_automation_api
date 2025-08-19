import { GoogleGenerativeAI } from "@google/generative-ai";
import { OpenAI } from 'openai';
import dotenv from 'dotenv';
dotenv.config();

export async function useGemini(prompt) {
  console.log("prompting to Gemini.");
  const gemini = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = gemini.getGenerativeModel({ model: "gemini-2.0-flash" });
  const result = await model.generateContent(prompt);
  return result.response.text();
}

export async function useChatGPT(prompt) {
  const openAi = new OpenAI({
    apiKey: process.env.OPEN_AI_KEY
  });
  
  const chatResponse = await openAi.chat.completions.create({
    model: 'gpt-4o',
    temperature: 0.2,
    messages: [
      {role: 'system', content: prompt}
    ]
  });
  return chatResponse.choices[0].message.content;
}
  
