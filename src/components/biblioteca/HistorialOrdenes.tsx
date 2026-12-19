import { useState } from 'react';
import type { Juego, OrdenResponse } from '../../types';
import { playClick } from '../../utils/novaAudio';
import { formatearPrecio } from '../../utils/precio';

interface HistorialOrdenesProps {
  ordenes: OrdenResponse[];
  juegosCatalogo: Juego[];
  onCompletarOrden?: (idOrden: number) => Promise<void>;
  onCancelarOrden?: (idOrden: number) => Promise<void>;
}

// SOLO EFECTO UI -> Irrelevante
function getEstadoBadgeClass(estado: OrdenResponse['estado']): string {
  if (estado === 'Completado') {
    return 'bg-exito/15 text-exito border border-exito/40';
  }
  if (estado === 'Reembolsado') {
    return 'bg-red-500/15 text-red-400 border border-red-500/40';
  }
  return 'bg-amber-500/15 text-amber-400 border border-amber-500/40';
}
// FIN SOLO UI

export function HistorialOrdenes({
  ordenes,
  juegosCatalogo,
  onCompletarOrden,
  onCancelarOrden,
}: HistorialOrdenesProps) {
  const [procesandoId, setProcesandoId] = useState<number | null>(null);
  const [comprandoTodas, setComprandoTodas] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (ordenes.length === 0) {
    return (
      <p className="text-texto-secundario text-center p-10">
        No tienes órdenes registradas todavía.
      </p>
    );
  }

  const ordenesPendientes = ordenes.filter((o) => o.estado === 'Pendiente');

  const handleComprarOrden = async (idOrden: number) => {
    if (!onCompletarOrden || procesandoId !== null || comprandoTodas) return;
    playClick();
    setError(null);
    setProcesandoId(idOrden);
    try {
      await onCompletarOrden(idOrden);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudo completar la compra.'
      );
    } finally {
      setProcesandoId(null);
    }
  };

  const handleCancelarOrden = async (idOrden: number) => {
    if (!onCancelarOrden || procesandoId !== null || comprandoTodas) return;
    playClick();
    setError(null);
    setProcesandoId(idOrden);
    try {
      await onCancelarOrden(idOrden);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudo cancelar la orden.'
      );
    } finally {
      setProcesandoId(null);
    }
  };

  const handleComprarTodas = async () => {
    if (!onCompletarOrden || procesandoId !== null || comprandoTodas) return;
    playClick();
    setError(null);
    setComprandoTodas(true);
    try {
      for (const orden of ordenesPendientes) {
        await onCompletarOrden(orden.idOrden);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudieron completar todas las órdenes.'
      );
    } finally {
      setComprandoTodas(false);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <p className="m-0 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-400">
          {error}
        </p>
      )}

      {ordenesPendientes.length > 1 && onCompletarOrden && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0B1220]/90 border border-amber-500/30 rounded-xl px-5 py-3.5">
          <span className="text-xs text-texto-secundario">
            Tienes <strong className="text-amber-300">{ordenesPendientes.length}</strong> órdenes pendientes de compra.
          </span>
          <button
            type="button"
            disabled={comprandoTodas || procesandoId !== null}
            onClick={handleComprarTodas}
            className="nova-btn-primary nova-blade-chamfer text-white px-4 py-2 text-xs font-extrabold uppercase tracking-wider cursor-pointer disabled:opacity-60"
          >
            {comprandoTodas ? 'Comprando...' : 'Comprar todas las pendientes'}
          </button>
        </div>
      )}

      {ordenes.map((orden) => {
        const esPendiente = orden.estado === 'Pendiente';
        const ocupada = procesandoId === orden.idOrden || comprandoTodas;

        return (
          <div
            key={orden.idOrden}
            className="bg-[#0B1220]/90 border border-primario/20 rounded-xl p-5 shadow-[0_10px_25px_rgba(0,0,0,0.4)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-primario/15">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold text-primario">
                  Orden #{orden.idOrden}
                </span>
                <span className="text-xs text-texto-secundario">
                  {new Date(orden.fechaCreacion).toLocaleDateString()}
                </span>
                {orden.metodoPago && (
                  <span className="text-[11px] font-mono text-texto-secundario bg-[#070B14] border border-borde px-2 py-0.5 rounded">
                    {orden.metodoPago}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`text-[11px] font-bold uppercase px-2.5 py-0.5 rounded ${getEstadoBadgeClass(orden.estado)}`}
                >
                  {orden.estado}
                </span>
                <span className="text-base font-extrabold text-primario">
                  {formatearPrecio(orden.montoTotal)}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              {orden.detalles.map((det) => {
                const juegoInfo = juegosCatalogo.find((j) => j.id === det.idJuego);
                return (
                  <div
                    key={det.idDetalle}
                    className="flex items-center justify-between text-xs text-texto-secundario"
                  >
                    <span className="text-texto-principal font-semibold">
                      {juegoInfo?.titulo ?? `Juego #${det.idJuego}`}
                    </span>
                    <span className="font-mono">
                      {formatearPrecio(det.precioComprado)}
                    </span>
                  </div>
                );
              })}
            </div>

            {esPendiente && (onCompletarOrden || onCancelarOrden) && (
              <div className="mt-4 pt-3 border-t border-primario/10 flex flex-wrap items-center justify-end gap-2.5">
                {onCancelarOrden && (
                  <button
                    type="button"
                    disabled={ocupada}
                    onClick={() => handleCancelarOrden(orden.idOrden)}
                    className="nova-blade-chamfer bg-transparent text-[#EF4444] border border-[#EF4444]/50 hover:border-[#EF4444] px-3.5 py-1.5 text-xs font-bold cursor-pointer transition-colors disabled:opacity-60"
                  >
                    Cancelar
                  </button>
                )}
                {onCompletarOrden && (
                  <button
                    type="button"
                    disabled={ocupada}
                    onClick={() => handleComprarOrden(orden.idOrden)}
                    className="nova-btn-primary nova-blade-chamfer text-white px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider cursor-pointer disabled:opacity-60"
                  >
                    {ocupada ? 'Procesando...' : 'Comprar'}
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
