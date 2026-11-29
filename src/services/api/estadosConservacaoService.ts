import type { OpcaoEstadoConservacao } from '../../types/anuncio';
import { apiClient } from './apiClient';

export function listarEstadosConservacao(
  signal?: AbortSignal,
): Promise<OpcaoEstadoConservacao[]> {
  return apiClient.request<OpcaoEstadoConservacao[]>('/estados-conservacao', {
    method: 'GET',
    signal,
  });
}
