import { useState, type MouseEvent } from 'react';
import type { Juego } from '../../types';
import { getPortraitImageUrl } from '../../utils/gameImages';

// SOLO VISUAL NO IMPORTA TODO ESTE COMPONENTE

interface BladeStyle {
  heightClass: string;
  clipPath: string;
  glow: string;
}

const BLADE_STYLES: BladeStyle[] = [
  {
    heightClass: 'h-[230px] sm:h-[340px] lg:h-[380px]',
    clipPath: 'polygon(0 10%, 100% 0, 100% 100%, 0 100%)',
    glow: 'from-cyan-400/40',
  },
  {
    heightClass: 'h-[260px] sm:h-[375px] lg:h-[415px]',
    clipPath: 'polygon(0 0, 100% 8%, 100% 100%, 0 100%)',
    glow: 'from-blue-500/40',
  },
  {
    heightClass: 'h-[285px] sm:h-[405px] lg:h-[445px]',
    clipPath: 'polygon(0 7%, 100% 0, 100% 100%, 0 100%)',
    glow: 'from-purple-500/45',
  },
  {
    heightClass: 'h-[255px] sm:h-[365px] lg:h-[405px]',
    clipPath: 'polygon(0 0, 100% 9%, 100% 100%, 0 100%)',
    glow: 'from-sky-400/40',
  },
  {
    heightClass: 'h-[235px] sm:h-[345px] lg:h-[385px]',
    clipPath: 'polygon(0 9%, 100% 0, 100% 100%, 0 100%)',
    glow: 'from-fuchsia-500/40',
  },
];

interface BladeDestacadoProps {
  juego: Juego;
  index: number;
  isSelected: boolean;
  isHovered: boolean;
  isDimmed: boolean;
  onSelect: () => void;
  onHoverStart: () => void;
  onHoverEnd: () => void;
}

export function BladeDestacado({
  juego,
  index,
  isSelected,
  isHovered,
  isDimmed,
  onSelect,
  onHoverStart,
  onHoverEnd,
}: BladeDestacadoProps) {
  const [spotlightPos, setSpotlightPos] = useState({ x: 0, y: 0 });
  const style = BLADE_STYLES[index % BLADE_STYLES.length];
  const portraitUrl = getPortraitImageUrl(juego.imagenUrl);

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlightPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const buttonStateClass = isHovered
    ? 'flex-[2.6] z-30 -translate-y-4 drop-shadow-[0_26px_42px_rgba(56,189,248,0.45)]'
    : isSelected
      ? `flex-[2.6] z-20 -translate-y-3 sm:-translate-y-4 drop-shadow-[0_22px_35px_rgba(56,189,248,0.28)] ${
          isDimmed ? 'opacity-45' : ''
        }`
      : `flex-1 ${
          isDimmed
            ? 'opacity-40 brightness-75'
            : 'opacity-70 hover:opacity-100 hover:flex-[1.35] hover:-translate-y-1'
        }`;

  const imageStateClass = isHovered
    ? 'scale-110 brightness-125'
    : isSelected
      ? 'scale-105 brightness-110'
      : 'brightness-75 group-hover:scale-105 group-hover:brightness-95';

  return (
    <button
      type="button"
      onClick={onSelect}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      onMouseMove={handleMouseMove}
      className={`group relative text-left bg-transparent border-0 p-0 cursor-pointer transition-all duration-500 ${buttonStateClass}`}
    >
      <div
        className={`relative w-full overflow-hidden bg-bg-tarjeta transition-all duration-500 ${style.heightClass}`}
        style={{ clipPath: style.clipPath }}
      >
        {portraitUrl ? (
          <img
            src={portraitUrl}
            alt={juego.titulo}
            className={`h-full w-full object-cover transition-transform duration-700 ${imageStateClass}`}
          />
        ) : (
          <div className="h-full w-full bg-bg-superficie" />
        )}

        <div
          className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${style.glow} via-transparent to-black/90`}
        />

        {isHovered && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(186,230,253,0.45),rgba(56,189,248,0.12)_52%,transparent_80%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(240px circle at ${spotlightPos.x}px ${spotlightPos.y}px, rgba(56, 189, 248, 0.38), rgba(168, 85, 247, 0.14) 45%, transparent 75%)`,
              }}
            />
          </>
        )}

        <div className="absolute inset-x-0 bottom-3 px-3">
          <span
            className={`block font-mono text-[10px] font-bold tracking-widest ${
              isSelected ? 'text-primario' : 'text-white/60'
            }`}
          >
            0{index + 1}
          </span>
          <span className="hidden sm:block text-xs font-bold text-white truncate">
            {juego.titulo}
          </span>
        </div>
      </div>

      <div
        className={`mt-2 h-[3px] rounded-full transition-all duration-300 ${
          isSelected
            ? 'bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 shadow-[0_0_12px_rgba(56,189,248,0.9)]'
            : 'bg-white/10'
        }`}
      />
    </button>
  );
}
