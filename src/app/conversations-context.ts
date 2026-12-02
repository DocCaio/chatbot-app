import { createContext, useContext } from "react";
import type { Conversation } from "../types/chat";

export interface ConversationsContextValue {
  conversations: Conversation[];
  getConversation: (id: string) => Conversation | undefined;
  upsertConversation: (conversation: Conversation) => void;
  deleteConversation: (id: string) => void;
  clearAll: () => void;
}

export const ConversationsContext =
  createContext<ConversationsContextValue | null>(null);

export function useConversations() {
  const ctx = useContext(ConversationsContext);
  if (!ctx) {
    throw new Error("useConversations deve ser usado dentro de <Providers>");
  }
  return ctx;
}