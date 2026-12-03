import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "../../test/utils";
import NotFoundPage from "../NotFoundPage";

describe("NotFoundPage", () => {
  it("avisa que a página não existe e oferece o caminho de volta", () => {
    renderWithProviders(<NotFoundPage />);

    expect(
      screen.getByRole("heading", { name: "Página não encontrada" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir para o chat" })).toHaveAttribute(
      "href",
      "/chat",
    );
  });
});
