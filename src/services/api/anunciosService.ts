import type {
  AlterarEstadoRequest,
  AnuncioDetalhe,
  EdicaoAnuncioPayload,
  NovoAnuncioPayload,
} from '../../types/anuncio';
import { apiClient } from './apiClient';

/**
 * Normaliza o payload retornado pela API para o detalhe de anúncio,
 * isolando a Pendência 3 (presença e consistência de `anunciante.id`, `fotos` e `preco`).
 */
export function normalizarAnuncioDetalhe(payload: AnuncioDetalhe): AnuncioDetalhe {
  return {
    ...payload,
    preco: typeof payload.preco === 'number' && Number.isFinite(payload.preco) ? payload.preco : null,
    fotos: Array.isArray(payload.fotos) ? payload.fotos : [],
    anunciante: payload.anunciante,
  };
}

/**
 * Serializa os dados de criação para `multipart/form-data`,
 * isolando a Pendência 1 (formato exato do corpo multipart do POST /anuncios).
 */
export function montarFormDataCriacao(dados: NovoAnuncioPayload): FormData {
  const formData = new FormData();

  formData.append('titulo', dados.titulo);
  formData.append('descricao', dados.descricao);
  formData.append('modalidade', dados.modalidade);
  if (dados.modalidade === 'venda' && typeof dados.preco === 'number') {
    formData.append('preco', String(dados.preco));
  }
  formData.append('estadoConservacao', dados.estadoConservacao);
  formData.append('categoriaId', String(dados.categoriaId));
  formData.append('localEntrega', dados.localEntrega);
  formData.append('capaIndice', String(dados.capaIndice));

  for (const arquivo of dados.fotos) {
    formData.append('fotos', arquivo);
  }

  return formData;
}

export async function criarAnuncioApi(dados: NovoAnuncioPayload): Promise<AnuncioDetalhe> {
  const resposta = await apiClient.request<AnuncioDetalhe>('/anuncios', {
    method: 'POST',
    body: montarFormDataCriacao(dados),
    autenticado: true,
  });

  return normalizarAnuncioDetalhe(resposta);
}

export async function buscarAnuncioPorId(
  id: number,
  signal?: AbortSignal,
): Promise<AnuncioDetalhe> {
  const resposta = await apiClient.request<AnuncioDetalhe>(`/anuncios/${id}`, {
    method: 'GET',
    autenticado: true,
    signal,
  });

  return normalizarAnuncioDetalhe(resposta);
}

/**
 * Serializa os dados de edição para `multipart/form-data`,
 * isolando as Pendências 1 e 2 (envio de `fotosMantidas`, `fotos`, `capaId` e `capaIndice` no PUT).
 */
export function montarFormDataEdicao(dados: EdicaoAnuncioPayload): FormData {
  const formData = new FormData();

  formData.append('titulo', dados.titulo);
  formData.append('descricao', dados.descricao);
  formData.append('modalidade', dados.modalidade);
  if (dados.modalidade === 'venda' && typeof dados.preco === 'number') {
    formData.append('preco', String(dados.preco));
  }
  formData.append('estadoConservacao', dados.estadoConservacao);
  formData.append('categoriaId', String(dados.categoriaId));
  formData.append('localEntrega', dados.localEntrega);

  for (const fotoId of dados.fotosMantidas) {
    formData.append('fotosMantidas', String(fotoId));
  }

  for (const arquivo of dados.fotos) {
    formData.append('fotos', arquivo);
  }

  if (typeof dados.capaId === 'number') {
    formData.append('capaId', String(dados.capaId));
  } else if (typeof dados.capaIndice === 'number') {
    formData.append('capaIndice', String(dados.capaIndice));
  }

  return formData;
}

export async function editarAnuncioApi(
  id: number,
  dados: EdicaoAnuncioPayload,
): Promise<AnuncioDetalhe> {
  const resposta = await apiClient.request<AnuncioDetalhe>(`/anuncios/${id}`, {
    method: 'PUT',
    body: montarFormDataEdicao(dados),
    autenticado: true,
  });

  return normalizarAnuncioDetalhe(resposta);
}

export async function alterarEstadoAnuncioApi(
  id: number,
  dados: AlterarEstadoRequest,
): Promise<AnuncioDetalhe> {
  const resposta = await apiClient.request<AnuncioDetalhe>(`/anuncios/${id}/estado`, {
    method: 'PATCH',
    body: dados,
    autenticado: true,
  });

  return normalizarAnuncioDetalhe(resposta);
}
