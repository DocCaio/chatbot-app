import { Link, NavLink, useMatch, useNavigate } from "react-router";
import { useConversations } from "../../app/conversations-context";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: Props) {
  const { conversations, deleteConversation } = useConversations();
  const navigate = useNavigate();
  const match = useMatch("/chat/:conversationId");
  const activeId = match?.params.conversationId;

  function handleDelete(id: string) {
    deleteConversation(id);
    if (activeId === id) navigate("/chat");
  }

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Conversas"
        className={[
          "fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-zinc-200 bg-zinc-100 transition-transform md:static md:translate-x-0 dark:border-zinc-800 dark:bg-zinc-900",
          open ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        <div className="p-3">
          <Link
            to="/chat"
            onClick={onClose}
            className="flex h-10 items-center justify-center rounded-xl bg-sky-600 text-sm font-medium text-white hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            Nova conversa
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 pb-3">
          {conversations.length === 0 ? (
            <p className="px-3 py-4 text-sm text-zinc-500 dark:text-zinc-400">
              Suas conversas aparecem aqui.
            </p>
          ) : (
            <ul className="flex flex-col gap-0.5">
              {conversations.map((c) => (
                <li key={c.id} className="group relative">
                  <NavLink
                    to={`/chat/${c.id}`}
                    onClick={onClose}
                    className={({ isActive }) =>
                      [
                        "block truncate rounded-lg py-2 pl-3 pr-9 text-sm focus-visible:outline-2 focus-visible:outline-sky-600",
                        isActive
                          ? "bg-white font-medium shadow-sm dark:bg-zinc-800"
                          : "hover:bg-zinc-200/70 dark:hover:bg-zinc-800/60",
                      ].join(" ")
                    }
                  >
                    {c.title}
                  </NavLink>
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    aria-label={`Apagar conversa ${c.title}`}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-zinc-500 opacity-0 hover:bg-zinc-300/70 hover:text-red-600 focus-visible:opacity-100 group-hover:opacity-100 max-md:opacity-100 dark:hover:bg-zinc-700"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="size-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </nav>
      </aside>
    </>
  );
}