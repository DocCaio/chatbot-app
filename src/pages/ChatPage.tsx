import { Navigate, useParams } from "react-router";
import { useConversations } from "../app/conversations-context";
import ChatInput from "../components/chat/ChatInput";
import MessageList from "../components/chat/MessageList";
import { useChat } from "../hooks/useChat";

export default function ChatPage() {
  const { conversationId } = useParams();
  const { getConversation } = useConversations();
  const { messages, isLoading, error, sendMessage, stop, clear } =
    useChat(conversationId);

  // /chat/<id> que não existe (apagada ou link antigo)
  if (conversationId && !getConversation(conversationId)) {
    return <Navigate to="/chat" replace />;
  }

  return (
    <div className="flex h-full flex-col">
      {messages.length > 0 && (
        <div className="flex justify-end px-4 pt-2">
          <button
            type="button"
            onClick={clear}
            disabled={isLoading}
            className="rounded-lg px-2.5 py-1 text-xs text-zinc-500 hover:bg-zinc-200/60 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-sky-600 disabled:opacity-40 dark:hover:bg-zinc-800"
          >
            Apagar conversa
          </button>
        </div>
      )}

      <MessageList messages={messages} />

      {error && (
        <p
          role="alert"
          className="mx-auto mb-2 w-full max-w-3xl px-4 text-sm text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      )}

      <ChatInput onSend={sendMessage} onStop={stop} isLoading={isLoading} />
    </div>
  );
}
