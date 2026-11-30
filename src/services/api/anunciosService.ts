import type {
  AlterarEstadoRequest,
  AnuncioDetalhe,
  AnuncioResumo,
  BuscaAnunciosParams,
  EdicaoAnuncioPayload,
  NovoAnuncioPayload,
  PaginaAnuncioResumo,
  TamanhoPagina,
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

/**
 * Converte preço em reais do frontend para a unidade aceita pelos parâmetros de GET /anuncios,
 * isolando a Pendência 2 da verificação contra a API local (reais vs. centavos).
 */
export function converterPrecoParaApi(valorEmReais: number): number {
  return valorEmReais;
}

/**
 * Converte preço devolvido em itens de listagem da API para reais no frontend,
 * isolando a Pendência 2 da verificação contra a API local (reais vs. centavos).
 */
export function converterPrecoDaApi(valorDaApi: unknown): number | null {
  return typeof valorDaApi === 'number' && Number.isFinite(valorDaApi) ? valorDaApi : null;
}

/**
 * Serializa os parâmetros de busca de GET /anuncios,
 * isolando a Pendência 1 (nomes exatos dos parâmetros aceitos pelo backend).
 */
export function montarQueryBuscaAnuncios(params: BuscaAnunciosParams): string {
  const searchParams = new URLSearchParams();
  searchParams.set('modalidade', params.modalidade);

  if (params.categoria && params.categoria.trim().length > 0) {
    searchParams.set('categoria', params.categoria.trim());
  }

  if (params.modalidade === 'venda') {
    if (
      typeof params.precoMin === 'number' &&
      Number.isFinite(params.precoMin) &&
      params.precoMin >= 0
    ) {
      searchParams.set('precoMin', String(converterPrecoParaApi(params.precoMin)));
    }
    if (
      typeof params.precoMax === 'number' &&
      Number.isFinite(params.precoMax) &&
      params.precoMax >= 0
    ) {
      searchParams.set('precoMax', String(converterPrecoParaApi(params.precoMax)));
    }
  }

  const ordemEfetiva = params.modalidade === 'doacao' ? 'data' : params.ordem;
  searchParams.set('ordem', ordemEfetiva);
  searchParams.set('direcao', params.direcao);
  searchParams.set('pagina', String(params.pagina));
  searchParams.set('tamanho', String(params.tamanho));

  return searchParams.toString();
}

/**
 * Normaliza cada item retornado na listagem de anúncios,
 * isolando a Pendência 3 (campos opcionais ou nulos devolvidos em itens[]).
 */
export function normalizarAnuncioResumo(payload: AnuncioResumo): AnuncioResumo {
  const preco = payload.modalidade === 'doacao' ? null : converterPrecoDaApi(payload.preco);
  const capaUrl =
    typeof payload.capaUrl === 'string' && payload.capaUrl.trim().length > 0
      ? payload.capaUrl
      : null;

  return {
    ...payload,
    preco,
    capaUrl,
  };
}

/**
 * Normaliza o envelope paginado `{ itens, pagina, tamanho, total, totalPaginas }`,
 * isolando a Pendência 3 (consistência dos metadados de paginação).
 */
export function normalizarPaginaAnuncios(
  payload: PaginaAnuncioResumo,
  fallbackPagina: number,
  fallbackTamanho: TamanhoPagina,
): PaginaAnuncioResumo {
  const itens = Array.isArray(payload.itens) ? payload.itens.map(normalizarAnuncioResumo) : [];
  const pagina =
    typeof payload.pagina === 'number' && Number.isInteger(payload.pagina) && payload.pagina >= 1
      ? payload.pagina
      : fallbackPagina;
  const tamanho =
    typeof payload.tamanho === 'number' && Number.isInteger(payload.tamanho) && payload.tamanho >= 1
      ? payload.tamanho
      : fallbackTamanho;
  const total =
    typeof payload.total === 'number' && Number.isFinite(payload.total) && payload.total >= 0
      ? payload.total
      : itens.length;
  const totalPaginas =
    typeof payload.totalPaginas === 'number' &&
    Number.isInteger(payload.totalPaginas) &&
    payload.totalPaginas >= 0
      ? payload.totalPaginas
      : total === 0
        ? 0
        : Math.ceil(total / tamanho);

  return {
    itens,
    pagina,
    tamanho,
    total,
    totalPaginas,
  };
}

export async function buscarAnuncios(
  params: BuscaAnunciosParams,
  signal?: AbortSignal,
): Promise<PaginaAnuncioResumo> {
  const query = montarQueryBuscaAnuncios(params);
  const resposta = await apiClient.request<PaginaAnuncioResumo>(`/anuncios?${query}`, {
    method: 'GET',
    autenticado: true,
    signal,
  });

  return normalizarPaginaAnuncios(resposta, params.pagina, params.tamanho);
}
