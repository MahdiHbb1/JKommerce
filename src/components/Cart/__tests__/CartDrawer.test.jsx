import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LanguageProvider } from '../../../context/LanguageContext';
import CartDrawer from '../CartDrawer';

const mocks = vi.hoisted(() => ({
  updateQuantity: vi.fn(),
  removeFromCart: vi.fn(),
  onClose: vi.fn(),
}));

const sampleItem = {
  id: 'product-uuid-1',
  cartItemId: 'product-uuid-1-L-Soga-12345',
  slug: 'batik-tulis-parang',
  name: 'Batik Tulis Parang',
  price: 1200000,
  quantity: 2,
  stock: 5,
  selectedSize: 'L',
  selectedColor: 'Soga',
  images: ['/parang.jpg'],
};

vi.mock('../../../context/CartContext', () => ({
  useCart: () => ({
    cartItems: [sampleItem],
    updateQuantity: mocks.updateQuantity,
    removeFromCart: mocks.removeFromCart,
    getTotalPrice: () => 2400000,
    getTotalItems: () => 2,
  }),
}));

const renderDrawer = () =>
  render(
    <MemoryRouter>
      <LanguageProvider>
        <CartDrawer isOpen={true} onClose={mocks.onClose} />
      </LanguageProvider>
    </MemoryRouter>,
  );

beforeEach(() => {
  localStorage.setItem('janoerkoening_language', 'id');
  vi.clearAllMocks();
});

describe('CartDrawer', () => {
  it('renders selectedSize/selectedColor and sends cartItemId on update/remove', () => {
    renderDrawer();

    expect(screen.getByText('Batik Tulis Parang')).toBeInTheDocument();
    expect(screen.getByText(/Ukuran: L/)).toBeInTheDocument();
    expect(screen.getByText(/Warna: Soga/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Tambah jumlah' }));
    expect(mocks.updateQuantity).toHaveBeenCalledWith(sampleItem.cartItemId, 3);

    fireEvent.click(screen.getByRole('button', { name: 'Kurangi jumlah' }));
    expect(mocks.updateQuantity).toHaveBeenCalledWith(sampleItem.cartItemId, 1);

    fireEvent.click(screen.getByRole('button', { name: 'Hapus item' }));
    expect(mocks.removeFromCart).toHaveBeenCalledWith(sampleItem.cartItemId);
  });

  it('closes on Escape key', () => {
    renderDrawer();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(mocks.onClose).toHaveBeenCalledTimes(1);
  });
});
