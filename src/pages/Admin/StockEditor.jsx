import React, { useEffect, useRef, useState } from 'react';
import Button from '../../components/ui/Button';

function stockErrorMessage(error) {
  const message = String(error?.message ?? '');
  if (message.includes('stock_below_reserved')) {
    return 'Stok fisik tidak boleh lebih kecil dari stok yang ditahan.';
  }
  if (message.includes('reason_required')) {
    return 'Alasan wajib diisi minimal 3 karakter.';
  }
  if (message.includes('not_authorized')) {
    return 'Sesi admin tidak valid. Silakan masuk ulang.';
  }
  if (message.includes('no_change')) {
    return 'Stok belum berubah.';
  }
  if (message.includes('variant_not_found')) {
    return 'Varian tidak ditemukan. Muat ulang daftar produk.';
  }
  if (
    message.includes('Could not find the function') ||
    message.includes('PGRST202')
  ) {
    return 'Fitur stok belum aktif di server. Hubungi pengelola teknis.';
  }
  return 'Gagal menyimpan stok. Coba lagi.';
}

const inputClass =
  'min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--color-line-strong)] bg-white px-3 py-2 text-base text-[var(--color-ink)] transition-colors duration-200 focus:border-[var(--color-brown)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brown)]/30';

const StockEditor = ({ variant, onSave, onCancel }) => {
  const inputRef = useRef(null);
  const [stock, setStock] = useState(String(variant.stock_on_hand));
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (stock.trim() === '') {
      setError('Stok fisik wajib diisi.');
      return;
    }

    const parsed = Number(stock);
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > 1000000) {
      setError('Stok fisik harus bilangan bulat 0 sampai 1.000.000.');
      return;
    }

    const trimmedReason = reason.trim();
    if (trimmedReason.length < 3) {
      setError('Alasan wajib diisi minimal 3 karakter.');
      return;
    }

    if (parsed === variant.stock_on_hand) {
      setError('Stok belum berubah.');
      return;
    }

    setSaving(true);
    try {
      await onSave({ stockOnHand: parsed, reason: trimmedReason });
    } catch (saveError) {
      setError(stockErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-3 rounded-[var(--radius-sm)] border border-[var(--color-line-strong)] bg-[var(--color-paper)] p-3 sm:p-4"
    >
      <div className="space-y-3">
        <div>
          <label
            htmlFor={`stock-${variant.id}`}
            className="mb-1 block text-sm font-medium"
          >
            Stok fisik
          </label>
          <input
            ref={inputRef}
            id={`stock-${variant.id}`}
            name={`stock-${variant.id}`}
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            value={stock}
            onChange={(event) => setStock(event.target.value)}
            aria-describedby={`stock-help-${variant.id}`}
            className={inputClass}
          />
          <p
            id={`stock-help-${variant.id}`}
            className="mt-1 text-xs leading-relaxed text-[var(--color-ink-soft)]"
          >
            Stok fisik adalah jumlah barang yang benar-benar ada. Stok ditahan
            adalah barang yang sudah dipesan dan belum dikirim.
          </p>
        </div>

        <div>
          <label
            htmlFor={`reason-${variant.id}`}
            className="mb-1 block text-sm font-medium"
          >
            Alasan perubahan
          </label>
          <input
            id={`reason-${variant.id}`}
            name={`reason-${variant.id}`}
            type="text"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={200}
            placeholder="Contoh: barang datang dari perajin"
            aria-describedby={`reason-help-${variant.id}`}
            className={inputClass}
          />
          <p
            id={`reason-help-${variant.id}`}
            className="mt-1 text-xs leading-relaxed text-[var(--color-ink-soft)]"
          >
            Alasan dicatat di riwayat stok. Minimal 3 karakter.
          </p>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm leading-relaxed text-[var(--color-danger)]">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Button
          type="submit"
          size="md"
          loading={saving}
          className="min-h-[44px] w-full sm:w-auto"
        >
          Simpan stok
        </Button>
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={onCancel}
          disabled={saving}
          className="min-h-[44px] w-full sm:w-auto"
        >
          Batal
        </Button>
      </div>
    </form>
  );
};

export default StockEditor;
