import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import Admin from '../Admin';

const mocks = vi.hoisted(() => ({
  auth: {
    user: null,
    loading: false,
    isSupabaseConfigured: true,
    signIn: vi.fn(),
    signOut: vi.fn(),
  },
  fetchAdminProducts: vi.fn(),
  setVariantStock: vi.fn(),
}));

vi.mock('../../../context/AuthContext', () => ({
  useAuth: () => mocks.auth,
}));

vi.mock('../../../lib/db/admin', () => ({
  fetchAdminProducts: mocks.fetchAdminProducts,
  setVariantStock: mocks.setVariantStock,
}));

vi.mock('../../../components/Seo/PageMeta', () => ({
  default: () => null,
}));

const adminUser = {
  id: 'user-1',
  email: 'owner@example.com',
  app_metadata: { role: 'admin' },
};

const product = {
  id: 'p1',
  slug: 'batik-tulis-parang',
  name: 'Batik Tulis Parang',
  price_idr: 1850000,
  images: [],
  is_active: true,
  needs_verification: false,
  variants: [
    {
      id: 'v1',
      sku: 'SKU-1',
      size: 'M',
      color: 'Sogan',
      is_active: true,
      stock_on_hand: 5,
      stock_reserved: 2,
      stock_available: 3,
    },
  ],
};

function renderAdmin() {
  return render(<Admin />);
}

beforeEach(() => {
  mocks.auth = {
    user: null,
    loading: false,
    isSupabaseConfigured: true,
    signIn: vi.fn(),
    signOut: vi.fn(),
  };
  mocks.fetchAdminProducts.mockReset();
  mocks.setVariantStock.mockReset();
});

describe('Admin login', () => {
  it('menampilkan form masuk saat belum ada sesi', () => {
    renderAdmin();

    expect(
      screen.getByRole('heading', { level: 2, name: 'Masuk Panel Admin' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Kata sandi')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Masuk' })).toBeInTheDocument();
  });

  it('menampilkan pesan yang jelas saat kata sandi salah', async () => {
    mocks.auth.signIn.mockRejectedValue(new Error('Invalid login credentials'));
    renderAdmin();

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'owner@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Kata sandi'), {
      target: { value: 'salah' },
    });
    fireEvent.submit(screen.getByRole('button', { name: 'Masuk' }).closest('form'));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email atau kata sandi salah.',
    );
    expect(screen.getByRole('button', { name: 'Masuk' })).toBeEnabled();
  });

  it('menjelaskan panel belum aktif saat Supabase belum dikonfigurasi', () => {
    mocks.auth.isSupabaseConfigured = false;
    renderAdmin();

    expect(
      screen.getByRole('heading', { name: 'Panel admin belum aktif' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Supabase belum dikonfigurasi. Panel admin belum bisa dipakai.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Masuk' }),
    ).not.toBeInTheDocument();
  });
});

describe('Admin access guard', () => {
  it('menolak akun yang tidak punya role admin dan tidak memuat produk', () => {
    mocks.auth.user = {
      id: 'staff-1',
      email: 'staff@example.com',
      app_metadata: {},
    };
    renderAdmin();

    expect(
      screen.getByRole('heading', { level: 2, name: 'Akses ditolak' }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('staff@example.com')).toHaveLength(2);
    expect(screen.queryByText('Batik Tulis Parang')).not.toBeInTheDocument();
    expect(mocks.fetchAdminProducts).not.toHaveBeenCalled();
  });

  it('kembali ke form masuk saat sesi admin berakhir', async () => {
    mocks.auth.user = adminUser;
    mocks.fetchAdminProducts.mockResolvedValue([product]);
    const view = renderAdmin();

    expect(
      await screen.findByRole('heading', { level: 3, name: 'Batik Tulis Parang' }),
    ).toBeInTheDocument();

    mocks.auth = { ...mocks.auth, user: null };
    view.rerender(<Admin />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Masuk Panel Admin' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Batik Tulis Parang')).not.toBeInTheDocument();
  });
});

