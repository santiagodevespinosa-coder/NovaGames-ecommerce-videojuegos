import { apiFetch } from './apiClient';
import type { Genero } from '../types';

export const generosService = {
  async obtenerGeneros(): Promise<Genero[]> {
    return apiFetch<Genero[]>('/generos');
  },
};
