import { GoogleGenAI } from "@google/genai";
import type { Message } from "../types/chat";

const MODEL = import.meta.env.VITE_GEMINI_MODEL || "gemini-3.5-flash-lite";

let client: GoogleGenAI | null = null;

function getClient(): GoogleGenAI {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Chave da API não configurada. Defina VITE_GEMINI_API_KEY no .env (local) ou nas Environment Variables da Vercel e faça um novo deploy.",
    );
  }
  client ??= new GoogleGenAI({ apiKey });
  return client;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function readApiMessage(value: unknown): string | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const error = (value as { error?: { message?: unknown } }).error;
  return typeof error?.message === "string" ? error.message : undefined;
}

function toFriendlyError(err: unknown): Error {
  const raw = err instanceof Error ? err.message : String(err);
  const outer = readApiMessage(parseJson(raw));
  if (!outer) return new Error(raw);
  const inner = readApiMessage(parseJson(outer));
  return new Error(inner ?? outer);
}

export async function* streamChat(
  history: Message[],
  prompt: string,
  signal?: AbortSignal,
) {
  const ai = getClient();

  try {
    const chat = ai.chats.create({
      model: MODEL,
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
  } catch (err) {
    throw toFriendlyError(err);
  }
}