import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders NOVA Assistant heading", () => {
  render(<App />);
  expect(screen.getByText(/NOVA Assistant/i)).toBeInTheDocument();
});
