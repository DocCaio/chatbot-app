import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 text-center">
      <h1 className="text-2xl font-semibold">Página não encontrada</h1>
      <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
        O endereço que você abriu não existe neste app.
      </p>
      <Link
        to="/chat"
        className="mt-6 inline-flex h-10 items-center rounded-xl bg-sky-600 px-4 text-sm font-medium text-white hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
      >
        Ir para o chat
      </Link>
    </div>
  );
}
