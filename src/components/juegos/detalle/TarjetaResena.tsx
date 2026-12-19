import type { Resena } from '../../../types';

interface TarjetaResenaProps {
  resena: Resena;
}

export function TarjetaResena({ resena }: TarjetaResenaProps) {
  const nombreAutor = resena.nombreUsuario?.trim() || `Usuario #${resena.idUsuario}`;
  const inicialAutor = nombreAutor.charAt(0).toUpperCase();

  return (
    <article className="bg-[#070B14]/70 border border-borde rounded-lg p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-cyan-500/30 to-purple-500/30 border border-primario/40 flex items-center justify-center font-mono text-[11px] font-bold text-primario">
            {inicialAutor}
          </div>
          <span
            className={`text-xs font-bold px-2.5 py-0.5 rounded ${
              resena.recomendado
                ? 'bg-exito/15 text-exito border border-exito/30'
                : 'bg-red-500/15 text-red-400 border border-red-500/30'
            }`}
          >
            {resena.recomendado ? '👍 Recomendado' : '👎 No recomendado'}
          </span>
          <span className="text-xs font-semibold text-texto-principal">
            {nombreAutor}
          </span>
        </div>
        <span className="text-[11px] text-texto-secundario">
          {new Date(resena.fechaPublicacion).toLocaleDateString()}
        </span>
      </div>
      {resena.comentario && (
        <p className="m-0 text-sm text-texto-secundario leading-relaxed">
          {resena.comentario}
        </p>
      )}
    </article>
  );
}
