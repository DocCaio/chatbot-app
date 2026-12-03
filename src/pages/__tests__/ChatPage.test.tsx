import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { streamChat } from "../../services/gemini";
import { failingStream, streamOf } from "../../test/factories";
import { renderWithProviders } from "../../test/utils";
import ChatPage from "../ChatPage";

vi.mock("../../services/gemini", () => ({ streamChat: vi.fn() }));

const mockedStream = vi.mocked(streamChat);

function renderChat(route = "/chat") {
  return renderWithProviders(<ChatPage />, {
    route,
    path: "/chat/:conversationId?",
  });
}

async function sendMessage(text: string) {
  const user = userEvent.setup();
  await user.type(screen.getByRole("textbox", { name: "Mensagem" }), text);
  await user.click(screen.getByRole("button", { name: "Enviar" }));
  return user;
}

describe("ChatPage", () => {
  beforeEach(() => {
    mockedStream.mockReset();
  });

  it("mostra o estado vazio em uma nova conversa", () => {
    renderChat();

    expect(
      screen.getByRole("heading", { name: "Como posso ajudar?" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Apagar conversa")).not.toBeInTheDocument();
  });

  it("envia a pergunta, mostra a resposta e abre a conversa pela URL", async () => {
    mockedStream.mockImplementation(
      streamOf("Resposta do Gemini") as unknown as typeof streamChat,
    );
    renderChat();

    await sendMessage("Olá!");

    expect(await screen.findByText("Resposta do Gemini")).toBeInTheDocument();
    expect(screen.getByText("Olá!")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByTestId("location")).toHaveTextContent(/^\/chat\/.+/),
    );
  });

  it("mostra o erro quando a API falha", async () => {
    mockedStream.mockImplementation(
      failingStream("Falha na API") as unknown as typeof streamChat,
    );
    renderChat();

    await sendMessage("oi");

    expect(await screen.findByRole("alert")).toHaveTextContent("Falha na API");
  });

  it("redireciona para /chat quando a conversa não existe", () => {
    renderChat("/chat/nao-existe");

    expect(screen.getByTestId("location")).toHaveTextContent(/^\/chat$/);
  });

  it("apaga a conversa e volta para o estado vazio", async () => {
    mockedStream.mockImplementation(
      streamOf("ok") as unknown as typeof streamChat,
    );
    renderChat();
    const user = await sendMessage("oi");

    await user.click(
      await screen.findByRole("button", { name: "Apagar conversa" }),
    );

    expect(
      await screen.findByRole("heading", { name: "Como posso ajudar?" }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("location")).toHaveTextContent(/^\/chat$/);
  });
});