import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { Conversation } from "../types/chat";
import {
  clearConversations,
  loadConversations,
  saveConversations,
} from "../lib/storage";
import {
  ConversationsContext,
  type ConversationsContextValue,
} from "./conversations-context";

export default function Providers({ children }: { children: ReactNode }) {

  const [conversations, setConversations] = useState<Conversation[]>(
    loadConversations,
  );

 
  useEffect(() => {
    saveConversations(conversations);
  }, [conversations]);

  const getConversation = useCallback(
    (id: string) => conversations.find((c) => c.id === id),
    [conversations],
  );

  const upsertConversation = useCallback((conversation: Conversation) => {
    setConversations((prev) => {
      const exists = prev.some((c) => c.id === conversation.id);
      const next = exists
        ? prev.map((c) => (c.id === conversation.id ? conversation : c))
        : [conversation, ...prev];
   
      return [...next].sort((a, b) => b.updatedAt - a.updatedAt);
    });
  }, []);

  const deleteConversation = useCallback((id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setConversations([]);
    clearConversations();
  }, []);

  const value = useMemo<ConversationsContextValue>(
    () => ({
      conversations,
      getConversation,
      upsertConversation,
      deleteConversation,
      clearAll,
    }),
    [conversations, getConversation, upsertConversation, deleteConversation, clearAll],
  );

  return (
    <ConversationsContext.Provider value={value}>
      {children}
    </ConversationsContext.Provider>
  );
}