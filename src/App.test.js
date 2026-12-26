import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders NOVA landing page CTA", () => {
  render(<App />);
  expect(screen.getAllByText(/Launch NOVA Chat/i)[0]).toBeInTheDocument();
});
