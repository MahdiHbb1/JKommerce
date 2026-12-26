import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { LanguageProvider } from '../../../context/LanguageContext';
import Account from '../Account';

const mocks = vi.hoisted(() => ({
  signIn: vi.fn(),
  signUp: vi.fn(),
  signOut: vi.fn(),
  resendVerification: vi.fn(),
  resetPassword: vi.fn(),
}));

vi.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    isSupabaseConfigured: true,
    ...mocks,
  }),
}));

const renderAccount = (path = '/account') =>
  render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[path]}>
        <LanguageProvider>
          <Account />
        </LanguageProvider>
      </MemoryRouter>
    </HelmetProvider>,
  );

beforeEach(() => {
  localStorage.setItem('janoerkoening_language', 'id');
  vi.clearAllMocks();
});

describe('Account verified auth & password recovery', () => {
  it('menampilkan banner email terverifikasi bila ?verified=1', () => {
    renderAccount('/account?verified=1');
    expect(screen.getByText(/Email Anda telah terverifikasi/i)).toBeInTheDocument();
  });

  it('menolak kata sandi lemah saat daftar dan menampilkan layar verifikasi saat sukses', async () => {
    mocks.signUp.mockResolvedValue({ user: { id: 'u-1' }, session: null });
    renderAccount();

    fireEvent.click(screen.getByRole('button', { name: 'Daftar' }));
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'siti@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Kata Sandi'), {
      target: { value: 'lemah' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Buat Akun' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/8 karakter/i);
    expect(mocks.signUp).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('Kata Sandi'), {
      target: { value: 'Kuat1234' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Buat Akun' }));

    await waitFor(() =>
      expect(mocks.signUp).toHaveBeenCalledWith('siti@example.com', 'Kuat1234', {
        captchaToken: '',
      }),
    );
    expect(await screen.findByText(/Verifikasi Email Anda/i)).toBeInTheDocument();
  });

  it('mendukung alur lupa kata sandi', async () => {
    mocks.resetPassword.mockResolvedValue();
    renderAccount();

    fireEvent.click(screen.getByRole('button', { name: /Lupa kata sandi/i }));
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'siti@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Kirim Tautan Reset/i }));

    await waitFor(() =>
      expect(mocks.resetPassword).toHaveBeenCalledWith('siti@example.com', {
        captchaToken: '',
      }),
    );
    expect(await screen.findByText(/Periksa Email Anda/i)).toBeInTheDocument();
  });
});
