import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import type { Juego } from '../../types';
import { RequisitosSistema } from './detalle/RequisitosSistema';
import { BarraCompraSticky } from './detalle/BarraCompraSticky';
import { HeroTrailer } from './detalle/HeroTrailer';
import { InfoJuegoCard } from './detalle/InfoJuegoCard';
import { JuegosRelacionados } from './detalle/JuegosRelacionados';
import { SeccionResenas } from './detalle/SeccionResenas';
import { TarjetaCompra } from './detalle/TarjetaCompra';
import { useCompraJuego } from './detalle/useCompraJuego';
import { useResenasJuego } from './detalle/useResenasJuego';

interface VistaDetalleJuegoProps {
  juegos: Juego[];
  onAgregarAOrden: (juego: Juego) => Promise<void>;
  juegosEnBiblioteca: number[];
  juegosEnOrdenPendiente: number[];
}

interface VistaDetalleContenidoProps {
  juego: Juego;
  juegos: Juego[];
  onAgregarAOrden: (juego: Juego) => Promise<void>;
  juegosEnBiblioteca: number[];
  juegosEnOrdenPendiente: number[];
}

function VistaDetalleContenido({
  juego,
  juegos,
  onAgregarAOrden,
  juegosEnBiblioteca,
  juegosEnOrdenPendiente,
}: VistaDetalleContenidoProps) {
  const { usuarioLogueado } = useAuth();
  const yaEnBiblioteca = juegosEnBiblioteca.includes(juego.id);
  const enOrdenPendiente = juegosEnOrdenPendiente.includes(juego.id);
  const estaLogueado = Boolean(usuarioLogueado);

  const compra = useCompraJuego({
    juego,
    yaEnBiblioteca,
    enOrdenPendiente,
    onAgregarAOrden,
  });

  const { resenas, cargando, totalResenas, porcentajePositivo, agregarResena } =
    useResenasJuego(juego.id);

  return (
    <>
      <HeroTrailer juego={juego} />

      <div className="max-w-[1600px] mx-auto text-texto-principal pb-[60px] relative">
        <div className="grid grid-cols-1 lg:grid-cols-[1.65fr_1fr] gap-8 mb-10">
          <InfoJuegoCard
            juego={juego}
            totalResenas={totalResenas}
            porcentajePositivo={porcentajePositivo}
          />
          <TarjetaCompra
            juego={juego}
            yaEnBiblioteca={yaEnBiblioteca}
            enOrdenPendiente={enOrdenPendiente}
            estaLogueado={estaLogueado}
            compra={compra}
          />
        </div>

        <RequisitosSistema />

        <SeccionResenas
          idJuego={juego.id}
          resenas={resenas}
          cargando={cargando}
          totalResenas={totalResenas}
          porcentajePositivo={porcentajePositivo}
          onResenaCreada={agregarResena}
        />

        <JuegosRelacionados
          juegos={juegos}
          idJuegoActual={juego.id}
          juegosEnBiblioteca={juegosEnBiblioteca}
        />

        <BarraCompraSticky
          juego={juego}
          yaEnBiblioteca={yaEnBiblioteca}
          enOrdenPendiente={enOrdenPendiente}
          estaLogueado={estaLogueado}
          compra={compra}
        />
      </div>
    </>
  );
}

export function VistaDetalleJuego({
  juegos,
  onAgregarAOrden,
  juegosEnBiblioteca,
  juegosEnOrdenPendiente,
}: VistaDetalleJuegoProps) {
  const { id } = useParams<{ id: string }>();
  const juegoEncontrado = juegos.find((j) => j.id === Number(id));

  if (!juegoEncontrado) {
    return (
      <div className="text-center p-[60px] text-[#F87171]">
        <h2>Videojuego no encontrado</h2>
        <Link to="/" className="text-primario no-underline font-bold">
          ← Volver al catálogo
        </Link>
      </div>
    );
  }

  return (
    <VistaDetalleContenido
      key={juegoEncontrado.id}
      juego={juegoEncontrado}
      juegos={juegos}
      onAgregarAOrden={onAgregarAOrden}
      juegosEnBiblioteca={juegosEnBiblioteca}
      juegosEnOrdenPendiente={juegosEnOrdenPendiente}
    />
  );
}
