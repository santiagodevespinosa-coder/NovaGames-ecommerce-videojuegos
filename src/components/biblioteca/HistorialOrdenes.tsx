import type { Juego, OrdenResponse } from '../../types';
import { formatearPrecio } from '../../utils/precio';

interface HistorialOrdenesProps {
  ordenes: OrdenResponse[];
  juegosCatalogo: Juego[];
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
}: HistorialOrdenesProps) {
  if (ordenes.length === 0) {
    return (
      <p className="text-texto-secundario text-center p-10">
        No tienes órdenes registradas todavía.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {ordenes.map((orden) => (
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
        </div>
      ))}
    </div>
  );
}
