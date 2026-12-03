import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import Providers from "../app/providers";

interface Options {
 
  route?: string;

  path?: string;
}

export function renderWithProviders(
  ui: ReactElement,
  { route = "/", path = "*" }: Options = {},
) {
  return render(
    <Providers>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path={path} element={ui} />
        </Routes>
      </MemoryRouter>
    </Providers>,
  );
}