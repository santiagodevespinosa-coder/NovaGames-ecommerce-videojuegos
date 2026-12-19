export interface Juego {
  id: number;
  titulo: string;
  descripcion: string;
  precio: number;
  precioBase?: number;
  descuentoPorcentaje?: number;
  fechaLanzamiento?: string | null;
  imagenUrl?: string;
  trailerUrl?: string;
  desarrolladorId: number;
  generos?: Genero[];
}

type TipoUsuario = 'Cliente' | 'Desarrollador' | 'Admin';

export interface Usuario {
  idUsuario: number;
  nombreUsuario: string;
  email: string;
  tipoUsuario: TipoUsuario;
  idEmpresa: number | null;
  fechaRegistro: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  nombreUsuario: string;
  email: string;
  password: string;
  tipoUsuario?: TipoUsuario;
  idEmpresa?: number | null;
}

export interface AuthDatos {
  token: string;
  usuario: Usuario;
}

export interface ApiMessageResponse<T> {
  mensaje: string;
  datos: T;
}

export interface JuegoApi {
  idJuego: number;
  titulo: string;
  slug: string;
  descripcion: string | null;
  precioBase: number;
  descuentoPorcentaje: number;
  fechaLanzamiento: string | null;
  idDesarrollador: number | null;
  idEditor: number | null;
  imagenUrl: string | null;
  trailerUrl: string | null;
  generos?: Genero[];
}

export interface CreateJuegoApiDto {
  titulo: string;
  slug: string;
  descripcion?: string | null;
  precioBase: number;
  descuentoPorcentaje: number;
  fechaLanzamiento?: string | null;
  idDesarrollador?: number | null;
  idEditor?: number | null;
  imagenUrl?: string | null;
  trailerUrl?: string | null;
}

export interface BibliotecaItem {
  idUsuario: number;
  idJuego: number;
  fechaAdquisicion: string;
  horasJugadas: number;
}

interface CreateDetalleOrdenDto {
  idJuego: number;
  precioComprado: number;
}

export interface CreateOrdenDto {
  idUsuario: number;
  metodoPago?: string | null;
  detalles: CreateDetalleOrdenDto[];
}

interface DetalleOrdenResponse {
  idDetalle: number;
  idJuego: number;
  precioComprado: number;
}

export interface OrdenResponse {
  idOrden: number;
  idUsuario: number;
  montoTotal: number;
  estado: 'Pendiente' | 'Completado' | 'Reembolsado';
  metodoPago: string | null;
  fechaCreacion: string;
  detalles: DetalleOrdenResponse[];
}

export interface Genero {
  idGenero: number;
  nombre: string;
}

export interface Resena {
  idResena: number;
  idUsuario: number;
  idJuego: number;
  recomendado: boolean;
  comentario: string;
  fechaPublicacion: string;
  nombreUsuario?: string | null;
}

export interface RawgSearchResult {
  rawgId: number;
  titulo: string;
  slug: string;
  imagenUrl: string | null;
  fechaLanzamiento: string | null;
  generos: string[];
}

export interface RawgDetail extends RawgSearchResult {
  descripcion: string | null;
}
