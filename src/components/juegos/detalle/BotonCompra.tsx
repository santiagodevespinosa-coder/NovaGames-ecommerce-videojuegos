interface BotonCompraProps {
  comprando: boolean;
  yaEnBiblioteca: boolean;
  enOrdenPendiente: boolean;
  estaLogueado: boolean;
  onClick: () => void;
  variant: 'full' | 'compact';
}

export function BotonCompra({
  comprando,
  yaEnBiblioteca,
  enOrdenPendiente,
  estaLogueado,
  onClick,
  variant,
}: BotonCompraProps) {
  const bloqueado = yaEnBiblioteca || enOrdenPendiente;
  const label =
    variant === 'full'
      ? comprando
        ? 'Agregando a la orden...'
        : yaEnBiblioteca
          ? 'En tu Biblioteca'
          : enOrdenPendiente
            ? 'En Orden Pendiente'
            : estaLogueado
              ? 'Agregar a la Orden'
              : 'Inicia sesión para ordenar'
      : comprando
        ? 'Agregando...'
        : yaEnBiblioteca
          ? 'En tu Biblioteca'
          : enOrdenPendiente
            ? 'En Orden Pendiente'
            : estaLogueado
              ? 'Agregar a Orden'
              : 'Inicia sesión';

  const sizeClasses =
    variant === 'full'
      ? 'w-full p-3.5 text-[15px] font-extrabold duration-200'
      : 'px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={bloqueado || comprando}
      className={`nova-blade-chamfer text-white transition-all disabled:opacity-70 ${sizeClasses} ${
        bloqueado
          ? 'nova-btn-outline text-texto-secundario cursor-default'
          : 'nova-btn-primary cursor-pointer'
      }`}
    >
      {label}
    </button>
  );
}
