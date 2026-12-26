import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { LanguageProvider } from '../../../context/LanguageContext';
import Home from '../Home';
import { fetchProducts } from '../../../lib/db/catalog.js';

vi.mock('../../../lib/db/catalog.js', () => ({
  fetchProducts: vi.fn(),
}));

vi.mock('../../../context/CartContext', () => ({
  useCart: () => ({ addToCart: vi.fn() }),
}));

vi.mock('../../../context/ToastContext', () => ({
  useToast: () => ({ success: vi.fn() }),
}));

vi.mock('../../../context/WishlistContext', () => ({
  useWishlist: () => ({
    isInWishlist: () => false,
    toggleWishlist: vi.fn(),
  }),
}));

const renderHome = () =>
  render(
    <HelmetProvider>
      <MemoryRouter initialEntries={['/']}>
        <LanguageProvider>
          <Home />
        </LanguageProvider>
      </MemoryRouter>
    </HelmetProvider>,
  );

beforeEach(() => {
  localStorage.setItem('janoerkoening_language', 'id');
  vi.clearAllMocks();
});

describe('Home v3 (3D Hero + Motif Archive)', () => {
  it('renders the 3D hero showcase with a non-lazy fetchpriority high active image and switches plates', async () => {
    fetchProducts.mockResolvedValue([]);
    renderHome();

    const heroImg = await screen.findByAltText(/sogan/i);
    expect(heroImg).not.toHaveAttribute('loading', 'lazy');
    expect(heroImg.getAttribute('fetchpriority') || heroImg.getAttribute('fetchPriority')).toBe('high');

    const plateTwoBtn = screen.getByRole('button', { name: /Tampilkan pelat 02: Parang/i });
    fireEvent.click(plateTwoBtn);
    expect(plateTwoBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('link', { name: /Lihat Karya/i })).toHaveAttribute('href', '/shop?pattern=Parang');
  });

  it('switches the interactive motif archive and updates the shop link', async () => {
    fetchProducts.mockResolvedValue([]);
    renderHome();

    const motifGroup = await screen.findByRole('group', { name: /Daftar motif/i });
    const kawungButton = within(motifGroup).getByRole('button', { name: /^Kawung/i });
    expect(kawungButton).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(kawungButton);

    expect(kawungButton).toHaveAttribute('aria-pressed', 'true');
    const patternLink = screen.getByRole('link', { name: /Jelajahi motif Kawung/i });
    expect(patternLink).toHaveAttribute('href', '/shop?pattern=Kawung');
  });
});
