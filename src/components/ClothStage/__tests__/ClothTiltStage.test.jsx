import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { LanguageProvider } from '../../../context/LanguageContext';
import ClothTiltStage from '../ClothTiltStage';

beforeEach(() => {
  localStorage.setItem('janoerkoening_language', 'id');
});

describe('ClothTiltStage', () => {
  it('toggles between 3D tilt mode and optical Weave loupe mode, calls onModeChange and onZoom', () => {
    const onZoom = vi.fn();
    const onModeChange = vi.fn();

    const { container } = render(
      <LanguageProvider>
        <ClothTiltStage
          src="/parang.jpg"
          alt="Batik Parang"
          colorLabel="Obsidian Soga"
          imageFilter="brightness(0.92)"
          onModeChange={onModeChange}
          onZoom={onZoom}
        />
      </LanguageProvider>,
    );

    const btn3d = screen.getByRole('button', { name: '3D' });
    const btnWeave = screen.getByRole('button', { name: 'Serat' });
    expect(btn3d).toHaveAttribute('aria-pressed', 'true');
    expect(btnWeave).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('Obsidian Soga')).toBeInTheDocument();

    fireEvent.click(btnWeave);
    expect(btnWeave).toHaveAttribute('aria-pressed', 'true');
    expect(btn3d).toHaveAttribute('aria-pressed', 'false');
    expect(onModeChange).toHaveBeenCalledWith('loupe');

    // Synchronized optical loupe img exists with exact same src
    const loupeImg = container.querySelector('.cloth-stage__loupe-img');
    expect(loupeImg).not.toBeNull();
    expect(loupeImg.getAttribute('src')).toBe('/parang.jpg');

    fireEvent.click(screen.getByRole('button', { name: 'Perbesar foto' }));
    expect(onZoom).toHaveBeenCalledTimes(1);
  });
});
