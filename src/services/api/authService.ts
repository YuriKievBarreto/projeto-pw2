import type { CadastroRequest, LoginRequest, SessaoResposta, UsuarioLogado } from '../../types/auth';
import { apiClient } from './apiClient';

export function cadastrarEstudante(dados: CadastroRequest): Promise<SessaoResposta> {
  return apiClient.request<SessaoResposta>('/auth/cadastro', {
    method: 'POST',
    body: dados,
  });
}

export function autenticarEstudante(dados: LoginRequest): Promise<SessaoResposta> {
  return apiClient.request<SessaoResposta>('/auth/login', {
    method: 'POST',
    body: dados,
    ignorarExpiracaoSessao: true,
  });
}

export function obterUsuarioAtual(): Promise<UsuarioLogado> {
  return apiClient.request<UsuarioLogado>('/usuarios/eu', {
    method: 'GET',
    autenticado: true,
    ignorarExpiracaoSessao: true,
  });
}
