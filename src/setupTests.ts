import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";


Element.prototype.scrollIntoView = vi.fn();

afterEach(() => {
  window.localStorage.clear();
  vi.clearAllMocks();
});
