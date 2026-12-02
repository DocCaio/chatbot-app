import type { Conversation } from "../types/chat";

const STORAGE_KEY = "chatbot-gemini:v1:conversations";

function isBrowser() {
  return typeof window !== "undefined" && !!window.localStorage;
}

function normalize(conversations: Conversation[]): Conversation[] {
  return conversations.map((c) => ({
    ...c,
    messages: c.messages.map((m) =>
      m.status === "streaming" || m.status === "sending"
        ? { ...m, status: m.content ? "done" : "error" }
        : m,
    ),
  }));
}

export function loadConversations(): Conversation[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return normalize(parsed as Conversation[]);
  } catch {
    return [];
  }
}

export function saveConversations(conversations: Conversation[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
  } catch (error) {
  
    console.warn("Não foi possível salvar as conversas no localStorage", error);
  }
}

export function clearConversations(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    
    console.warn("Não foi possível limpar as conversas do localStorage", error);
  }
}