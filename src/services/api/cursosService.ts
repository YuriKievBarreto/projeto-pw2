import type { Curso } from '../../types/curso';
import { apiClient } from './apiClient';

export function listarCursos(signal?: AbortSignal): Promise<Curso[]> {
  return apiClient.request<Curso[]>('/cursos', {
    method: 'GET',
    signal,
  });
}
