
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App.jsx';

const mockArticle = {
  id: 'test-1',
  title: 'AI Technology Is Changing the World',
  summary: 'A test news article for Dispatch.',
  category: 'Technology',
  source: 'Test News',
  publishedAt: new Date().toISOString()
};

beforeEach(() => {
  localStorage.clear();

  global.fetch = vi.fn(async (url) => {
    if (url.includes('/api/health')) {
      return {
        ok: true,
        json: async () => ({ ok: true })
      };
    }

    if (url.includes('/api/categories')) {
      return {
        ok: true,
        json: async () => ['India', 'Technology', 'Business']
      };
    }

    if (url.includes('/api/articles')) {
      return {
        ok: true,
        json: async () => ({ data: [mockArticle] })
      };
    }

    return {
      ok: false,
      json: async () => ({})
    };
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Dispatch News App', () => {
  it('displays the Dispatch website header', async () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('link', { name: 'Dispatch' })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('searchbox', { name: 'Search stories' })
    ).toBeInTheDocument();
  });

  it('loads and displays news articles', async () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );

    expect(
      await screen.findByText(mockArticle.title)
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: 'Top stories' })
    ).toBeInTheDocument();
  });
});
