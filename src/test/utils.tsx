import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import Providers from "../app/providers";

// Mostra o caminho atual para os testes conferirem redirecionamentos.
function LocationDisplay() {
  const location = useLocation();
  return <div data-testid="location">{location.pathname}</div>;
}

interface Options {
  /** URL inicial. */
  route?: string;
  /** Padrão de rota onde o componente é montado. */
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
        <LocationDisplay />
      </MemoryRouter>
    </Providers>,
  );
}
