import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "../../test/utils";
import HomePage from "../HomePage";

describe("HomePage", () => {
  it("mostra o título e o link para iniciar a conversa", () => {
    renderWithProviders(<HomePage />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Converse com o Gemini" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Iniciar conversa" })).toHaveAttribute(
      "href",
      "/chat",
    );
  });
});
