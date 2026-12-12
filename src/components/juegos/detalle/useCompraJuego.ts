import { useState, useTransition } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import type { Juego } from '../../../types';

interface UseCompraJuegoParams {
  juego: Juego;
  yaEnBiblioteca: boolean;
  onComprarJuego: (juegoComprado: Juego) => Promise<void>;
}

export interface EstadoCompra {
  comprando: boolean;
  error: string | null;
  mensaje: string | null;
  manejarCompra: () => void;
}

export function useCompraJuego({
  juego,
  yaEnBiblioteca,
  onComprarJuego,
}: UseCompraJuegoParams): EstadoCompra {
  const { usuarioLogueado, abrirModalAuth } = useAuth();
  const [comprando, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    error: string | null;
    mensaje: string | null;
  }>({ error: null, mensaje: null });

  const manejarCompra = () => {
    setFeedback({ error: null, mensaje: null });

    if (!usuarioLogueado) {
      abrirModalAuth('login');
      return;
    }

    if (yaEnBiblioteca || comprando) {
      return;
    }

    startTransition(async () => {
      try {
        await onComprarJuego(juego);
        setFeedback({
          error: null,
          mensaje: `¡Compra exitosa! ${juego.titulo} se ha añadido a tu Biblioteca.`,
        });
      } catch (err) {
        setFeedback({
          error:
            err instanceof Error
              ? err.message
              : 'No se pudo completar la compra.',
          mensaje: null,
        });
      }
    });
  };

  return {
    comprando,
    error: feedback.error,
    mensaje: feedback.mensaje,
    manejarCompra,
  };
}
