import { describe, expect, it } from "vitest";
import {
  clearConversations,
  loadConversations,
  saveConversations,
} from "../storage";
import { makeConversation, makeMessage } from "../../test/factories";

const STORAGE_KEY = "chatbot-gemini:v1:conversations";

describe("storage", () => {
  it("retorna lista vazia quando não há nada salvo", () => {
    expect(loadConversations()).toEqual([]);
  });

  it("salva e carrega as conversas", () => {
    const conversations = [
      makeConversation({ id: "a", title: "Primeira" }),
      makeConversation({ id: "b", title: "Segunda" }),
    ];

    saveConversations(conversations);

    expect(loadConversations()).toEqual(conversations);
  });

  it("retorna lista vazia quando o JSON está inválido", () => {
    window.localStorage.setItem(STORAGE_KEY, "{isso não é json");

    expect(loadConversations()).toEqual([]);
  });

  it("retorna lista vazia quando o conteúdo não é uma lista", () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ a: 1 }));

    expect(loadConversations()).toEqual([]);
  });

  it("normaliza mensagens que ficaram presas em streaming", () => {
    saveConversations([
      makeConversation({
        id: "a",
        messages: [
          makeMessage({ id: "1", role: "model", content: "parcial", status: "streaming" }),
          makeMessage({ id: "2", role: "model", content: "", status: "sending" }),
          makeMessage({ id: "3", role: "model", content: "ok", status: "done" }),
        ],
      }),
    ]);

    const [conversation] = loadConversations();

    expect(conversation.messages.map((m) => m.status)).toEqual([
      "done",
      "error",
      "done",
    ]);
  });

  it("limpa as conversas salvas", () => {
    saveConversations([makeConversation()]);

    clearConversations();

    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(loadConversations()).toEqual([]);
  });
});
