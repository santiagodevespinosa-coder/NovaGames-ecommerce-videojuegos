import { Link } from 'react-router-dom';
import type { Juego } from '../../../types';
import { CartaJuego } from '../CartaJuego';

interface JuegosRelacionadosProps {
  juegos: Juego[];
  idJuegoActual: number;
  juegosEnBiblioteca: number[];
}

export function JuegosRelacionados({
  juegos,
  idJuegoActual,
  juegosEnBiblioteca,
}: JuegosRelacionadosProps) {
  const relacionados = juegos
    .filter((j) => j.id !== idJuegoActual)
    .slice(0, 4);

  if (relacionados.length === 0) {
    return null;
  }

  return (
    <section className="mb-10">
      <div className="flex items-center justify-between mb-5">
        <h3 className="m-0 text-xl font-extrabold tracking-wide text-texto-principal uppercase">
          Más en NovaGames
        </h3>
        <Link
          to="/"
          className="text-xs font-bold text-primario no-underline hover:underline uppercase tracking-wider"
        >
          Ver catálogo completo →
        </Link>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(270px,1fr))] gap-7">
        {relacionados.map((j) => (
          <CartaJuego
            key={j.id}
            juego={j}
            enBiblioteca={juegosEnBiblioteca.includes(j.id)}
          />
        ))}
      </div>
    </section>
  );
}
