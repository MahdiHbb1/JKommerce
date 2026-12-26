import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import SizeGuideModal from '../SizeGuideModal';

describe('SizeGuideModal', () => {
  it('converts measurements between cm and inches and closes cleanly', () => {
    const onClose = vi.fn();
    render(<SizeGuideModal open onClose={onClose} />);

    expect(screen.getByText('106 cm')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'inci' }));
    expect(screen.getByText('41.7"')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Tutup panduan ukuran' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
