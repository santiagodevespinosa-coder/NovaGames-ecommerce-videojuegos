import type { Juego } from '../../../types';
import { BotonCompra } from './BotonCompra';
import { formatearPrecio } from '../../../utils/precio';
import type { EstadoCompra } from './useCompraJuego';

interface BarraCompraStickyProps {
  juego: Juego;
  yaEnBiblioteca: boolean;
  enOrdenPendiente: boolean;
  estaLogueado: boolean;
  compra: EstadoCompra;
}

export function BarraCompraSticky({
  juego,
  yaEnBiblioteca,
  enOrdenPendiente,
  estaLogueado,
  compra,
}: BarraCompraStickyProps) {
  return (
    <div className="sticky bottom-4 z-20 nova-blade-chamfer bg-[#070B14]/90 backdrop-blur-xl border border-primario/35 px-5 py-3.5 shadow-[0_15px_40px_rgba(0,0,0,0.8)] flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
        <div className="text-sm font-extrabold text-texto-principal truncate">
          {juego.titulo}
        </div>
        <div className="font-mono text-[11px] text-texto-secundario">
          Edición Digital • Entrega inmediata
        </div>
      </div>
      <div className="flex items-center gap-4 shrink-0">
        <span className="text-xl font-extrabold text-primario">
          {formatearPrecio(juego.precio)}
        </span>
        <BotonCompra
          comprando={compra.comprando}
          yaEnBiblioteca={yaEnBiblioteca}
          enOrdenPendiente={enOrdenPendiente}
          estaLogueado={estaLogueado}
          onClick={compra.manejarCompra}
          variant="compact"
        />
      </div>
    </div>
  );
}
