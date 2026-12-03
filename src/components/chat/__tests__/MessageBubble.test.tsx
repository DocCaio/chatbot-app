import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeMessage } from "../../../test/factories";
import MessageBubble from "../MessageBubble";

describe("MessageBubble", () => {
  it("mostra o texto da mensagem do usuário", () => {
    render(<MessageBubble message={makeMessage({ content: "Oi, tudo bem?" })} />);

    expect(screen.getByText("Oi, tudo bem?")).toBeInTheDocument();
  });

  it("renderiza Markdown nas respostas do modelo", () => {
    render(
      <MessageBubble
        message={makeMessage({ role: "model", content: "Isso é **importante**" })}
      />,
    );

    expect(screen.getByText("importante").tagName).toBe("STRONG");
  });

  it("mostra o indicador de digitação enquanto a resposta não começou", () => {
    render(
      <MessageBubble
        message={makeMessage({ role: "model", content: "", status: "streaming" })}
      />,
    );

    expect(
      screen.getByRole("status", { name: "O Gemini está escrevendo" }),
    ).toBeInTheDocument();
  });

  it("mostra aviso quando a resposta falhou sem conteúdo", () => {
    render(
      <MessageBubble
        message={makeMessage({ role: "model", content: "", status: "error" })}
      />,
    );

    expect(
      screen.getByText("Não foi possível gerar a resposta."),
    ).toBeInTheDocument();
  });

  it("mantém o texto e avisa quando a resposta foi interrompida", () => {
    render(
      <MessageBubble
        message={makeMessage({ role: "model", content: "Começo da resposta", status: "error" })}
      />,
    );

    expect(screen.getByText("Começo da resposta")).toBeInTheDocument();
    expect(screen.getByText("A resposta foi interrompida.")).toBeInTheDocument();
  });
});
