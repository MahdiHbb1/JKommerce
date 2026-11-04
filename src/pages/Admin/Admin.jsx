import React, { useState } from 'react';
import PageMeta from '../../components/Seo/PageMeta';
import Button from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import AdminLogin from './AdminLogin';
import AdminProducts from './AdminProducts';

const Admin = () => {
  const { user, loading, isSupabaseConfigured, signOut } = useAuth();
  const [signOutError, setSignOutError] = useState('');
  const isAdmin = user?.app_metadata?.role === 'admin';

  const handleSignOut = async () => {
    setSignOutError('');
    try {
      await signOut();
    } catch {
      setSignOutError('Gagal keluar. Coba lagi.');
    }
  };

  const renderMain = () => {
    if (!isSupabaseConfigured) {
      return (
        <section>
          <h2 className="font-display text-2xl">Panel admin belum aktif</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-soft)]">
            Supabase belum dikonfigurasi. Panel admin belum bisa dipakai.
          </p>
        </section>
      );
    }

    if (loading) {
      return (
        <p role="status" className="text-sm text-[var(--color-ink-soft)]">
          Memuat sesi...
        </p>
      );
    }

    if (!user) {
      return <AdminLogin />;
    }

    if (!isAdmin) {
      return (
        <section className="rounded-[var(--radius-md)] border border-[var(--color-line)] bg-[var(--color-paper-raised)] p-5">
          <h2 className="font-display text-2xl">Akses ditolak</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-soft)]">
            Akun ini tidak punya akses admin. Masuk dengan akun pemilik toko.
          </p>
          <p className="mt-3 text-sm font-medium">{user.email}</p>
        </section>
      );
    }

    return <AdminProducts />;
  };

  return (
    <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)]">
      <PageMeta title="Panel Admin" noIndex />
      <header className="border-b border-[var(--color-line)] bg-[var(--color-paper-raised)]">
        <div className="mx-auto flex min-h-[64px] max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--color-ink-soft)]">
              Janoer Koening
            </p>
            <h1 className="font-display text-xl leading-tight">Panel Admin</h1>
          </div>

          {user && (
            <div className="flex items-center gap-3">
              <span className="hidden max-w-[220px] truncate text-sm text-[var(--color-ink-soft)] sm:inline">
                {user.email}
              </span>
              <Button
                variant="outline"
                size="md"
                className="min-h-[44px]"
                onClick={handleSignOut}
              >
                Keluar
              </Button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-6 pb-16 sm:px-6">
        {signOutError && (
          <p role="alert" className="mb-4 text-sm text-[var(--color-danger)]">
            {signOutError}
          </p>
        )}
        {renderMain()}
      </main>
    </div>
  );
};

export default Admin;
