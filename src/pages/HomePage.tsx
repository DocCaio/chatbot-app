import { Link } from "react-router";

const features = [
  {
    title: "Respostas em tempo real",
    text: "O texto aparece conforme o Gemini escreve, e você pode parar a qualquer momento.",
  },
  {
    title: "Histórico no navegador",
    text: "Suas conversas ficam salvas neste dispositivo e voltam quando você reabre o app.",
  },
  {
    title: "Markdown e código",
    text: "Listas, links e blocos de código são formatados na resposta.",
  },
];

export default function HomePage() {
  return (
    <div className="h-full overflow-y-auto px-6 py-16">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Converse com o Gemini
        </h1>
        <p className="mt-4 max-w-prose text-lg text-zinc-600 dark:text-zinc-400">
          Um chat feito com React, TypeScript e Tailwind, ligado à API do Gemini.
        </p>

        <Link
          to="/chat"
          className="mt-8 inline-flex h-11 items-center rounded-xl bg-sky-600 px-5 text-sm font-medium text-white hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
        >
          Iniciar conversa
        </Link>

        <dl className="mt-14 grid gap-8 sm:grid-cols-3">
          {features.map((f) => (
            <div key={f.title}>
              <dt className="font-medium">{f.title}</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {f.text}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
