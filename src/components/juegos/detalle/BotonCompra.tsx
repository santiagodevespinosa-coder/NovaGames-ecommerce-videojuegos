interface BotonCompraProps {
  comprando: boolean;
  yaEnBiblioteca: boolean;
  estaLogueado: boolean;
  onClick: () => void;
  variant: 'full' | 'compact';
}

export function BotonCompra({
  comprando,
  yaEnBiblioteca,
  estaLogueado,
  onClick,
  variant,
}: BotonCompraProps) {
  const label =
    variant === 'full'
      ? comprando
        ? 'Procesando compra...'
        : yaEnBiblioteca
          ? 'En tu Biblioteca'
          : estaLogueado
            ? 'Comprar y Añadir a Biblioteca'
            : 'Inicia sesión para comprar'
      : comprando
        ? 'Procesando...'
        : yaEnBiblioteca
          ? 'En tu Biblioteca'
          : estaLogueado
            ? 'Comprar Ahora'
            : 'Inicia sesión';

  const sizeClasses =
    variant === 'full'
      ? 'w-full p-3.5 text-[15px] font-extrabold duration-200'
      : 'px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={yaEnBiblioteca || comprando}
      className={`nova-blade-chamfer text-white transition-all disabled:opacity-70 ${sizeClasses} ${
        yaEnBiblioteca
          ? 'nova-btn-outline text-texto-secundario cursor-default'
          : 'nova-btn-primary cursor-pointer'
      }`}
    >
      {label}
    </button>
  );
}
