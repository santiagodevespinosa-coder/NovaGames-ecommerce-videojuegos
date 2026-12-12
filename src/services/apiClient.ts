const API_BASE_URL = '/api';

export const TOKEN_STORAGE_KEY = 'nova_token';
export const USER_STORAGE_KEY = 'nova_usuario_logueado';
export const AUTH_UNAUTHORIZED_EVENT = 'nova:auth-unauthorized';

const HTTP_UNAUTHORIZED = 401;
const HTTP_NO_CONTENT = 204;

interface ApiErrorPayload {
  error?: string;
  mensaje?: string;
  detalle?: string;
}

/*
Abajo, RequestInit es una interfaz nativa de Typescript para identificar
 que "options" tiene los parametros de una solicitud HTTP
Sin RequestInit, no se sabe que es "options", ni que parametros tiene, es una variable mas.

Con RequestInit, podemos saber que "options" tendra las propiedades default 
de una solicitud HTTP como headers, method, body, etc.
*/

export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  const headers = new Headers(options.headers);

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Si la respuesta falla tiramos un error y eliminamos el token.
  if (!response.ok) {
    if (response.status === HTTP_UNAUTHORIZED && token) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT));
    }

    let message = `Error ${response.status}: ${response.statusText}`;
    try {
      const data: ApiErrorPayload = await response.json();
      message = data.error || data.mensaje || message;
    } catch {
      message = `Error ${response.status}: ${response.statusText}`;
    }
    throw new Error(message);
  }

  // Si la respuesta es exitosa pero no tiene contenido, devolvemos undefined.
  // Esto es util para las peticiones delete y update que a veces no devuelven contenido,
  // sino la app creashearia porque pensaria que tiene que devolver algo cuando en realidad no.
  // Ejemplo: edito el nombre de un juego y mando a eso al back, pero el backend no me devuelve nada.
  if (response.status === HTTP_NO_CONTENT) {
    return undefined as T;
  }

  // Y esto es para que en caso que haya una respuesta con body, 
  // por ejemplo de un GET en juegos/1 que, si el objeto existe, si o si me devolvera un juego.
  // T es un atajador de cualquier objeto, ya que Typescript no sabra que objeto es.
  return (await response.json()) as T;
}