describe('Admin products', () => {
  beforeEach(() => {
    mocks.auth.user = adminUser;
  });

  it('menampilkan produk dan angka stok fisik, ditahan, serta tersedia', async () => {
    mocks.fetchAdminProducts.mockResolvedValue([product]);
    renderAdmin();

    expect(
      await screen.findByRole('heading', { level: 3, name: 'Batik Tulis Parang' }),
    ).toBeInTheDocument();
    expect(screen.getByText('SKU SKU-1')).toBeInTheDocument();
    expect(screen.getByText('Fisik')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('Ditahan')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('Tersedia')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ubah stok' })).toBeInTheDocument();
  });

  it('menampilkan keadaan kosong saat belum ada produk', async () => {
    mocks.fetchAdminProducts.mockResolvedValue([]);
    renderAdmin();

    expect(await screen.findByText('Belum ada produk.')).toBeInTheDocument();
  });

  it('menampilkan keadaan gagal dan tombol coba lagi', async () => {
    mocks.fetchAdminProducts.mockRejectedValue(
      new Error('Gagal memuat produk admin: boom'),
    );
    renderAdmin();

    expect(await screen.findByRole('alert')).toHaveTextContent('Gagal memuat produk.');
    expect(screen.getByRole('button', { name: 'Coba lagi' })).toBeInTheDocument();
  });

  it('menyimpan stok baru dan menampilkan konfirmasi', async () => {
    mocks.fetchAdminProducts.mockResolvedValue([product]);
    mocks.setVariantStock.mockResolvedValue({
      variant_id: 'v1',
      stock_on_hand: 8,
      stock_reserved: 2,
      stock_available: 6,
      delta: 3,
    });
    renderAdmin();

    fireEvent.click(await screen.findByRole('button', { name: 'Ubah stok' }));
    fireEvent.change(screen.getByLabelText('Stok fisik'), {
      target: { value: '8' },
    });
    fireEvent.change(screen.getByLabelText('Alasan perubahan'), {
      target: { value: 'Barang datang' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan stok' }));

    await waitFor(() => {
      expect(mocks.setVariantStock).toHaveBeenCalledWith({
        variantId: 'v1',
        stockOnHand: 8,
        reason: 'Barang datang',
      });
    });
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Stok SKU-1 diperbarui.',
    );
    expect(screen.getByText('8')).toBeInTheDocument();
    expect(screen.getByText('6')).toBeInTheDocument();
  });

  it('menjaga editor tetap terbuka saat stok di bawah stok ditahan', async () => {
    mocks.fetchAdminProducts.mockResolvedValue([product]);
    mocks.setVariantStock.mockRejectedValue(new Error('stock_below_reserved'));
    renderAdmin();

    fireEvent.click(await screen.findByRole('button', { name: 'Ubah stok' }));
    fireEvent.change(screen.getByLabelText('Stok fisik'), {
      target: { value: '1' },
    });
    fireEvent.change(screen.getByLabelText('Alasan perubahan'), {
      target: { value: 'Hitung ulang' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan stok' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Stok fisik tidak boleh lebih kecil dari stok yang ditahan.',
    );
    expect(screen.getByLabelText('Stok fisik')).toHaveValue(1);
    expect(screen.getByRole('button', { name: 'Simpan stok' })).toBeInTheDocument();
  });

  it('menolak alasan yang terlalu pendek sebelum memanggil server', async () => {
    mocks.fetchAdminProducts.mockResolvedValue([product]);
    renderAdmin();

    fireEvent.click(await screen.findByRole('button', { name: 'Ubah stok' }));
    fireEvent.change(screen.getByLabelText('Stok fisik'), {
      target: { value: '8' },
    });
    fireEvent.change(screen.getByLabelText('Alasan perubahan'), {
      target: { value: 'ab' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan stok' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Alasan wajib diisi minimal 3 karakter.',
    );
    expect(mocks.setVariantStock).not.toHaveBeenCalled();
  });

  it('menampilkan pesan fitur belum aktif saat RPC belum diterapkan', async () => {
    mocks.fetchAdminProducts.mockResolvedValue([product]);
    mocks.setVariantStock.mockRejectedValue(
      new Error('Could not find the function public.admin_set_variant_stock'),
    );
    renderAdmin();

    fireEvent.click(await screen.findByRole('button', { name: 'Ubah stok' }));
    fireEvent.change(screen.getByLabelText('Stok fisik'), {
      target: { value: '8' },
    });
    fireEvent.change(screen.getByLabelText('Alasan perubahan'), {
      target: { value: 'Barang datang' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan stok' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Fitur stok belum aktif di server. Hubungi pengelola teknis.',
    );
  });
});
