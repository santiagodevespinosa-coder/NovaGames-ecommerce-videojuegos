import { useState, useTransition } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import type { Juego } from '../../../types';

interface UseCompraJuegoParams {
  juego: Juego;
  yaEnBiblioteca: boolean;
  enOrdenPendiente: boolean;
  onAgregarAOrden: (juego: Juego) => Promise<void>;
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
  enOrdenPendiente,
  onAgregarAOrden,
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

    if (yaEnBiblioteca || enOrdenPendiente || comprando) {
      return;
    }

    startTransition(async () => {
      try {
        await onAgregarAOrden(juego);
        setFeedback({
          error: null,
          mensaje: `${juego.titulo} se agregó a tu orden en estado Pendiente.`,
        });
      } catch (err) {
        setFeedback({
          error:
            err instanceof Error
              ? err.message
              : 'No se pudo agregar el juego a la orden.',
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
