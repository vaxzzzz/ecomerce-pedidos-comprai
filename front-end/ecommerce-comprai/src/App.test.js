import { render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => [] });
  localStorage.clear();
});

test('renders the Comprai storefront', () => {
  render(<App />);
  expect(screen.getAllByText(/CURADORIA COMPRAI/i).length).toBeGreaterThan(0);
  expect(screen.getByRole("link", { name: /comprai início/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /abrir sacola/i })).toBeInTheDocument();
});
