import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Juego } from '../../../types';
import { getGameTrailerUrl } from '../../../utils/gameImages';

interface HeroTrailerProps {
  juego: Juego;
}

export function HeroTrailer({ juego }: HeroTrailerProps) {
  const [lucesApagadas, setLucesApagadas] = useState(false);
  const trailerUrl = juego.trailerUrl || getGameTrailerUrl(juego.titulo);

  return (
    <>
      {lucesApagadas && (
        <div
          onClick={() => setLucesApagadas(false)}
          className="fixed inset-0 bg-black/85 backdrop-blur-[2px] z-30 transition-opacity duration-300"
        />
      )}

      <section className="relative -mx-4 sm:-mx-6 lg:-mx-10 -mt-4 sm:-mt-6 lg:-mt-10 mb-10 pt-4 sm:pt-5 pb-8 overflow-visible">
        {juego.imagenUrl && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 blur-3xl bg-cover bg-center transition-all duration-700 ${
              lucesApagadas
                ? 'z-40 animate-nova-ambilight opacity-70'
                : 'opacity-30 scale-110'
            }`}
            style={{ backgroundImage: `url(${juego.imagenUrl})` }}
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-bg-principal/55 to-bg-principal"
        />

        <div className="relative z-40 flex items-center justify-between px-4 sm:px-6 lg:px-10 mb-4">
          <Link
            to="/"
            className="text-primario no-underline text-sm font-semibold hover:underline"
          >
            ← Volver a la tienda
          </Link>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setLucesApagadas((prev) => !prev)}
              className="nova-btn-outline nova-blade-chamfer text-xs font-bold text-texto-principal px-4 py-1.5 cursor-pointer"
            >
              {lucesApagadas ? 'Encender luces' : 'Apagar luces'}
            </button>
          </div>
        </div>

        <div className="relative z-40 w-full aspect-video max-h-[75vh] bg-[#03060D] border-y border-primario/25 shadow-[0_30px_90px_rgba(0,0,0,0.95),0_0_50px_rgba(56,189,248,0.14)] overflow-hidden flex items-center justify-center">
          {trailerUrl ? (
            <iframe
              src={trailerUrl}
              title={`Tráiler oficial de ${juego.titulo}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : juego.imagenUrl ? (
            <img
              src={juego.imagenUrl}
              alt={juego.titulo}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-texto-secundario text-base font-semibold">
              Tráiler no disponible para {juego.titulo}
            </span>
          )}
        </div>
      </section>
    </>
  );
}
