import { useState } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import type { Resena } from '../../../types';
import { playClick } from '../../../utils/novaAudio';
import { FormularioResena } from './FormularioResena';
import { TarjetaResena } from './TarjetaResena';

type FiltroResena = 'todas' | 'positivas' | 'negativas';

const FILTROS: { id: FiltroResena; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'positivas', label: 'Recomendadas' },
  { id: 'negativas', label: 'Negativas' },
];

interface SeccionResenasProps {
  idJuego: number;
  resenas: Resena[];
  cargando: boolean;
  totalResenas: number;
  porcentajePositivo: number | null;
  onResenaCreada: (nueva: Resena) => void;
}

export function SeccionResenas({
  idJuego,
  resenas,
  cargando,
  totalResenas,
  porcentajePositivo,
  onResenaCreada,
}: SeccionResenasProps) {
  const { usuarioLogueado } = useAuth();
  const [filtro, setFiltro] = useState<FiltroResena>('todas');

  const yaTieneResena =
    !cargando &&
    Boolean(usuarioLogueado) &&
    resenas.some((r) => r.idUsuario === usuarioLogueado?.idUsuario);

  const resenasFiltradas = resenas.filter((r) =>
    filtro === 'todas'
      ? true
      : filtro === 'positivas'
        ? r.recomendado
        : !r.recomendado
  );

  return (
    <section className="nova-blade-chamfer bg-[#0B1220]/85 backdrop-blur-sm p-6 sm:p-8 border border-primario/20 shadow-[0_12px_30px_rgba(0,0,0,0.45)] mb-12">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-primario/15 pb-3 mb-6">
        <div className="flex items-center gap-3">
          <h3 className="m-0 text-lg font-extrabold tracking-wide text-texto-principal uppercase">
            Reseñas de la Comunidad ({totalResenas})
          </h3>
          {porcentajePositivo !== null && (
            <span className="text-xs font-bold text-exito">
              ★ {porcentajePositivo}% recomendadas
            </span>
          )}
        </div>

        {totalResenas > 0 && (
          <div className="flex items-center gap-1.5 bg-[#070B14] p-1 rounded-lg border border-primario/20">
            {FILTROS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playClick();
                  setFiltro(item.id);
                }}
                className={`px-3 py-1 rounded text-[11px] font-bold cursor-pointer transition-colors ${
                  filtro === item.id
                    ? 'bg-primario/20 text-primario border border-primario/40'
                    : 'text-texto-secundario hover:text-texto-principal border border-transparent'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <FormularioResena
        idJuego={idJuego}
        yaTieneResena={yaTieneResena}
        onResenaCreada={onResenaCreada}
      />

      {cargando ? (
        <p className="text-sm text-texto-secundario m-0">Cargando reseñas...</p>
      ) : resenas.length === 0 ? (
        <p className="text-sm text-texto-secundario m-0">
          Aún no hay reseñas para este título. ¡Sé el primero en opinar!
        </p>
      ) : (
        <div className="flex flex-col gap-3.5">
          {resenasFiltradas.map((resena) => (
            <TarjetaResena key={resena.idResena} resena={resena} />
          ))}
        </div>
      )}
    </section>
  );
}
