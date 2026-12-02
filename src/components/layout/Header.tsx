import { Link } from "react-router";

interface Props {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: Props) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-zinc-200 px-4 dark:border-zinc-800">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Abrir conversas"
        className="-ml-2 rounded-lg p-2 hover:bg-zinc-200/60 focus-visible:outline-2 focus-visible:outline-sky-600 md:hidden dark:hover:bg-zinc-800"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      <Link to="/" className="text-base font-semibold tracking-tight">
        Chatbot Gemini
      </Link>
    </header>
  );
}