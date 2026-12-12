import { useEffect, useState } from 'react';
import { FALLBACK_JUEGOS } from '../data/fallbackJuegos';
import { generosService } from '../services/generosService';
import { juegosService } from '../services/juegosService';
import type { Genero, Juego } from '../types';
import { gestorCache } from '../utils/gestorCache';

interface CatalogoCachePayload {
  juegos: Juego[];
  generos: Genero[];
}

const CATALOGO_CACHE_KEY = 'catalogo-juegos';
const CATALOGO_TTL_SECONDS = 120;

export function useCatalogoJuegos() {
  const cachedInicial =
    gestorCache.recuperar<CatalogoCachePayload>(CATALOGO_CACHE_KEY);

  const [juegos, setJuegos] = useState<Juego[]>(
    () => cachedInicial?.juegos ?? FALLBACK_JUEGOS
  );
  const [cargandoJuegos, setCargandoJuegos] = useState(
    () => cachedInicial === null
  );
  const [generos, setGeneros] = useState<Genero[]>(
    () => cachedInicial?.generos ?? []
  );
  const [avisoJuegos, setAvisoJuegos] = useState<string | null>(null);

  useEffect(() => {
    if (gestorCache.recuperar<CatalogoCachePayload>(CATALOGO_CACHE_KEY)) {
      return;
    }

    let cancelled = false;

    Promise.all([
      juegosService.obtenerJuegos(),
      generosService.obtenerGeneros().catch(() => [] as Genero[]),
    ])
      .then(async ([data, listaGeneros]) => {
        if (cancelled) return;
        setGeneros(listaGeneros);

        if (data.length > 0) {
          gestorCache.guardar(
            CATALOGO_CACHE_KEY,
            { juegos: data, generos: listaGeneros },
            CATALOGO_TTL_SECONDS
          );
          setJuegos(data);
          setAvisoJuegos(null);
        } else {
          setJuegos(FALLBACK_JUEGOS);
          setAvisoJuegos(
            'Backend conectado, pero la tabla juegos está vacía en MySQL. Mostrando catálogo de ejemplo.'
          );
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const message =
            err instanceof Error ? err.message : 'No se pudo conectar con la API.';
          setJuegos(FALLBACK_JUEGOS);
          setAvisoJuegos(
            `No se pudo cargar desde el backend (${message}). Mostrando catálogo de ejemplo.`
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setCargandoJuegos(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    juegos,
    setJuegos,
    cargandoJuegos,
    generos,
    avisoJuegos,
  };
}
