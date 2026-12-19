import { useEffect, useState } from 'react';
import type { JuegoBiblioteca } from '../components/biblioteca/BibliotecaJuegos';
import { bibliotecaService } from '../services/bibliotecaService';
import { ordenesService } from '../services/ordenesService';
import type { BibliotecaItem, Juego, OrdenResponse } from '../types';
import { gestorCache } from '../utils/gestorCache';
import { useLocalStorage } from './useLocalStorage';

interface UseBibliotecaUsuarioParams {
  idUsuario?: number;
  juegos: Juego[];
  onJuegoComprado: (juego: Juego) => void;
}

interface BibliotecaCachePayload {
  items: BibliotecaItem[];
  ordenes: OrdenResponse[];
}

const INSTALLED_STORAGE_KEY = 'nova_juegos_instalados';
const BIBLIOTECA_TTL_SECONDS = 60;

function getBibliotecaCacheKey(idUsuario: number): string {
  return `biblioteca-usuario-${idUsuario}`;
}

export function useBibliotecaUsuario({
  idUsuario,
  juegos,
  onJuegoComprado,
}: UseBibliotecaUsuarioParams) {
  const [bibliotecaState, setBibliotecaState] = useState<{
    idUsuario: number | null;
    items: BibliotecaItem[];
    ordenes: OrdenResponse[];
  }>(() => {
    if (idUsuario === undefined) {
      return { idUsuario: null, items: [], ordenes: [] };
    }
    const cached = gestorCache.recuperar<BibliotecaCachePayload>(
      getBibliotecaCacheKey(idUsuario)
    );
    return cached
      ? { idUsuario, items: cached.items, ordenes: cached.ordenes }
      : { idUsuario: null, items: [], ordenes: [] };
  });

  const [juegosInstalados, setJuegosInstalados] = useLocalStorage<
    Record<number, boolean>
  >(INSTALLED_STORAGE_KEY, {});

  useEffect(() => {
    if (idUsuario === undefined) return;

    const cacheKey = getBibliotecaCacheKey(idUsuario);
    if (gestorCache.recuperar<BibliotecaCachePayload>(cacheKey)) {
      return;
    }

    let cancelled = false;
    Promise.all([
      bibliotecaService.obtenerPorUsuario(idUsuario),
      ordenesService.obtenerPorUsuario(idUsuario).catch(() => []),
    ])
      .then(([items, ordenes]) => {
        if (!cancelled) {
          gestorCache.guardar(cacheKey, { items, ordenes }, BIBLIOTECA_TTL_SECONDS);
          setBibliotecaState({ idUsuario, items, ordenes });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setBibliotecaState({ idUsuario, items: [], ordenes: [] });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [idUsuario]);

  const itemsActivos =
    idUsuario !== undefined && bibliotecaState.idUsuario === idUsuario
      ? bibliotecaState.items
      : [];
  const ordenesUsuario =
    idUsuario !== undefined && bibliotecaState.idUsuario === idUsuario
      ? bibliotecaState.ordenes
      : [];

  const biblioteca: JuegoBiblioteca[] =
    idUsuario !== undefined
      ? itemsActivos.map((item) => {
          const juego = juegos.find((j) => j.id === item.idJuego);
          return {
            id: item.idJuego,
            titulo: juego?.titulo ?? `Juego #${item.idJuego}`,
            imagenUrl: juego?.imagenUrl,
            horasJugadas: item.horasJugadas,
            fechaAdquisicion: item.fechaAdquisicion,
            instalado: Boolean(juegosInstalados[item.idJuego]),
          };
        })
      : [];

  const toggleInstalacion = (idJuego: number) => {
    setJuegosInstalados((prev) => ({
      ...prev,
      [idJuego]: !prev[idJuego],
    }));
  };

  const registrarHoras = async (idJuego: number, nuevasHoras: number) => {
    if (idUsuario === undefined) return;
    await bibliotecaService.actualizarHoras(idUsuario, idJuego, nuevasHoras);
    setBibliotecaState((prev) => {
      const nextItems = prev.items.map((item) =>
        item.idJuego === idJuego ? { ...item, horasJugadas: nuevasHoras } : item
      );
      gestorCache.guardar(
        getBibliotecaCacheKey(idUsuario),
        { items: nextItems, ordenes: prev.ordenes },
        BIBLIOTECA_TTL_SECONDS
      );
      return {
        ...prev,
        items: nextItems,
      };
    });
  };

  const juegosEnOrdenPendiente = ordenesUsuario
    .filter((o) => o.estado === 'Pendiente')
    .flatMap((o) => o.detalles.map((d) => d.idJuego));

  const agregarAOrden = async (juegoAgregado: Juego) => {
    if (idUsuario === undefined) return;

    await ordenesService.crearOrden({
      idUsuario,
      metodoPago: 'Tarjeta',
      detalles: [
        {
          idJuego: juegoAgregado.id,
          precioComprado: juegoAgregado.precio,
        },
      ],
    });

    const cacheKey = getBibliotecaCacheKey(idUsuario);
    gestorCache.invalidar(cacheKey);

    const ordenesActualizadas = await ordenesService
      .obtenerPorUsuario(idUsuario)
      .catch(() => ordenesUsuario);

    setBibliotecaState((prev) => {
      const items = prev.idUsuario === idUsuario ? prev.items : [];
      gestorCache.guardar(
        cacheKey,
        { items, ordenes: ordenesActualizadas },
        BIBLIOTECA_TTL_SECONDS
      );
      return {
        idUsuario,
        items,
        ordenes: ordenesActualizadas,
      };
    });
  };

  const completarOrden = async (idOrden: number) => {
    if (idUsuario === undefined) return;

    const ordenCompletada = await ordenesService.completarOrden(idOrden);

    const cacheKey = getBibliotecaCacheKey(idUsuario);
    gestorCache.invalidar(cacheKey);

    const [itemsActualizados, ordenesActualizadas] = await Promise.all([
      bibliotecaService.obtenerPorUsuario(idUsuario),
      ordenesService.obtenerPorUsuario(idUsuario).catch(() => ordenesUsuario),
    ]);
    gestorCache.guardar(
      cacheKey,
      { items: itemsActualizados, ordenes: ordenesActualizadas },
      BIBLIOTECA_TTL_SECONDS
    );
    setBibliotecaState({
      idUsuario,
      items: itemsActualizados,
      ordenes: ordenesActualizadas,
    });

    const primerDetalle = ordenCompletada.detalles[0];
    if (primerDetalle) {
      const juegoComprado = juegos.find((j) => j.id === primerDetalle.idJuego);
      if (juegoComprado) {
        onJuegoComprado(juegoComprado);
      }
    }
  };

  const cancelarOrden = async (idOrden: number) => {
    if (idUsuario === undefined) return;

    await ordenesService.cancelarOrden(idOrden);

    const cacheKey = getBibliotecaCacheKey(idUsuario);
    gestorCache.invalidar(cacheKey);

    setBibliotecaState((prev) => {
      const items = prev.idUsuario === idUsuario ? prev.items : [];
      const nextOrdenes = prev.ordenes.filter((o) => o.idOrden !== idOrden);
      gestorCache.guardar(
        cacheKey,
        { items, ordenes: nextOrdenes },
        BIBLIOTECA_TTL_SECONDS
      );
      return {
        idUsuario,
        items,
        ordenes: nextOrdenes,
      };
    });
  };

  return {
    biblioteca,
    ordenesUsuario,
    juegosEnOrdenPendiente,
    toggleInstalacion,
    registrarHoras,
    agregarAOrden,
    completarOrden,
    cancelarOrden,
  };
}
