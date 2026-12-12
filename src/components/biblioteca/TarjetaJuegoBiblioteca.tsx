import { getPortraitImageUrl } from '../../utils/gameImages';
import type { JuegoBiblioteca } from './BibliotecaJuegos';
import type { InstallState } from './useSimuladorInstalacion';

interface TarjetaJuegoBibliotecaProps {
  juego: JuegoBiblioteca;
  installState?: InstallState;
  onIniciarInstalacion: (id: number) => void;
  onIniciarJuego: (juego: JuegoBiblioteca) => void;
  onDesinstalar: (id: number) => void;
}

export function TarjetaJuegoBiblioteca({
  juego,
  installState,
  onIniciarInstalacion,
  onIniciarJuego,
  onDesinstalar,
}: TarjetaJuegoBibliotecaProps) {
  const portraitUrl = getPortraitImageUrl(juego.imagenUrl);

  return (
    <div className="bg-[#0B1220]/90 border border-primario/20 hover:border-primario/60 rounded-xl overflow-hidden flex flex-col justify-between shadow-[0_12px_30px_rgba(0,0,0,0.45)] transition-all duration-300">
      {portraitUrl && (
        <div className="relative h-44 overflow-hidden border-b border-borde">
          <img
            src={portraitUrl}
            alt={juego.titulo}
            className="w-full h-full object-cover"
          />
          <span
            className={`absolute top-2.5 right-2.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded ${
              juego.instalado
                ? 'bg-exito/90 text-white'
                : 'bg-[#070B14]/85 text-texto-secundario border border-borde'
            }`}
          >
            {juego.instalado ? 'Instalado' : 'En la nube'}
          </span>
        </div>
      )}

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="m-0 mb-2 text-lg text-texto-principal font-semibold">
            {juego.titulo}
          </h3>
          <p className="text-[13px] text-texto-secundario m-0 mb-1">
            Tiempo de juego:{' '}
            <strong className="text-primario">{juego.horasJugadas} hrs</strong>
          </p>
          {juego.fechaAdquisicion && (
            <p className="text-[11px] text-texto-secundario/80 font-mono m-0 mb-4">
              Adquirido el {new Date(juego.fechaAdquisicion).toLocaleDateString()}
            </p>
          )}
        </div>

        {installState ? (
          <div className="space-y-2">
            <div className="flex justify-between text-[11px] font-mono text-primario">
              <span>{installState.stage}</span>
              <span>{installState.progress}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#070B14] border border-primario/30 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 transition-all duration-200 shadow-[0_0_10px_rgba(56,189,248,0.8)]"
                style={{ width: `${installState.progress}%` }}
              />
            </div>
          </div>
        ) : juego.instalado ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onIniciarJuego(juego)}
              className="nova-btn-primary nova-blade-chamfer flex-1 text-white py-2.5 px-4 font-bold text-xs uppercase tracking-wider cursor-pointer text-center"
            >
              ▶ Jugar
            </button>
            <button
              type="button"
              onClick={() => onDesinstalar(juego.id)}
              className="nova-btn-outline nova-blade-chamfer text-texto-secundario hover:text-red-400 py-2.5 px-3 font-bold text-xs cursor-pointer"
            >
              Desinstalar
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onIniciarInstalacion(juego.id)}
            className="nova-btn-primary nova-blade-chamfer text-white py-2.5 px-4 font-bold text-xs uppercase tracking-wider cursor-pointer text-center"
          >
            Instalar
          </button>
        )}
      </div>
    </div>
  );
}
