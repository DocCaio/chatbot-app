
import { GoogleGenAI } from "@google/genai";
import type { Message } from "../types/chat";

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

export async function* streamChat(history: Message[], prompt: string) {
  const chat = ai.chats.create({
    model: "gemini-2.5-flash",
    history: history.map((m) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }],
    })),
  });

  const stream = await chat.sendMessageStream({ message: prompt });
  for await (const chunk of stream) {
    if (chunk.text) yield chunk.text;
  }
}