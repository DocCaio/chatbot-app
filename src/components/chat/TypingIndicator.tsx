export default function TypingIndicator() {
  return (
    <span
      role="status"
      aria-label="O Gemini está escrevendo"
      className="inline-flex items-center gap-1 py-1"
    >
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="size-1.5 animate-bounce rounded-full bg-zinc-400 motion-reduce:animate-none dark:bg-zinc-500"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  );
}
