import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ChatInput from "../ChatInput";

function setup(isLoading = false) {
  const onSend = vi.fn();
  const onStop = vi.fn();
  const user = userEvent.setup();
  render(<ChatInput onSend={onSend} onStop={onStop} isLoading={isLoading} />);
  return { user, onSend, onStop, textbox: screen.getByRole("textbox", { name: "Mensagem" }) };
}

describe("ChatInput", () => {
  it("deixa o botão Enviar desabilitado quando está vazio", async () => {
    const { user, textbox } = setup();
    const button = screen.getByRole("button", { name: "Enviar" });

    expect(button).toBeDisabled();

    await user.type(textbox, "oi");

    expect(button).toBeEnabled();
  });

  it("envia ao clicar em Enviar e limpa o campo", async () => {
    const { user, onSend, textbox } = setup();

    await user.type(textbox, "  Olá, Gemini  ");
    await user.click(screen.getByRole("button", { name: "Enviar" }));

    expect(onSend).toHaveBeenCalledWith("Olá, Gemini");
    expect(textbox).toHaveValue("");
  });

  it("envia ao apertar Enter", async () => {
    const { user, onSend, textbox } = setup();

    await user.type(textbox, "oi{Enter}");

    expect(onSend).toHaveBeenCalledWith("oi");
  });

  it("quebra a linha com Shift + Enter, sem enviar", async () => {
    const { user, onSend, textbox } = setup();

    await user.type(textbox, "oi{Shift>}{Enter}{/Shift}");

    expect(onSend).not.toHaveBeenCalled();
    expect(textbox).toHaveValue("oi\n");
  });

  it("não envia texto em branco", async () => {
    const { user, onSend, textbox } = setup();

    await user.type(textbox, "   {Enter}");

    expect(onSend).not.toHaveBeenCalled();
  });

  it("mostra o botão Parar enquanto carrega e chama onStop", async () => {
    const { user, onStop } = setup(true);

    expect(screen.queryByRole("button", { name: "Enviar" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Parar" }));

    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it("não envia com Enter enquanto uma resposta está em andamento", async () => {
    const { user, onSend, textbox } = setup(true);

    await user.type(textbox, "oi{Enter}");

    expect(onSend).not.toHaveBeenCalled();
  });
});
