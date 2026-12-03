import type { ReactNode } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Providers from "../../app/providers";
import { loadConversations, saveConversations } from "../../lib/storage";
import { streamChat } from "../../services/gemini";
import {
  failingStream,
  makeConversation,
  makeMessage,
  streamOf,
} from "../../test/factories";
import { useChat } from "../useChat";

vi.mock("../../services/gemini", () => ({ streamChat: vi.fn() }));

const mockedStream = vi.mocked(streamChat);

function wrapper({ children }: { children: ReactNode }) {
  return (
    <Providers>
      <MemoryRouter initialEntries={["/chat"]}>{children}</MemoryRouter>
    </Providers>
  );
}

function setup(conversationId?: string) {
  return renderHook(() => useChat(conversationId), { wrapper });
}

describe("useChat", () => {
  beforeEach(() => {
    mockedStream.mockReset();
  });

  it("começa vazio", () => {
    const { result } = setup();

    expect(result.current.messages).toEqual([]);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it("carrega as mensagens de uma conversa existente", () => {
    saveConversations([
      makeConversation({
        id: "c1",
        messages: [
          makeMessage({ content: "pergunta" }),
          makeMessage({ role: "model", content: "resposta" }),
        ],
      }),
    ]);

    const { result } = setup("c1");

    expect(result.current.messages.map((m) => m.content)).toEqual([
      "pergunta",
      "resposta",
    ]);
  });

  it("envia a mensagem e junta os trechos da resposta", async () => {
    mockedStream.mockImplementation(
      streamOf("Olá", " mundo") as unknown as typeof streamChat,
    );
    const { result } = setup();

    await act(async () => {
      await result.current.sendMessage("Oi, Gemini");
    });

    expect(result.current.messages).toHaveLength(2);
    expect(result.current.messages[0]).toMatchObject({
      role: "user",
      content: "Oi, Gemini",
    });
    expect(result.current.messages[1]).toMatchObject({
      role: "model",
      content: "Olá mundo",
      status: "done",
    });
    expect(result.current.isLoading).toBe(false);
  });

  it("salva a conversa ao final da resposta", async () => {
    mockedStream.mockImplementation(
      streamOf("Brasília") as unknown as typeof streamChat,
    );
    const { result } = setup();

    await act(async () => {
      await result.current.sendMessage("Qual é a capital do Brasil?");
    });

    const saved = loadConversations();
    expect(saved).toHaveLength(1);
    expect(saved[0].title).toBe("Qual é a capital do Brasil?");
    expect(saved[0].messages).toHaveLength(2);
  });

  it("ignora mensagens em branco", async () => {
    const { result } = setup();

    await act(async () => {
      await result.current.sendMessage("   ");
    });

    expect(mockedStream).not.toHaveBeenCalled();
    expect(result.current.messages).toEqual([]);
  });

  it("envia o histórico anterior na segunda mensagem", async () => {
    const { result } = setup();

    mockedStream.mockImplementation(
      streamOf("r1") as unknown as typeof streamChat,
    );
    await act(async () => {
      await result.current.sendMessage("p1");
    });

    mockedStream.mockImplementation(
      streamOf("r2") as unknown as typeof streamChat,
    );
    await act(async () => {
      await result.current.sendMessage("p2");
    });

    const [history, prompt] = mockedStream.mock.calls[1];
    expect(prompt).toBe("p2");
    expect(history.map((m) => m.content)).toEqual(["p1", "r1"]);
  });

  it("mostra o erro quando a API falha", async () => {
    mockedStream.mockImplementation(
      failingStream("Falha na API") as unknown as typeof streamChat,
    );
    const { result } = setup();

    await act(async () => {
      await result.current.sendMessage("oi");
    });

    expect(result.current.error).toBe("Falha na API");
    expect(result.current.messages[1].status).toBe("error");
    expect(result.current.isLoading).toBe(false);
  });

  it("trata resposta vazia como erro", async () => {
    mockedStream.mockImplementation(
      streamOf() as unknown as typeof streamChat,
    );
    const { result } = setup();

    await act(async () => {
      await result.current.sendMessage("oi");
    });

    expect(result.current.error).toBe(
      "O Gemini não devolveu nenhuma resposta. Tente novamente.",
    );
    expect(result.current.messages[1].status).toBe("error");
  });

  it("mantém o trecho parcial quando o usuário para a resposta", async () => {
    mockedStream.mockImplementation(((_history, _prompt, signal) => {
      return (async function* () {
        yield "parcial";
        await new Promise<void>((resolve) =>
          signal?.addEventListener("abort", () => resolve()),
        );
      })();
    }) as typeof streamChat);

    const { result } = setup();

    let pending!: Promise<void>;
    act(() => {
      pending = result.current.sendMessage("oi");
    });

    await waitFor(() =>
      expect(result.current.messages[1]?.content).toBe("parcial"),
    );
    expect(result.current.isLoading).toBe(true);

    act(() => result.current.stop());
    await act(async () => {
      await pending;
    });

    expect(result.current.messages[1]).toMatchObject({
      content: "parcial",
      status: "done",
    });
    expect(result.current.isLoading).toBe(false);
  });

  it("apaga a conversa ao limpar", async () => {
    mockedStream.mockImplementation(
      streamOf("ok") as unknown as typeof streamChat,
    );
    const { result } = setup();

    await act(async () => {
      await result.current.sendMessage("oi");
    });
    expect(loadConversations()).toHaveLength(1);

    act(() => result.current.clear());

    expect(result.current.messages).toEqual([]);
    expect(loadConversations()).toHaveLength(0);
  });
});