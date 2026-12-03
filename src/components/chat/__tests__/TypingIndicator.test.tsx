import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import TypingIndicator from "../TypingIndicator";

describe("TypingIndicator", () => {
  it("é anunciado como status para leitores de tela", () => {
    render(<TypingIndicator />);

    expect(
      screen.getByRole("status", { name: "O Gemini está escrevendo" }),
    ).toBeInTheDocument();
  });
});
