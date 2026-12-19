import type { Dispatch, SetStateAction } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { PanelAdmin } from '../components/admin/PanelAdmin';
import { RutaProtegida } from '../components/auth/RutaProtegida';
import {
  BibliotecaJuegos,
  type JuegoBiblioteca,
} from '../components/biblioteca/BibliotecaJuegos';
import { CatalogoJuegos } from '../components/juegos/CatalogoJuegos';
import { VistaDetalleJuego } from '../components/juegos/VistaDetalleJuego';
import type { Genero, Juego, OrdenResponse } from '../types';

interface AppRoutesProps {
  juegos: Juego[];
  setJuegos: Dispatch<SetStateAction<Juego[]>>;
  generos: Genero[];
  terminoBusqueda: string;
  cargandoJuegos: boolean;
  biblioteca: JuegoBiblioteca[];
  ordenesUsuario: OrdenResponse[];
  juegosEnOrdenPendiente: number[];
  onActiveGameChange: (imagenUrl?: string) => void;
  onToggleInstalacion: (idJuego: number) => void;
  onRegistrarHoras: (idJuego: number, nuevasHoras: number) => Promise<void>;
  onAgregarAOrden: (juego: Juego) => Promise<void>;
  onCompletarOrden: (idOrden: number) => Promise<void>;
  onCancelarOrden: (idOrden: number) => Promise<void>;
}

export function AppRoutes({
  juegos,
  setJuegos,
  generos,
  terminoBusqueda,
  cargandoJuegos,
  biblioteca,
  ordenesUsuario,
  juegosEnOrdenPendiente,
  onActiveGameChange,
  onToggleInstalacion,
  onRegistrarHoras,
  onAgregarAOrden,
  onCompletarOrden,
  onCancelarOrden,
}: AppRoutesProps) {
  const juegosEnBiblioteca = biblioteca.map((juego) => juego.id);

  return (
    <Routes>
      <Route
        path="/"
        element={
          <CatalogoJuegos
            juegos={juegos}
            generos={generos}
            filtroBusqueda={terminoBusqueda}
            cargando={cargandoJuegos}
            juegosEnBiblioteca={juegosEnBiblioteca}
            onActiveGameChange={onActiveGameChange}
          />
        }
      />

      {/*Esta ruta es para mostrar el detalle de un juego en especifico*/}
      <Route
        path="/juego/:id"
        element={
          <VistaDetalleJuego
            juegos={juegos}
            onAgregarAOrden={onAgregarAOrden}
            juegosEnBiblioteca={juegosEnBiblioteca}
            juegosEnOrdenPendiente={juegosEnOrdenPendiente}
          />
        }
      />

      {/* RutaProtegida es la pagina default que se mostrara si el usuario no esta autenticado 
      para las rutas /biblioteca y /agregar-juego*/}
      <Route element={<RutaProtegida />}>
        <Route
          path="/biblioteca"
          element={
            <BibliotecaJuegos
              juegosBiblioteca={biblioteca}
              onToggleInstalacion={onToggleInstalacion}
              onRegistrarHoras={onRegistrarHoras}
              ordenes={ordenesUsuario}
              juegosCatalogo={juegos}
              onCompletarOrden={onCompletarOrden}
              onCancelarOrden={onCancelarOrden}
            />
          }
        />
      </Route>

      {/* En esta ruta ademas se requiere tener alguno de esos roles*/}
      <Route
        element={
          <RutaProtegida rolesPermitidos={['Admin', 'Desarrollador']} />
        }
      >
        <Route
          path="/agregar-juego"
          element={<PanelAdmin juegos={juegos} setJuegos={setJuegos} />}
        />
        <Route
          path="/admin"
          element={<Navigate to="/agregar-juego" replace />}
        />
      </Route>
    </Routes>
  );
}
