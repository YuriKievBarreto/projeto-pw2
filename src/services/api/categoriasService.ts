import type { Categoria } from '../../types/anuncio';
import { apiClient } from './apiClient';

export function listarCategorias(signal?: AbortSignal): Promise<Categoria[]> {
  return apiClient.request<Categoria[]>('/categorias', {
    method: 'GET',
    signal,
  });
}
