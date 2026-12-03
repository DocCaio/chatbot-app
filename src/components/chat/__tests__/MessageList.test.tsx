import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeMessage } from "../../../test/factories";
import MessageList from "../MessageList";

describe("MessageList", () => {
  it("mostra o estado vazio quando não há mensagens", () => {
    render(<MessageList messages={[]} />);

    expect(
      screen.getByRole("heading", { name: "Como posso ajudar?" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("log")).not.toBeInTheDocument();
  });

  it("renderiza as mensagens na ordem", () => {
    render(
      <MessageList
        messages={[
          makeMessage({ content: "pergunta" }),
          makeMessage({ role: "model", content: "resposta" }),
        ]}
      />,
    );

    const log = screen.getByRole("log");

    expect(log).toHaveTextContent(/pergunta.*resposta/);
  });

  it("rola até a última mensagem", () => {
    render(<MessageList messages={[makeMessage()]} />);

    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });
});
