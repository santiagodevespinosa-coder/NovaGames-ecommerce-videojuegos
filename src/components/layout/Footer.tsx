import { useNavigate } from 'react-router-dom';

export function Footer() {
  const navigate = useNavigate();

  return (
    <footer className="border-t border-borde bg-bg-superficie/70 backdrop-blur-sm px-4 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-texto-secundario">
      <div className="flex items-center gap-2">
        <span className="font-extrabold tracking-wider text-primario uppercase">
          NovaGames
        </span>
        <span>•</span>
        <span>Catálogo Digital</span>
      </div>
      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="bg-transparent border-none p-0 text-texto-secundario hover:text-primario cursor-pointer text-xs"
        >
          Tienda
        </button>
        <button
          type="button"
          onClick={() => navigate('/biblioteca')}
          className="bg-transparent border-none p-0 text-texto-secundario hover:text-primario cursor-pointer text-xs"
        >
          Mi Biblioteca
        </button>
      </div>
    </footer>
  );
}
