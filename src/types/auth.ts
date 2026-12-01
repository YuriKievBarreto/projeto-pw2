import type { ApiError } from './api';
import type { Curso } from './curso';

export type PapelUsuario = 'estudante' | 'administrador';

export interface UsuarioLogado {
  id: number;
  nome: string;
  email: string;
  curso: Curso | null;
  telefone: string | null;
  fotoUrl: string | null;
  papel: PapelUsuario;
}

export interface SessaoResposta {
  token: string;
  expiraEm: string;
  usuario: UsuarioLogado;
}

export interface CadastroRequest {
  nome: string;
  email: string;
  senha: string;
  cursoId: number;
  telefone?: string | null;
}

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface Perfil {
  id: number;
  nome: string;
  curso: Curso | null;
  telefone: string | null;
  fotoUrl: string | null;
}

export interface AtualizarUsuarioRequest {
  nome: string;
  cursoId: number;
  telefone?: string | null;
}

export type StatusAssincrono = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface AuthState {
  usuario: UsuarioLogado | null;
  token: string | null;
  expiraEm: string | null;
  statusRestauracao: StatusAssincrono;
  statusRequisicao: StatusAssincrono;
  erro: ApiError | null;
  avisoSessaoExpirada: string | null;
  statusAtualizacaoPerfil: StatusAssincrono;
  erroAtualizacaoPerfil: ApiError | null;
  statusAtualizacaoFoto: StatusAssincrono;
  erroAtualizacaoFoto: ApiError | null;
}
