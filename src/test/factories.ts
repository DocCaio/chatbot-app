import type { Conversation, Message } from "../types/chat";

let counter = 0;

export function makeMessage(overrides: Partial<Message> = {}): Message {
  counter += 1;
  return {
    id: `msg-${counter}`,
    role: "user",
    content: "Olá",
    status: "done",
    createdAt: 1,
    ...overrides,
  };
}

export function makeConversation(
  overrides: Partial<Conversation> = {},
): Conversation {
  counter += 1;
  return {
    id: `conv-${counter}`,
    title: "Conversa de teste",
    messages: [],
    createdAt: 1,
    updatedAt: 1,
    ...overrides,
  };
}


export function streamOf(...chunks: string[]) {
  return async function* (): AsyncGenerator<string, void, unknown> {
    for (const chunk of chunks) yield chunk;
  };
}


export function failingStream(message: string) {
  return (

    async function* (): AsyncGenerator<string, void, unknown> {
      throw new Error(message);
    }
  );
}