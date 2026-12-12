import { apiFetch, TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from './apiClient';
import type {
  ApiMessageResponse,
  AuthDatos,
  LoginRequest,
  RegisterRequest,
  Usuario,
} from '../types';

function saveSession(datos: AuthDatos): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, datos.token);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(datos.usuario));
}

// Refererirse a los tipos como LoginRequest o RegisterRequest, etc,
// en index.ts en la carpeta types si quieren ver que tiene.
export const authService = {
  async login(dto: LoginRequest): Promise<AuthDatos> {
    const response = await apiFetch<ApiMessageResponse<AuthDatos>>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
    saveSession(response.datos);
    return response.datos;
  },

  async signup(dto: RegisterRequest): Promise<AuthDatos> {
    const response = await apiFetch<ApiMessageResponse<AuthDatos>>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
    saveSession(response.datos);
    return response.datos;
  },

  // Limpiamos los tokens al salir
  logout(): void {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  },

  // Para obtener el usuario actual con los datos que existen
  // EN LA BASE DE DATOS y sobreescribe los datos del navegador
  async getMe(): Promise<Usuario> {
    const usuario = await apiFetch<Usuario>('/auth/me');
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(usuario));
    return usuario;
  },

  // Para obtener el usuario actual con los datos que existen
  // EN EL NAVEGADOR, no sobreescribe los datos de la base de datos, ni hace consultas
  getStoredUser(): Usuario | null {
    const userKeyStorage = localStorage.getItem(USER_STORAGE_KEY);
    if (!userKeyStorage) return null;

    try {
      const parsed = JSON.parse(userKeyStorage) as Usuario;
      if (parsed && typeof parsed.idUsuario === 'number') {
        return parsed;
      }
      return null;
    } catch {
      localStorage.removeItem(USER_STORAGE_KEY);
      return null;
    }
  },
};
