import { apiFetch } from './apiClient';
import type {
  ApiMessageResponse,
  CreateJuegoApiDto,
  Juego,
  JuegoApi,
  RawgDetail,
  RawgSearchResult,
} from '../types';
import { calcularPrecioFinal, getGameImageUrl, getGameTrailerUrl } from '../utils/gameImages';

function mapJuegoApiToJuego(api: JuegoApi): Juego {
  return {
    id: api.idJuego,
    titulo: api.titulo,
    descripcion: api.descripcion ?? '',
    precio: calcularPrecioFinal(api.precioBase, api.descuentoPorcentaje),
    precioBase: api.precioBase,
    descuentoPorcentaje: api.descuentoPorcentaje,
    fechaLanzamiento: api.fechaLanzamiento,
    imagenUrl: api.imagenUrl || getGameImageUrl(api.slug, api.titulo),
    trailerUrl: api.trailerUrl || getGameTrailerUrl(api.titulo, api.slug),
    desarrolladorId: api.idDesarrollador ?? 1,
    generos: api.generos ?? [],
  };
}

export const juegosService = {
  async obtenerJuegos(): Promise<Juego[]> {
    const data = await apiFetch<JuegoApi[]>('/juegos');
    return data.map(mapJuegoApiToJuego);
  },

  async crearJuego(juegoDto: CreateJuegoApiDto): Promise<Juego> {
    const response = await apiFetch<ApiMessageResponse<JuegoApi>>('/juegos', {
      method: 'POST',
      body: JSON.stringify(juegoDto),
    });
    return mapJuegoApiToJuego(response.datos);
  },

  async buscarExternos(query: string): Promise<RawgSearchResult[]> {
    return apiFetch<RawgSearchResult[]>(
      `/juegos/externos?q=${encodeURIComponent(query)}`
    );
  },

  async obtenerDetalleExterno(rawgId: number): Promise<RawgDetail> {
    return apiFetch<RawgDetail>(`/juegos/externos/${rawgId}`);
  },
};
