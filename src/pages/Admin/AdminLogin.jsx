import React, { useState } from 'react';
import Button from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';

function loginError(message = '') {
  if (/invalid login credentials/i.test(message)) {
    return 'Email atau kata sandi salah.';
  }
  if (/email not confirmed/i.test(message)) {
    return 'Email belum dikonfirmasi.';
  }
  return 'Gagal masuk. Coba lagi.';
}

const inputClass =
  'min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--color-line-strong)] bg-white px-3 py-2 text-base text-[var(--color-ink)] transition-colors duration-200 focus:border-[var(--color-brown)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brown)]/30';

const AdminLogin = () => {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signIn(email.trim(), password);
    } catch (loginFailure) {
      setError(loginError(loginFailure?.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-md rounded-[var(--radius-md)] border border-[var(--color-line)] bg-[var(--color-paper-raised)] p-5 sm:p-6">
      <p className="text-sm text-[var(--color-ink-soft)]">
        Halaman ini hanya untuk pemilik toko.
      </p>
      <h2 className="mt-1 font-display text-2xl">Masuk Panel Admin</h2>

      <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="admin-email" className="mb-1 block text-sm font-medium">
            Email
          </label>
          <input
            id="admin-email"
            name="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="admin-password" className="mb-1 block text-sm font-medium">
            Kata sandi
          </label>
          <input
            id="admin-password"
            name="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
            className={inputClass}
          />
        </div>

        {error && (
          <p role="alert" className="text-sm leading-relaxed text-[var(--color-danger)]">
            {error}
          </p>
        )}

        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={loading}
          className="min-h-[44px]"
        >
          {loading ? 'Memeriksa...' : 'Masuk'}
        </Button>
      </form>

      <a
        href="/"
        className="mt-5 inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--color-brown)] underline decoration-[var(--color-line-strong)] underline-offset-4 hover:text-[var(--color-brown-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brown)]/40"
      >
        Kembali ke toko
      </a>
    </section>
  );
};

export default AdminLogin;
