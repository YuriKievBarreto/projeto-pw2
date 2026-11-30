import type { ApiError } from './api';
import type { StatusAssincrono } from './auth';
import type { Curso } from './curso';

export interface Categoria {
  id: number;
  nome: string;
  slug: string;
}

export type EstadoConservacaoValor = 'novo' | 'seminovo' | 'usado';

export interface OpcaoEstadoConservacao {
  valor: EstadoConservacaoValor;
  rotulo: string;
}

export type ModalidadeAnuncio = 'venda' | 'doacao';

export type EstadoAnuncioVenda = 'ativo' | 'pausado' | 'reservado' | 'vendido';
export type EstadoAnuncioDoacao = 'ativo' | 'pausado' | 'reservado' | 'concluido';
export type EstadoAnuncio = EstadoAnuncioVenda | EstadoAnuncioDoacao;

export interface FotoAnuncio {
  id: number;
  url: string;
  capa: boolean;
}

export interface PerfilAnunciante {
  id: number;
  nome: string;
  curso: Curso | null;
  telefone: string | null;
  fotoUrl: string | null;
}

export interface AnuncioDetalhe {
  id: number;
  titulo: string;
  descricao: string;
  modalidade: ModalidadeAnuncio;
  preco: number | null;
  estado: EstadoAnuncio;
  estadoConservacao: EstadoConservacaoValor;
  categoria: Categoria;
  localEntrega: string;
  capaUrl: string;
  fotos: FotoAnuncio[];
  anunciante: PerfilAnunciante;
  publicadoEm: string;
  atualizadoEm: string;
}

export interface NovoAnuncioPayload {
  titulo: string;
  descricao: string;
  modalidade: ModalidadeAnuncio;
  preco?: number | null;
  estadoConservacao: EstadoConservacaoValor;
  categoriaId: number;
  localEntrega: string;
  fotos: File[];
  capaIndice: number;
}

export interface EdicaoAnuncioPayload {
  titulo: string;
  descricao: string;
  modalidade: ModalidadeAnuncio;
  preco?: number | null;
  estadoConservacao: EstadoConservacaoValor;
  categoriaId: number;
  localEntrega: string;
  fotosMantidas: number[];
  fotos: File[];
  capaId?: number;
  capaIndice?: number;
}

export interface AlterarEstadoRequest {
  estado: EstadoAnuncio;
}

export interface AnuncianteResumo {
  id: number;
  nome: string;
}

export interface AnuncioResumo {
  id: number;
  titulo: string;
  modalidade: ModalidadeAnuncio;
  preco: number | null;
  estado: EstadoAnuncio;
  estadoConservacao: EstadoConservacaoValor;
  categoria: Categoria;
  capaUrl: string | null;
  anunciante: AnuncianteResumo;
  publicadoEm: string;
}

export interface PaginaAnuncioResumo {
  itens: AnuncioResumo[];
  pagina: number;
  tamanho: number;
  total: number;
  totalPaginas: number;
}

export type OrdemBusca = 'data' | 'preco';
export type DirecaoBusca = 'asc' | 'desc';
export type TamanhoPagina = 5 | 10 | 25 | 50;

export interface BuscaAnunciosParams {
  modalidade: ModalidadeAnuncio;
  categoria?: string;
  precoMin?: number;
  precoMax?: number;
  ordem: OrdemBusca;
  direcao: DirecaoBusca;
  pagina: number;
  tamanho: TamanhoPagina;
}

export interface AnunciosState {
  anuncioAtual: AnuncioDetalhe | null;
  statusBusca: StatusAssincrono;
  erroBusca: ApiError | null;
  naoEncontrado: boolean;
  statusSalvamento: StatusAssincrono;
  erroSalvamento: ApiError | null;
  statusAlteracaoEstado: StatusAssincrono;
  erroAlteracaoEstado: ApiError | null;
}
