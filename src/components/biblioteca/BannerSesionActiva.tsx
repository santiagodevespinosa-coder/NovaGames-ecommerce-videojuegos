interface BannerSesionActivaProps {
  titulo: string;
  guardandoHoras: boolean;
  onCerrarSesionJuego: () => void;
}

export function BannerSesionActiva({
  titulo,
  guardandoHoras,
  onCerrarSesionJuego,
}: BannerSesionActivaProps) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primario/50 bg-gradient-to-r from-primario/20 via-blue-500/15 to-purple-500/20 px-4 py-3 text-sm font-semibold text-texto-principal shadow-[0_0_25px_rgba(56,189,248,0.25)]">
      <div className="flex items-center gap-2.5">
        <span className="w-2.5 h-2.5 rounded-full bg-exito animate-ping" />
        <span>
          En sesión: <strong className="text-primario">{titulo}</strong>
        </span>
        <span className="font-mono text-[11px] uppercase tracking-widest text-primario/90">
          NovaVault // Running
        </span>
      </div>
      <button
        type="button"
        disabled={guardandoHoras}
        onClick={onCerrarSesionJuego}
        className="nova-btn-outline nova-blade-chamfer px-4 py-1.5 text-xs font-bold text-texto-principal hover:text-primario cursor-pointer disabled:opacity-60"
      >
        {guardandoHoras ? 'Guardando horas...' : 'Cerrar Juego (+0.5 hrs)'}
      </button>
    </div>
  );
}
