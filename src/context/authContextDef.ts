import { createContext } from 'react';
import type { Usuario } from '../types';


// Interfaz para definir que habrá en AutoContext.tsx
export interface AuthContextValue {
  usuarioLogueado: Usuario | null;
  mostrarModalLogin: boolean;
  modoAuthModal: 'login' | 'register';
  abrirModalAuth: (modo?: 'login' | 'register') => void;
  cerrarModalAuth: () => void;
  iniciarSesion: (usuario: Usuario) => void;
  cerrarSesion: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
