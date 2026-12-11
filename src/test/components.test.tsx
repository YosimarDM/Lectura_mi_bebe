import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { WordBuilderGame } from '../components/games/WordBuilderGame';
import { ParentPanel } from '../components/ParentPanel';
import { createInitialProgress, DEFAULT_SETTINGS } from '../services/storageService';

describe('Componentes interactivos de Aventura Lectora', () => {
  it('permite armar una palabra sílaba por sílaba en WordBuilderGame', () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();

    render(
      <WordBuilderGame
        rounds={[
          {
            word: 'SAPO',
            syllables: ['SA', 'PO'],
            distractors: ['MI'],
            emoji: '🐸',
            hintPhrase: 'Arma la palabra sapo.',
          },
        ]}
        settings={{ ...DEFAULT_SETTINGS, soundEnabled: false }}
        accentColor="#4A5AE8"
        onComplete={onComplete}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'SA' }));
    fireEvent.click(screen.getByRole('button', { name: 'PO' }));

    vi.advanceTimersByTime(1500);
    expect(onComplete).toHaveBeenCalledWith(3);
    vi.useRealTimers();
  });

  it('protege el Panel de Padres con suma, permite Modo Libre y agregar palabra familiar', () => {
    const onUpdateSettings = vi.fn();
    const onAddFamilyWord = vi.fn();
    const onRemoveFamilyWord = vi.fn();
    const onStartReviewMission = vi.fn();
    const onResetProgress = vi.fn();
    const onClose = vi.fn();

    render(
      <ParentPanel
        progress={createInitialProgress()}
        onUpdateSettings={onUpdateSettings}
        onAddFamilyWord={onAddFamilyWord}
        onRemoveFamilyWord={onRemoveFamilyWord}
        onStartReviewMission={onStartReviewMission}
        onResetProgress={onResetProgress}
        onClose={onClose}
      />
    );

    const input = screen.getByLabelText('Respuesta de la suma');
    fireEvent.change(input, { target: { value: '5' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar al Panel' }));
    expect(screen.getByText(/Respuesta incorrecta/i)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: '7' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar al Panel' }));
    expect(screen.getByText('Resumen de Avance')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText(/Modo Libre/i));
    expect(onUpdateSettings).toHaveBeenCalledWith({ freeMode: true });

    fireEvent.change(screen.getByPlaceholderText(/Palabra \(ej\. TOBY\)/i), { target: { value: 'LUNA' } });
    fireEvent.click(screen.getByRole('button', { name: /Agregar palabra familiar/i }));
    expect(onAddFamilyWord).toHaveBeenCalledWith('LUNA', ['LU', 'NA'], '❤️');
  });
});
