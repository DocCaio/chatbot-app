import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useConversations } from "../app/conversations-context";
import { streamChat } from "../services/gemini";
import type { Message, UseChatReturn } from "../types/chat";


function buildHistory(messages: Message[]): Message[] {
  const history: Message[] = [];
  for (let i = 0; i < messages.length - 1; i++) {
    const a = messages[i];
    const b = messages[i + 1];
    if (
      a.role === "user" &&
      a.status === "done" &&
      b.role === "model" &&
      b.status === "done" &&
      b.content
    ) {
      history.push(a, b);
      i++;
    }
  }
  return history;
}

function makeTitle(text: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > 40 ? `${clean.slice(0, 40)}…` : clean;
}

export function useChat(conversationId?: string): UseChatReturn {
  const navigate = useNavigate();
  const { getConversation, upsertConversation, deleteConversation } =
    useConversations();

  const [messages, setMessages] = useState<Message[]>(() =>
    conversationId ? (getConversation(conversationId)?.messages ?? []) : [],
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messagesRef = useRef(messages);
  const activeIdRef = useRef<string | undefined>(conversationId);
  const abortRef = useRef<AbortController | null>(null);
  const discardedRef = useRef(new Set<string>());
  const getConversationRef = useRef(getConversation);

  useEffect(() => {
    getConversationRef.current = getConversation;
  });

  const setBoth = useCallback((next: Message[]) => {
    messagesRef.current = next;
    setMessages(next);
  }, []);

  // Trocou de conversa pela URL: aborta o stream e carrega a outra conversa.
  useEffect(() => {
    if (conversationId === activeIdRef.current) return;
    abortRef.current?.abort();
    activeIdRef.current = conversationId;
    setBoth(
      conversationId
        ? (getConversationRef.current(conversationId)?.messages ?? [])
        : [],
    );
    setError(null);
    setIsLoading(false);
  }, [conversationId, setBoth]);


  useEffect(() => () => abortRef.current?.abort(), []);

  const sendMessage = useCallback(
    async (prompt: string) => {
      const text = prompt.trim();
      if (!text || isLoading) return;

      const isNew = !activeIdRef.current;
      const id = activeIdRef.current ?? crypto.randomUUID();
      activeIdRef.current = id;

      const existing = getConversationRef.current(id);
      const history = buildHistory(messagesRef.current);
      const now = Date.now();

      const userMsg: Message = {
        id: crypto.randomUUID(),
        role: "user",
        content: text,
        status: "done",
        createdAt: now,
      };
      const modelMsg: Message = {
        id: crypto.randomUUID(),
        role: "model",
        content: "",
        status: "streaming",
        createdAt: now,
      };
      const base = [...messagesRef.current, userMsg];

      setBoth([...base, modelMsg]);
      setError(null);
      setIsLoading(true);

      const controller = new AbortController();
      abortRef.current = controller;
      const isActive = () => activeIdRef.current === id;

      let answer = "";
      let status: Message["status"] = "done";

      try {
        for await (const chunk of streamChat(history, text, controller.signal)) {
          answer += chunk;
          if (isActive()) setBoth([...base, { ...modelMsg, content: answer }]);
        }
        if (!answer) {
          status = "error";
          if (isActive() && !controller.signal.aborted) {
            setError("O Gemini não devolveu nenhuma resposta. Tente novamente.");
          }
        }
      } catch (err) {
        if (controller.signal.aborted) {
          status = answer ? "done" : "error";
        } else {
          status = "error";
          if (isActive()) {
            setError(
              err instanceof Error
                ? err.message
                : "Não foi possível falar com o Gemini.",
            );
          }
        }
      } finally {
        const finalMessages = [
          ...base,
          { ...modelMsg, content: answer, status },
        ];

        if (isActive()) {
          setBoth(finalMessages);
          setIsLoading(false);
        }
        if (abortRef.current === controller) abortRef.current = null;

 
        const wasDeleted =
          discardedRef.current.has(id) ||
          (!!existing && !getConversationRef.current(id));

        if (!wasDeleted) {
          upsertConversation({
            id,
            title: existing?.title ?? makeTitle(text),
            messages: finalMessages,
            createdAt: existing?.createdAt ?? now,
            updatedAt: Date.now(),
          });
          if (isNew && isActive()) navigate(`/chat/${id}`, { replace: true });
        }
      }
    },
    [isLoading, navigate, setBoth, upsertConversation],
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const clear = useCallback(() => {
    abortRef.current?.abort();
    const id = activeIdRef.current;
    setBoth([]);
    setError(null);
    setIsLoading(false);
    if (id) {
      discardedRef.current.add(id);
      deleteConversation(id);
      activeIdRef.current = undefined;
      navigate("/chat");
    }
  }, [deleteConversation, navigate, setBoth]);

  return { messages, isLoading, error, sendMessage, stop, clear };
}
