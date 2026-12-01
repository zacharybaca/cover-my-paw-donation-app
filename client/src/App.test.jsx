import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from './App.jsx';

describe('App', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          headers: new Headers({ 'content-type': 'application/json' }),
          json: () => Promise.resolve({ status: 'ok' }),
        })
      )
    );
  });

  it('renders starter heading and checks API health', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /mern starter/i })).toBeInTheDocument();
    expect(await screen.findByText(/api status: ok/i)).toBeInTheDocument();
  });
});
