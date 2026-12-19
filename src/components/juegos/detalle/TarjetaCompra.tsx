import { Link } from 'react-router-dom';
import type { Juego } from '../../../types';
import { BotonCompra } from './BotonCompra';
import { formatearPrecio } from '../../../utils/precio';
import type { EstadoCompra } from './useCompraJuego';

interface TarjetaCompraProps {
  juego: Juego;
  yaEnBiblioteca: boolean;
  enOrdenPendiente: boolean;
  estaLogueado: boolean;
  compra: EstadoCompra;
}

export function TarjetaCompra({
  juego,
  yaEnBiblioteca,
  enOrdenPendiente,
  estaLogueado,
  compra,
}: TarjetaCompraProps) {
  const tieneDescuento =
    (juego.descuentoPorcentaje ?? 0) > 0 && juego.precioBase !== undefined;

  return (
    <div className="nova-blade-chamfer bg-[#0B1220]/90 backdrop-blur-sm p-6 sm:p-8 border border-primario/25 flex flex-col justify-between shadow-[0_12px_30px_rgba(0,0,0,0.5)]">
      <div>
        <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-primario">
          Edición Digital • Entrega inmediata
        </span>
        <div className="flex justify-between items-baseline mt-3 mb-5 pb-4 border-b border-primario/15">
          <span className="text-[13px] text-texto-secundario uppercase">
            Precio final
          </span>
          <div className="flex items-baseline gap-2.5">
            {tieneDescuento && (
              <>
                <span className="bg-exito text-bg-principal px-2 py-0.5 rounded text-xs font-black">
                  -{juego.descuentoPorcentaje}%
                </span>
                <span className="text-sm text-texto-secundario line-through">
                  ${juego.precioBase!.toFixed(2)}
                </span>
              </>
            )}
            <span className="text-3xl font-extrabold text-primario">
              {formatearPrecio(juego.precio)}
            </span>
          </div>
        </div>
      </div>

      <div>
        <BotonCompra
          comprando={compra.comprando}
          yaEnBiblioteca={yaEnBiblioteca}
          enOrdenPendiente={enOrdenPendiente}
          estaLogueado={estaLogueado}
          onClick={compra.manejarCompra}
          variant="full"
        />

        {compra.error && (
          <p className="mt-3 mb-0 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-400">
            {compra.error}
          </p>
        )}
        {(compra.mensaje || (enOrdenPendiente && !yaEnBiblioteca)) && (
          <div className="mt-3 rounded-lg border border-primario/40 bg-primario/10 px-3 py-2 text-xs text-texto-principal flex flex-col gap-1.5">
            <span>
              {compra.mensaje ??
                'Este juego ya está en tu historial de órdenes como pendiente.'}
            </span>
            <Link
              to="/biblioteca?tab=ordenes"
              className="text-primario font-bold no-underline hover:underline"
            >
              Ir a Historial de Órdenes para comprar →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
