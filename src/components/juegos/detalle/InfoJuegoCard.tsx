import type { Juego } from '../../../types';
import { getPortraitImageUrl } from '../../../utils/gameImages';

interface InfoJuegoCardProps {
  juego: Juego;
  totalResenas: number;
  porcentajePositivo: number | null;
}

export function InfoJuegoCard({
  juego,
  totalResenas,
  porcentajePositivo,
}: InfoJuegoCardProps) {
  const portraitUrl = getPortraitImageUrl(juego.imagenUrl);

  return (
    <div className="nova-blade-chamfer bg-[#0B1220]/85 backdrop-blur-sm p-6 sm:p-8 border border-primario/20 shadow-[0_12px_30px_rgba(0,0,0,0.45)] flex flex-col sm:flex-row gap-6">
      {portraitUrl && (
        <img
          src={portraitUrl}
          alt={juego.titulo}
          style={{ viewTransitionName: `game-cover-${juego.id}` }}
          className="w-full sm:w-44 h-56 sm:h-auto rounded-lg object-cover border border-primario/25 shrink-0 shadow-[0_10px_25px_rgba(0,0,0,0.5)]"
        />
      )}

      <div className="flex-1">
        <div className="flex flex-wrap gap-2 mb-3">
          {juego.generos && juego.generos.length > 0 ? (
            juego.generos.map((g) => (
              <span
                key={g.idGenero}
                className="nova-blade-chamfer bg-[#070B14] text-primario py-1 px-3.5 text-[11px] font-bold uppercase tracking-wider border border-primario/30"
              >
                {g.nombre}
              </span>
            ))
          ) : (
            <span className="nova-blade-chamfer bg-[#070B14] text-primario py-1 px-3.5 text-[11px] font-bold uppercase tracking-wider border border-primario/30">
              Catálogo NovaGames
            </span>
          )}
        </div>

        <h1 className="mt-1 mb-2.5 text-3xl font-extrabold tracking-tight">
          {juego.titulo}
        </h1>

        <div className="flex items-center gap-2 mb-4">
          {porcentajePositivo !== null ? (
            <>
              <span className="text-exito text-[15px] font-extrabold">
                ★ {porcentajePositivo}%
              </span>
              <span className="text-texto-secundario text-[13px]">
                ({totalResenas} {totalResenas === 1 ? 'reseña' : 'reseñas'} de la
                comunidad)
              </span>
            </>
          ) : (
            <span className="text-texto-secundario text-[13px]">
              Sin reseñas todavía
            </span>
          )}
        </div>

        <p className="text-sm text-texto-secundario leading-relaxed m-0">
          {juego.descripcion}
        </p>

        {juego.fechaLanzamiento && (
          <div className="mt-4 pt-3 border-t border-primario/10 text-xs text-texto-secundario font-mono">
            Lanzamiento:{' '}
            <span className="text-texto-principal font-semibold">
              {new Date(juego.fechaLanzamiento).toLocaleDateString()}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
