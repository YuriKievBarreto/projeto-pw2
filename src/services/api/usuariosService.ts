import type { PaginaAnuncioResumo, TamanhoPagina } from '../../types/anuncio';
import type { AtualizarUsuarioRequest, Perfil, UsuarioLogado } from '../../types/auth';
import { normalizarPaginaAnuncios } from './anunciosService';
import { apiClient } from './apiClient';

export const TAMANHO_PAGINA_PERFIL: TamanhoPagina = 10;

function normalizarTextoOpcional(valor: unknown): string | null {
  return typeof valor === 'string' && valor.trim().length > 0 ? valor.trim() : null;
}

function normalizarFotoUrl(valor: unknown): string | null {
  return typeof valor === 'string' && valor.trim().length > 0 ? valor.trim() : null;
}

export function normalizarPerfil(payload: Perfil): Perfil {
  return {
    id: payload.id,
    nome: typeof payload.nome === 'string' ? payload.nome : '',
    curso: payload.curso ?? null,
    telefone: normalizarTextoOpcional(payload.telefone),
    fotoUrl: normalizarFotoUrl(payload.fotoUrl),
  };
}

/**
 * Normaliza o retorno do usuário autenticado nos PUTs e em GET /usuarios/eu,
 * isolando a Pendência 3 (atualização de auth.usuario sem busca extra).
 */
export function normalizarUsuarioLogado(payload: UsuarioLogado): UsuarioLogado {
  return {
    id: payload.id,
    nome: typeof payload.nome === 'string' ? payload.nome : '',
    email: typeof payload.email === 'string' ? payload.email : '',
    curso: payload.curso ?? null,
    telefone: normalizarTextoOpcional(payload.telefone),
    fotoUrl: normalizarFotoUrl(payload.fotoUrl),
    papel: payload.papel,
  };
}

/**
 * Serializa o corpo de PUT /usuarios/eu, isolando a Pendência 1 (envio de telefone null ao remover).
 */
export function serializarAtualizacaoPerfil(
  dados: AtualizarUsuarioRequest,
): AtualizarUsuarioRequest {
  const telefoneLimpo =
    typeof dados.telefone === 'string' && dados.telefone.trim().length > 0
      ? dados.telefone.trim()
      : null;

  return {
    nome: dados.nome.trim(),
    cursoId: dados.cursoId,
    telefone: telefoneLimpo,
  };
}

/**
 * Serializa o envio multipart de PUT /usuarios/eu/foto, isolando a Pendência 2.
 */
export function montarFormDataFotoPerfil(arquivo: File): FormData {
  const formData = new FormData();
  formData.append('foto', arquivo);
  return formData;
}

export async function buscarMeuPerfil(signal?: AbortSignal): Promise<UsuarioLogado> {
  const resposta = await apiClient.request<UsuarioLogado>('/usuarios/eu', {
    method: 'GET',
    autenticado: true,
    signal,
  });

  return normalizarUsuarioLogado(resposta);
}

export async function buscarPerfilPorId(id: number, signal?: AbortSignal): Promise<Perfil> {
  const resposta = await apiClient.request<Perfil>(`/usuarios/${id}`, {
    method: 'GET',
    autenticado: true,
    signal,
  });

  return normalizarPerfil(resposta);
}

/**
 * Busca a página de anúncios de um estudante (`tamanho` fixo 10),
 * isolando a Pendência 4 sem filtrar anúncios no cliente.
 */
export async function listarAnunciosDoUsuario(
  id: number,
  pagina: number,
  signal?: AbortSignal,
): Promise<PaginaAnuncioResumo> {
  const searchParams = new URLSearchParams({
    pagina: String(pagina),
    tamanho: String(TAMANHO_PAGINA_PERFIL),
  });

  const resposta = await apiClient.request<PaginaAnuncioResumo>(
    `/usuarios/${id}/anuncios?${searchParams.toString()}`,
    {
      method: 'GET',
      autenticado: true,
      signal,
    },
  );

  return normalizarPaginaAnuncios(resposta, pagina, TAMANHO_PAGINA_PERFIL);
}

export async function atualizarMeuPerfil(dados: AtualizarUsuarioRequest): Promise<UsuarioLogado> {
  const resposta = await apiClient.request<UsuarioLogado>('/usuarios/eu', {
    method: 'PUT',
    body: serializarAtualizacaoPerfil(dados),
    autenticado: true,
  });

  return normalizarUsuarioLogado(resposta);
}

export async function atualizarMinhaFoto(arquivo: File): Promise<UsuarioLogado> {
  const resposta = await apiClient.request<UsuarioLogado>('/usuarios/eu/foto', {
    method: 'PUT',
    body: montarFormDataFotoPerfil(arquivo),
    autenticado: true,
  });

  return normalizarUsuarioLogado(resposta);
}
