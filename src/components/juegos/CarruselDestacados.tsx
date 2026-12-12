import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Juego } from '../../types';
import { playClick } from '../../utils/novaAudio';
import { formatearPrecio } from '../../utils/precio';
import { navigateWithTransition } from '../../utils/viewTransition';
import { BladeDestacado } from './BladeDestacado';

// TODO ESTE COMPONENTE ES VISUAL PARA MOSTRAR LOS JUEGOS MAS DESTACADOS, NO TIENE LOGICA REAL
// ASI QUE NO IMPORTA

interface CarruselProps {
  juegos: Juego[];
  onActiveGameChange?: (imagenUrl?: string) => void;
}

const MAX_FEATURED_GAMES = 5;
const AUTOPLAY_INTERVAL_MS = 6000;

export function CarruselDestacados({
  juegos,
  onActiveGameChange,
}: CarruselProps) {
  const [indiceActual, setIndiceActual] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const navigate = useNavigate();

  const destacados = juegos.slice(0, MAX_FEATURED_GAMES);
  const indiceSeguro =
    destacados.length > 0 ? indiceActual % destacados.length : 0;
  const activeAuraUrl =
    hoveredIdx !== null
      ? destacados[hoveredIdx]?.imagenUrl
      : destacados[indiceSeguro]?.imagenUrl;

  useEffect(() => {
    onActiveGameChange?.(activeAuraUrl);
  }, [activeAuraUrl, onActiveGameChange]);

  useEffect(() => {
    return () => {
      onActiveGameChange?.(undefined);
    };
  }, [onActiveGameChange]);

  useEffect(() => {
    if (destacados.length <= 1 || hoveredIdx !== null) return;
    const intervalo = setInterval(() => {
      setIndiceActual((prev) => (prev + 1) % destacados.length);
    }, AUTOPLAY_INTERVAL_MS);
    return () => clearInterval(intervalo);
  }, [destacados.length, hoveredIdx]);

  if (destacados.length === 0) return null;

  const juegoActual = destacados[indiceSeguro];

  const irAnterior = () => {
    playClick();
    setIndiceActual(
      (prev) => (prev - 1 + destacados.length) % destacados.length
    );
  };

  const irSiguiente = () => {
    playClick();
    setIndiceActual((prev) => (prev + 1) % destacados.length);
  };

  return (
    <section className="relative -mx-4 sm:-mx-6 lg:-mx-10 -mt-4 sm:-mt-6 lg:-mt-10 mb-10 pt-6 sm:pt-8 pb-8 px-4 sm:px-6 lg:px-10 overflow-hidden">
      {juegoActual.imagenUrl && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30 blur-3xl scale-110 bg-cover bg-center transition-all duration-700"
          style={{ backgroundImage: `url(${juegoActual.imagenUrl})` }}
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-bg-principal/20 via-bg-principal/45 to-bg-principal"
      />

      <div className="relative z-10 flex items-center justify-between gap-3 mb-6">
        <div className="bg-primario text-bg-principal py-1.5 px-3.5 rounded-[30px] text-[11px] font-extrabold tracking-wider uppercase shadow-[0_0_20px_rgba(56,189,248,0.5)]">
          ★ Tendencia Global
        </div>

        {destacados.length > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={irAnterior}
              aria-label="Juego destacado anterior"
              className="nova-btn-outline text-texto-principal w-9 h-9 rounded-full flex items-center justify-center text-lg cursor-pointer"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={irSiguiente}
              aria-label="Siguiente juego destacado"
              className="nova-btn-outline text-texto-principal w-9 h-9 rounded-full flex items-center justify-center text-lg cursor-pointer"
            >
              ›
            </button>
          </div>
        )}
      </div>

      <div className="relative z-10 flex items-end justify-center gap-2 sm:gap-3.5 lg:gap-4 pt-4 overflow-visible">
        {destacados.map((juego, idx) => (
          <BladeDestacado
            key={juego.id}
            juego={juego}
            index={idx}
            isSelected={idx === indiceSeguro}
            isHovered={idx === hoveredIdx}
            isDimmed={hoveredIdx !== null && idx !== hoveredIdx}
            onSelect={() => setIndiceActual(idx)}
            onHoverStart={() => setHoveredIdx(idx)}
            onHoverEnd={() => setHoveredIdx(null)}
          />
        ))}
      </div>

      <div className="relative z-20 mt-6 flex flex-col md:flex-row md:items-end justify-between gap-4 max-w-[1200px] mx-auto">
        <div className="max-w-[660px]">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-texto-principal m-0 mb-1.5 [text-shadow:0_4px_20px_rgba(0,0,0,0.8)]">
            {juegoActual.titulo}
          </h2>
          <p className="text-sm sm:text-[15px] text-[#CBD5E1] m-0 line-clamp-2 leading-relaxed">
            {juegoActual.descripcion}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <span className="text-2xl sm:text-3xl font-extrabold text-primario">
            {formatearPrecio(juegoActual.precio)}
          </span>
          <button
            type="button"
            onClick={() => {
              playClick();
              navigateWithTransition(navigate, `/juego/${juegoActual.id}`);
            }}
            className="nova-btn-primary text-white py-3 px-7 rounded-[30px] font-bold text-sm cursor-pointer"
          >
            Ver Detalles y Comprar
          </button>
        </div>
      </div>
    </section>
  );
}
