import { useState } from 'react';
import { juegosService } from '../../services/juegosService';
import type { RawgDetail, RawgSearchResult } from '../../types';

interface BuscadorRawgAdminProps {
  onImportarJuego: (detalle: RawgDetail) => void;
}

export function BuscadorRawgAdmin({ onImportarJuego }: BuscadorRawgAdminProps) {
  const [query, setQuery] = useState('');
  const [resultados, setResultados] = useState<RawgSearchResult[]>([]);
  const [buscando, setBuscando] = useState(false);
  const [importandoId, setImportandoId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const manejarBusqueda = async () => {
    const trimmed = query.trim();
    if (!trimmed || buscando) return;

    setError(null);
    setBuscando(true);
    try {
      const data = await juegosService.buscarExternos(trimmed);
      setResultados(data);
      if (data.length === 0) {
        setError('No se encontraron juegos en RAWG con ese nombre.');
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudo consultar RAWG.'
      );
      setResultados([]);
    } finally {
      setBuscando(false);
    }
  };

  const manejarSeleccion = async (item: RawgSearchResult) => {
    setError(null);
    setImportandoId(item.rawgId);
    try {
      const detalle = await juegosService.obtenerDetalleExterno(item.rawgId);
      onImportarJuego(detalle);
      setResultados([]);
      setQuery('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo obtener el detalle del juego.'
      );
    } finally {
      setImportandoId(null);
    }
  };

  return (
    <div className="mb-6 rounded-xl border border-primario/25 bg-[#070B14]/70 p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-primario">
          Autocompletar desde RAWG
        </span>
        <span className="text-[11px] text-texto-secundario">
          Busca un título para rellenar portada, descripción y fecha
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              void manejarBusqueda();
            }
          }}
          placeholder="Ej. Hollow Knight, Elden Ring, Hades..."
          className="flex-1 p-2.5 bg-bg-principal border border-borde rounded-lg text-white text-sm outline-none focus:border-primario"
        />
        <button
          type="button"
          onClick={() => void manejarBusqueda()}
          disabled={buscando || !query.trim()}
          className="nova-btn-outline nova-blade-chamfer text-primario px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
        >
          {buscando ? 'Buscando...' : 'Buscar en RAWG'}
        </button>
      </div>

      {error && (
        <p className="mt-2.5 mb-0 text-xs text-red-400">{error}</p>
      )}

      {resultados.length > 0 && (
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {resultados.map((item) => (
            <button
              key={item.rawgId}
              type="button"
              disabled={importandoId !== null}
              onClick={() => void manejarSeleccion(item)}
              className="flex items-center gap-3 rounded-lg border border-borde bg-bg-principal/90 p-2 text-left hover:border-primario/60 cursor-pointer transition-colors disabled:opacity-60"
            >
              {item.imagenUrl ? (
                <img
                  src={item.imagenUrl}
                  alt={item.titulo}
                  className="w-16 h-12 rounded object-cover shrink-0"
                />
              ) : (
                <div className="w-16 h-12 rounded bg-bg-superficie shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-texto-principal truncate">
                  {importandoId === item.rawgId ? 'Importando...' : item.titulo}
                </div>
                <div className="text-[11px] text-texto-secundario truncate">
                  {item.fechaLanzamiento ?? 'Sin fecha'}
                  {item.generos.length > 0 ? ` • ${item.generos.slice(0, 2).join(', ')}` : ''}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
