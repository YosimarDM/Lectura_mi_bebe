import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import App from '../App';

describe('Flujo completo de Aventura Lectora de Gabo', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('permite recorrer inicio, mascota, talleres rápidos, activar Modo Libre y abrir Mundo 5', () => {
    vi.useFakeTimers();
    render(<App />);

    // Pantalla de inicio muestra los 5 mundos y talleres rápidos
    expect(screen.getByText('Aventura Lectora')).toBeInTheDocument();
    expect(screen.getByText('Selva de las Vocales')).toBeInTheDocument();
    expect(screen.getByText('Isla de Rimas y Letras')).toBeInTheDocument();
    expect(screen.getByText('Trazar mi Nombre')).toBeInTheDocument();
    expect(screen.getByText('Palabras de mi Familia')).toBeInTheDocument();

    // Personalizar Mascota
    fireEvent.click(screen.getByRole('button', { name: /Personalizar mi mascota/i }));
    expect(screen.getByText(/Mascota de Gabo/i)).toBeInTheDocument();
    fireEvent.click(screen.getByText('Gafas Cool'));
    fireEvent.click(screen.getByRole('button', { name: /Inicio/i }));

    // Entrar a Selva -> Nivel 1 (Conoce las Vocales)
    fireEvent.click(screen.getByText('Selva de las Vocales'));
    fireEvent.click(screen.getByText('Conoce las Vocales'));

    // Completar las 5 rondas (A, E, I, O, U)
    for (const vowel of ['A', 'E', 'I', 'O', 'U']) {
      fireEvent.click(screen.getByRole('button', { name: vowel }));
      act(() => {
        vi.advanceTimersByTime(1100);
      });
    }

    expect(screen.getByText(/¡Bravo, Gabo!/i)).toBeInTheDocument();
    expect(screen.getByText('Abeja Zumba')).toBeInTheDocument();

    // Volver al inicio y activar Modo Libre
    fireEvent.click(screen.getByRole('button', { name: /Ver niveles/i }));
    fireEvent.click(screen.getByRole('button', { name: /Mundos/i }));
    fireEvent.click(screen.getByRole('button', { name: /Panel de padres/i }));

    fireEvent.change(screen.getByLabelText('Respuesta de la suma'), { target: { value: '7' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar al Panel' }));
    fireEvent.click(screen.getByLabelText(/Modo Libre/i));
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));

    // Verificar Mundo 5: Isla de Rimas y Letras -> Tambores de Sílabas
    fireEvent.click(screen.getByText('Isla de Rimas y Letras'));
    fireEvent.click(screen.getByText('Tambores de Sílabas'));
    expect(screen.getByText(/¿Cuántas sílabas tiene\?/i)).toBeInTheDocument();

    vi.useRealTimers();
  });
});
