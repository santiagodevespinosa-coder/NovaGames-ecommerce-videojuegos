import { useState } from 'react';
import libraryIcon from '../../assets/library.webp';
import { playClick } from '../../utils/novaAudio';
import { BannerSesionActiva } from './BannerSesionActiva';
import { HistorialOrdenes } from './HistorialOrdenes';
import { TarjetaJuegoBiblioteca } from './TarjetaJuegoBiblioteca';
import { useSimuladorInstalacion } from './useSimuladorInstalacion';
import type { Juego, OrdenResponse } from '../../types';

export interface JuegoBiblioteca {
  id: number;
  titulo: string;
  imagenUrl?: string;
  horasJugadas: number;
  fechaAdquisicion?: string;
  instalado: boolean;
}

interface BibliotecaJuegosProps {
  juegosBiblioteca: JuegoBiblioteca[];
  onToggleInstalacion: (id: number) => void;
  onRegistrarHoras?: (idJuego: number, nuevasHoras: number) => Promise<void> | void;
  ordenes?: OrdenResponse[];
  juegosCatalogo?: Juego[];
}

// Cantidad fija de tiempo que se suma al cerrar un juego que simulamos haber jugado
// Irrelevante
const SESSION_HOURS_INCREMENT = 0.5;

export function BibliotecaJuegos({
  juegosBiblioteca,
  onToggleInstalacion,
  onRegistrarHoras,
  ordenes = [],
  juegosCatalogo = [],
}: BibliotecaJuegosProps) {
  // Solo para elegir que mostramos si la biblioteca o las ordenes. Por default la biblioteca
  const [tab, setTab] = useState<'juegos' | 'ordenes'>('juegos');

  // De aca hasta que diga "FIN SIMULACION" es SOLO PARA UI, 
  // y no tiene interes que lo revisen.
  const [activeSession, setActiveSession] = useState<{
    id: number;
    titulo: string;
    horasActuales: number;
  } | null>(null);

  const [guardandoHoras, setGuardandoHoras] = useState(false);

  const { installing, iniciarInstalacion } =
    useSimuladorInstalacion(onToggleInstalacion);

  const iniciarJuego = (juego: JuegoBiblioteca) => {
    playClick();
    setActiveSession({
      id: juego.id,
      titulo: juego.titulo,
      horasActuales: juego.horasJugadas,
    });
  };

  const cerrarSesionJuego = async () => {
    if (!activeSession || guardandoHoras) return;
    playClick();
    const nuevasHoras = Number(
      (activeSession.horasActuales + SESSION_HOURS_INCREMENT).toFixed(1)
    );
    setGuardandoHoras(true);
    try {
      await onRegistrarHoras?.(activeSession.id, nuevasHoras);
    } finally {
      setGuardandoHoras(false);
      setActiveSession(null);
    }
  };

  // FIN SIMULACION

  return (
    <div className="max-w-[1200px] mx-auto">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <img
            src={libraryIcon}
            alt="Biblioteca"
            className="w-11 h-11 object-contain shrink-0 drop-shadow-[0_0_10px_rgba(56,189,248,0.35)]"
          />
          <div>
            <h2 className="text-texto-principal m-0 mb-1 text-2xl font-semibold">
              Mi Biblioteca
            </h2>
            <p className="text-texto-secundario text-sm m-0">
              Gestiona tus juegos adquiridos, registra horas de juego y revisa tus
              órdenes.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-[#0B1220] p-1 rounded-xl border border-primario/20">
          <button
            type="button"
            onClick={() => {
              playClick();
              setTab('juegos');
            }}
            className={`nova-blade-chamfer px-4 py-1.5 text-xs font-bold cursor-pointer transition-colors ${
              tab === 'juegos'
                ? 'nova-btn-primary text-white'
                : 'text-texto-secundario hover:text-texto-principal bg-transparent border-0'
            }`}
          >
            Mis Juegos ({juegosBiblioteca.length})
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              setTab('ordenes');
            }}
            className={`nova-blade-chamfer px-4 py-1.5 text-xs font-bold cursor-pointer transition-colors ${
              tab === 'ordenes'
                ? 'nova-btn-primary text-white'
                : 'text-texto-secundario hover:text-texto-principal bg-transparent border-0'
            }`}
          >
            Historial de Órdenes ({ordenes.length})
          </button>
        </div>
      </div>

      {activeSession && (
        <BannerSesionActiva
          titulo={activeSession.titulo}
          guardandoHoras={guardandoHoras}
          onCerrarSesionJuego={cerrarSesionJuego}
        />
      )}

      {/* Swtich para mostrar las ordenes o los juegos segun lo que clickee el usuario */}
      {tab === 'ordenes' && (
        <HistorialOrdenes ordenes={ordenes} juegosCatalogo={juegosCatalogo} />
      )}

      {tab !== 'ordenes' && juegosBiblioteca.length === 0 && (
        <p className="text-texto-secundario text-center p-10">
          No tienes juegos en tu biblioteca todavía. ¡Visita la tienda para comprar algunos!
        </p>
      )}

      {tab !== 'ordenes' && juegosBiblioteca.length > 0 && (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-5">
          {juegosBiblioteca.map((juego) => (
            <TarjetaJuegoBiblioteca
              key={juego.id}
              juego={juego}
              installState={installing[juego.id]}
              onIniciarInstalacion={iniciarInstalacion}
              onIniciarJuego={iniciarJuego}
              onDesinstalar={onToggleInstalacion}
            />
          ))}
        </div>
      )}
    </div>
  );
}
