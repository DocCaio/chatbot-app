
import { GoogleGenAI } from "@google/genai";
import type { Message } from "../types/chat";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey });

export async function* streamChat(
  history: Message[],
  prompt: string,
  signal?: AbortSignal,
) {
  if (!apiKey) {
    throw new Error(
      "Chave da API não configurada. Defina VITE_GEMINI_API_KEY no .env.",
    );
  }

  const chat = ai.chats.create({
    model: "gemini-2.5-flash",
    history: history.map((m) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }],
    })),
  });

  const stream = await chat.sendMessageStream({ message: prompt });
  for await (const chunk of stream) {
    if (signal?.aborted) return;
    if (chunk.text) yield chunk.text;
  }
}