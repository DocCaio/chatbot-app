import ReactMarkdown from "react-markdown";
import type { Message } from "../../types/chat";
import TypingIndicator from "./TypingIndicator";

const markdownStyles = [
  "[&_p]:my-2 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0",
  "[&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5",
  "[&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5",
  "[&_a]:text-sky-600 [&_a]:underline dark:[&_a]:text-sky-400",
  "[&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-zinc-900 [&_pre]:p-3 [&_pre]:text-sm [&_pre]:text-zinc-100",
  "[&_code]:rounded [&_code]:bg-zinc-200 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[0.9em] dark:[&_code]:bg-zinc-700",
  "[&_pre_code]:bg-transparent [&_pre_code]:p-0",
].join(" ");

interface Props {
  message: Message;
}

export default function MessageBubble({ message }: Props) {
  const isUser = message.role === "user";
  const isWaiting = message.status === "streaming" && !message.content;
  const isError = message.status === "error";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={[
          "max-w-[85%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed sm:max-w-[75%]",
          isUser
            ? "whitespace-pre-wrap bg-sky-600 text-white"
            : "bg-white text-zinc-900 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-800",
        ].join(" ")}
      >
        {isUser ? (
          message.content
        ) : isWaiting ? (
          <TypingIndicator />
        ) : (
          <div className={markdownStyles}>
            {message.content ? (
              <ReactMarkdown>{message.content}</ReactMarkdown>
            ) : null}
            {isError && (
              <p className="text-sm text-red-600 dark:text-red-400">
                {message.content
                  ? "A resposta foi interrompida."
                  : "Não foi possível gerar a resposta."}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
