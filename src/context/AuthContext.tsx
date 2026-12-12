import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AUTH_UNAUTHORIZED_EVENT, TOKEN_STORAGE_KEY } from '../services/apiClient';
import { authService } from '../services/authService';
import type { Usuario } from '../types';
import { gestorCache } from '../utils/gestorCache';
import { isTokenExpired } from '../utils/jwt';
import { AuthContext } from './authContextDef';

function getInitialUser(): Usuario | null {
  // Agarramos el token del localStorage
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);

  // Si no hay token, o el token expiro llamamos a logout para limpiar
  // los tokens y cancelar la funcion con return null;
  if (!token || isTokenExpired(token)) {
    authService.logout();
    return null;
  }

  // Si funciona agarramos el usuario completo del navegador
  return authService.getStoredUser();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuarioLogueado, setUsuarioLogueado] = useState<Usuario | null>(
    getInitialUser
  );
  const [mostrarModalLogin, setMostrarModalLogin] = useState(false);

  // El estado sera login o register. Por default login
  const [modoAuthModal, setModoAuthModal] = useState<'login' | 'register'>('login');

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token || isTokenExpired(token)) return;

    let ignore = false;

    authService
      .getMe()
      .then((usuario) => {
        if (!ignore) {
          setUsuarioLogueado(usuario);
        }
      })
      .catch(() => {
        if (!ignore) {
          authService.logout();
          setUsuarioLogueado(null);
        }
      });

    return () => {
      ignore = true;
    };

    // La variable "ignore" es para no actualizar el estado del componente si este se desmonta
    // en cualquiera de las etapas del fetch a getMe()
  }, []);

  // Cuando se ejecuta este efecto se crea un evento que ocurrirá cada que un usuario
  // intente realizar una peticion no autorizada. Si esto ocurre se cerrara la sesion del usuario.
  // Por ejemplo mirar tus compras si no estas logeado o el token expiro.
  useEffect(() => {
    const handleUnauthorized = () => {
      gestorCache.purgarTodo();
      setUsuarioLogueado(null);
    };
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);

    // El return de abajo solo se ejecuta cuando se desmonta el componente, por ejemplo
    // si el usuario cierra la pestaña, o si este efecto se volviera a llamar.
    // De lo contrario, habria una fuga de memoria y se generarian tantos eventos AUTH_UNAUTHORIZED_EVENT
    // como veces que este efecto se ejecutara.
    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, []);

  const abrirModalAuth = useCallback((modo: 'login' | 'register' = 'login') => {
    setModoAuthModal(modo);
    setMostrarModalLogin(true);
  }, []);

  const cerrarModalAuth = useCallback(() => {
    setMostrarModalLogin(false);
  }, []);

  const iniciarSesion = useCallback((usuario: Usuario) => {
    setUsuarioLogueado(usuario);
    setMostrarModalLogin(false);
  }, []);

  const cerrarSesion = useCallback(() => {
    authService.logout();
    gestorCache.purgarTodo();
    setUsuarioLogueado(null);
  }, []);

  // useCallback guarda las funciones en cache para que no se generen de nuevo si un componente
  // sufre un re-renderizado, total las funciones siempre son las mismas y hacen lo mismo
  // Va de la mano con useMemo.


  // useMemo guarda el objeto value en caché para mantener la misma referencia en memoria.
  // Si AuthProvider se re-renderiza por culpa de un componente padre sin que cambien los datos
  // de autenticación, evita que se re-rendericen innecesariamente todos los componentes que usan este contexto.

  // MUY PROBABLEMENTE SEA MEJOR QUE ESTUDIEN QUE HACE USEMEMO Y USECALLBACK EXACTAMENTE
  const value = useMemo(
    () => ({
      usuarioLogueado,
      mostrarModalLogin,
      modoAuthModal,
      abrirModalAuth,
      cerrarModalAuth,
      iniciarSesion,
      cerrarSesion,
    }),
    [
      usuarioLogueado,
      mostrarModalLogin,
      modoAuthModal,
      abrirModalAuth,
      cerrarModalAuth,
      iniciarSesion,
      cerrarSesion,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
