import { useEffect, useState } from 'react';
import { resenasService } from '../../../services/resenasService';
import type { Resena } from '../../../types';
import { gestorCache } from '../../../utils/gestorCache';

interface UseResenasJuegoResult {
  resenas: Resena[];
  cargando: boolean;
  totalResenas: number;
  porcentajePositivo: number | null;
  agregarResena: (nueva: Resena) => void;
}

const RESENAS_TTL_SECONDS = 60;

function getResenasCacheKey(idJuego: number): string {
  return `resenas-juego-${idJuego}`;
}

export function useResenasJuego(idJuego: number): UseResenasJuegoResult {
  const [state, setState] = useState<{
    loadedId: number | null;
    resenas: Resena[];
  }>(() => {
    const cached = gestorCache.recuperar<Resena[]>(getResenasCacheKey(idJuego));
    return cached
      ? { loadedId: idJuego, resenas: cached }
      : { loadedId: null, resenas: [] };
  });

  useEffect(() => {
    const cacheKey = getResenasCacheKey(idJuego);
    if (gestorCache.recuperar<Resena[]>(cacheKey)) {
      return;
    }

    let cancelled = false;

    resenasService
      .obtenerPorJuego(idJuego)
      .then((data) => {
        if (!cancelled) {
          gestorCache.guardar(cacheKey, data, RESENAS_TTL_SECONDS);
          setState({ loadedId: idJuego, resenas: data });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setState({ loadedId: idJuego, resenas: [] });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [idJuego]);

  const cargando = state.loadedId !== idJuego;
  const resenas = cargando ? [] : state.resenas;
  const totalResenas = resenas.length;
  const positivas = resenas.filter((r) => r.recomendado).length;
  const porcentajePositivo =
    totalResenas > 0 ? Math.round((positivas / totalResenas) * 100) : null;

  const agregarResena = (nueva: Resena) => {
    setState((prev) => {
      const actuales = prev.loadedId === idJuego ? prev.resenas : [];
      const sinDuplicado = actuales.filter((r) => r.idUsuario !== nueva.idUsuario);
      const next = [nueva, ...sinDuplicado];
      gestorCache.guardar(getResenasCacheKey(idJuego), next, RESENAS_TTL_SECONDS);
      return { loadedId: idJuego, resenas: next };
    });
  };

  return {
    resenas,
    cargando,
    totalResenas,
    porcentajePositivo,
    agregarResena,
  };
}
