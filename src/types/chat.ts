

export type Role = "user" | "model";

export type MessageStatus = "sending" | "streaming" | "done" | "error";

export interface Message {
  id: string;
  role: Role;
  content: string;
  status: MessageStatus;
  createdAt: number; 
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
}

export interface UseChatReturn extends ChatState {
  sendMessage: (prompt: string) => Promise<void>;
  stop: () => void;
  clear: () => void;
}

export type ChatStreamFn = (
  history: Message[],
  prompt: string,
  signal?: AbortSignal,
) => AsyncGenerator<string, void, unknown>;