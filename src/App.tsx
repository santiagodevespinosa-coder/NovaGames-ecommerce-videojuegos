import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { PanelLogin } from './components/auth/PanelLogin';
import { KeycardMintModal } from './components/biblioteca/KeycardMintModal';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { useAuth } from './hooks/useAuth';
import { useBibliotecaUsuario } from './hooks/useBibliotecaUsuario';
import { useCatalogoJuegos } from './hooks/useCatalogoJuegos';
import { AppRoutes } from './routes/AppRoutes';
import type { Juego } from './types';
import { getSfxEnabled, playClick, setSfxEnabled } from './utils/novaAudio';

export function App() {
  // LLamar al hook de contexto useAuth para manejar la sesion en toda la app
  const auth = useAuth();

  // ACLARACION IMPORTANTE: A PARTIR DE ACA SOLO DARLE BOLA A LO QUE TENGA COMENTARIOS
  // LO DEMAS ES SOLO INTERFAZ Y NO IMPORTA.

  const [terminoBusqueda, setTerminoBusqueda] = useState('');
  const [sidebarAbierto, setSidebarAbierto] = useState(false);
  const [auraImageUrl, setAuraImageUrl] = useState<string | undefined>(undefined);
  const [sfxEnabled, setSfxState] = useState(() => getSfxEnabled());
  const [mintedGame, setMintedGame] = useState<Juego | null>(null);
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    mainRef.current?.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  const catalogo = useCatalogoJuegos();
  const bibliotecaUsuario = useBibliotecaUsuario({
    idUsuario: auth.usuarioLogueado?.idUsuario,
    juegos: catalogo.juegos,
    onJuegoComprado: setMintedGame,
  });

  const handleToggleSfx = () => {
    setSfxState((prev) => {
      const next = !prev;
      setSfxEnabled(next);
      if (next) playClick();
      return next;
    });
  };

  return (
    <div className="relative flex min-h-screen nova-grid-bg text-texto-principal font-sans">
      {auraImageUrl && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-0 opacity-[0.14] blur-[110px] bg-cover bg-center transition-all duration-1000 scale-110"
          style={{ backgroundImage: `url(${auraImageUrl})` }}
        />
      )}

      <Sidebar
        isOpen={sidebarAbierto}
        onClose={() => setSidebarAbierto(false)}
        juegosBiblioteca={bibliotecaUsuario.biblioteca}
      />

      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        <Header
          terminoBusqueda={terminoBusqueda}
          onBusquedaChange={setTerminoBusqueda}
          onAbrirMenu={() => setSidebarAbierto(true)}
          sfxEnabled={sfxEnabled}
          onToggleSfx={handleToggleSfx}
        />

        <main ref={mainRef} className="p-4 sm:p-6 lg:p-10 flex-1 box-border overflow-y-auto">
          {catalogo.avisoJuegos && (
            <div className="mb-6 rounded-xl border border-primario/40 bg-primario/10 px-4 py-3 text-sm text-primario">
              {catalogo.avisoJuegos}
            </div>
          )}
          {/*ESTABLECE LAS RUTAS PRINCIPALES DE LA APP Y POR PARAMETRO LE PASAMOS ALGUNOS DATOS Y FUNCIONES*/}
          <AppRoutes
            juegos={catalogo.juegos}
            setJuegos={catalogo.setJuegos}
            generos={catalogo.generos}
            terminoBusqueda={terminoBusqueda}
            cargandoJuegos={catalogo.cargandoJuegos}
            biblioteca={bibliotecaUsuario.biblioteca}
            ordenesUsuario={bibliotecaUsuario.ordenesUsuario}
            juegosEnOrdenPendiente={bibliotecaUsuario.juegosEnOrdenPendiente}
            onActiveGameChange={setAuraImageUrl}
            onToggleInstalacion={bibliotecaUsuario.toggleInstalacion}
            onRegistrarHoras={bibliotecaUsuario.registrarHoras}
            onAgregarAOrden={bibliotecaUsuario.agregarAOrden}
            onCompletarOrden={bibliotecaUsuario.completarOrden}
            onCancelarOrden={bibliotecaUsuario.cancelarOrden}
          />
        </main>

        <Footer />
      </div>

      {/* Si se necesita crear un usuario o iniciar sesion, se muestra este modal */}
      {auth.mostrarModalLogin && (
        <PanelLogin
          initialMode={auth.modoAuthModal}
          onLoginExitoso={auth.iniciarSesion}
          onCerrar={auth.cerrarModalAuth}
        />
      )}

      {mintedGame && (
        <KeycardMintModal
          key={mintedGame.id}
          juego={mintedGame}
          onClose={() => setMintedGame(null)}
        />
      )}
    </div>
  );
}
