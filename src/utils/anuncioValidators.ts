import type {
  AnuncioDetalhe,
  EstadoAnuncio,
  EstadoConservacaoValor,
  ModalidadeAnuncio,
} from '../types/anuncio';
import type { UsuarioLogado } from '../types/auth';

/**
 * Constantes centralizadas de validação do anúncio (isola a Pendência 5 para ajuste único).
 */
export const ANUNCIO_LIMITES = {
  tituloMax: 100,
  descricaoMax: 2000,
  localEntregaMax: 200,
  fotosMin: 1,
  fotosMax: 10,
  fotoMaxBytes: 5 * 1024 * 1024,
} as const;

export const FOTO_TIPOS_ACEITOS = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const FOTO_ACCEPT_ATTR = 'image/jpeg,image/png,image/webp';

export interface AnuncioFormValores {
  titulo: string;
  descricao: string;
  modalidade: ModalidadeAnuncio;
  preco: string;
  estadoConservacao: string;
  categoriaId: string;
  localEntrega: string;
}

export interface FotoExistenteItem {
  chaveLocal: string;
  origem: 'existente';
  id: number;
  urlPreview: string;
  capa: boolean;
}

export interface FotoNovaItem {
  chaveLocal: string;
  origem: 'nova';
  arquivo: File;
  urlPreview: string;
  capa: boolean;
}

export type FotoGerenciavel = FotoExistenteItem | FotoNovaItem;

export type CampoAnuncioForm = keyof AnuncioFormValores | 'fotos';
export type ErrosAnuncioForm = Partial<Record<CampoAnuncioForm, string>>;

const ESTADOS_VENDA: Array<{ valor: EstadoAnuncio; rotulo: string }> = [
  { valor: 'ativo', rotulo: 'Ativo' },
  { valor: 'pausado', rotulo: 'Pausado' },
  { valor: 'reservado', rotulo: 'Reservado' },
  { valor: 'vendido', rotulo: 'Vendido' },
];

const ESTADOS_DOACAO: Array<{ valor: EstadoAnuncio; rotulo: string }> = [
  { valor: 'ativo', rotulo: 'Ativo' },
  { valor: 'pausado', rotulo: 'Pausado' },
  { valor: 'reservado', rotulo: 'Reservado' },
  { valor: 'concluido', rotulo: 'Concluído' },
];

const ROTULOS_ESTADO: Record<EstadoAnuncio, string> = {
  ativo: 'Ativo',
  pausado: 'Pausado',
  reservado: 'Reservado',
  vendido: 'Vendido',
  concluido: 'Concluído',
};

const ROTULOS_MODALIDADE: Record<ModalidadeAnuncio, string> = {
  venda: 'Venda',
  doacao: 'Doação',
};

const FORMATADOR_BRL = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

/**
 * Converte texto de preço digitado pelo estudante (ex.: "80", "80,50", "1.250,90")
 * para número em reais com até 2 casas decimais. Retorna `null` se inválido.
 */
export function parsePrecoReais(valorTexto: string): number | null {
  const limpo = valorTexto.trim().replace(/^R\$\s*/i, '').replace(/\s+/g, '');
  if (limpo.length === 0) {
    return null;
  }

  let normalizado = limpo;
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(limpo)) {
    normalizado = limpo.replace(/\./g, '').replace(',', '.');
  } else if (/^\d+(,\d{1,2})?$/.test(limpo)) {
    normalizado = limpo.replace(',', '.');
  } else if (!/^\d+(\.\d{1,2})?$/.test(limpo)) {
    return null;
  }

  const numero = Number(normalizado);
  if (!Number.isFinite(numero)) {
    return null;
  }

  return Math.round(numero * 100) / 100;
}

export function formatarPrecoBRL(preco: number): string {
  return FORMATADOR_BRL.format(preco);
}

export function formatarPrecoParaInput(preco: number | null): string {
  if (preco === null || !Number.isFinite(preco)) {
    return '';
  }
  return preco.toFixed(2).replace('.', ',');
}

export function validarArquivoFoto(arquivo: File): string | null {
  const tipoAceito = FOTO_TIPOS_ACEITOS.some((tipo) => tipo === arquivo.type);
  if (!tipoAceito) {
    return `O arquivo "${arquivo.name}" deve estar no formato JPEG, PNG ou WebP.`;
  }

  if (arquivo.size > ANUNCIO_LIMITES.fotoMaxBytes) {
    return `A foto "${arquivo.name}" ultrapassa o limite máximo de 5 MB.`;
  }

  return null;
}

export interface ValidarAnuncioOpcoes {
  categoriasIdsValidos?: number[];
  estadosConservacaoValidos?: EstadoConservacaoValor[] | string[];
}

export function validarAnuncioForm(
  valores: AnuncioFormValores,
  fotos: FotoGerenciavel[],
  opcoes: ValidarAnuncioOpcoes = {},
): ErrosAnuncioForm {
  const erros: ErrosAnuncioForm = {};

  const tituloLimpo = valores.titulo.trim();
  if (tituloLimpo.length === 0) {
    erros.titulo = 'Informe o título do anúncio.';
  } else if (tituloLimpo.length > ANUNCIO_LIMITES.tituloMax) {
    erros.titulo = `O título deve ter no máximo ${ANUNCIO_LIMITES.tituloMax} caracteres.`;
  }

  const descricaoLimpa = valores.descricao.trim();
  if (descricaoLimpa.length === 0) {
    erros.descricao = 'Informe a descrição do item.';
  } else if (descricaoLimpa.length > ANUNCIO_LIMITES.descricaoMax) {
    erros.descricao = `A descrição deve ter no máximo ${ANUNCIO_LIMITES.descricaoMax} caracteres.`;
  }

  if (valores.modalidade !== 'venda' && valores.modalidade !== 'doacao') {
    erros.modalidade = 'Selecione uma modalidade válida.';
  }

  if (valores.modalidade === 'venda') {
    if (valores.preco.trim().length === 0) {
      erros.preco = 'Informe o preço do item.';
    } else {
      const precoNumero = parsePrecoReais(valores.preco);
      if (precoNumero === null || precoNumero <= 0) {
        erros.preco = 'Informe um preço válido maior que zero.';
      }
    }
  }

  const estadoConservacaoLimpo = valores.estadoConservacao.trim();
  if (estadoConservacaoLimpo.length === 0) {
    erros.estadoConservacao = 'Selecione o estado de conservação.';
  } else if (
    opcoes.estadosConservacaoValidos &&
    opcoes.estadosConservacaoValidos.length > 0 &&
    !opcoes.estadosConservacaoValidos.some((valor) => valor === estadoConservacaoLimpo)
  ) {
    erros.estadoConservacao = 'Selecione um estado de conservação válido.';
  }

  const categoriaIdNumero = Number(valores.categoriaId);
  if (
    valores.categoriaId.trim().length === 0 ||
    !Number.isInteger(categoriaIdNumero) ||
    categoriaIdNumero <= 0
  ) {
    erros.categoriaId = 'Selecione a categoria do anúncio.';
  } else if (
    opcoes.categoriasIdsValidos &&
    opcoes.categoriasIdsValidos.length > 0 &&
    !opcoes.categoriasIdsValidos.includes(categoriaIdNumero)
  ) {
    erros.categoriaId = 'Selecione uma categoria válida.';
  }

  const localLimpo = valores.localEntrega.trim();
  if (localLimpo.length === 0) {
    erros.localEntrega = 'Informe o local de entrega no campus.';
  } else if (localLimpo.length > ANUNCIO_LIMITES.localEntregaMax) {
    erros.localEntrega = `O local de entrega deve ter no máximo ${ANUNCIO_LIMITES.localEntregaMax} caracteres.`;
  }

  if (fotos.length < ANUNCIO_LIMITES.fotosMin) {
    erros.fotos = 'Adicione pelo menos 1 foto do item.';
  } else if (fotos.length > ANUNCIO_LIMITES.fotosMax) {
    erros.fotos = `Você pode enviar no máximo ${ANUNCIO_LIMITES.fotosMax} fotos.`;
  } else {
    for (const foto of fotos) {
      if (foto.origem === 'nova') {
        const erroArquivo = validarArquivoFoto(foto.arquivo);
        if (erroArquivo) {
          erros.fotos = erroArquivo;
          break;
        }
      }
    }
  }

  return erros;
}

export function obterEstadosPorModalidade(
  modalidade: ModalidadeAnuncio,
): Array<{ valor: EstadoAnuncio; rotulo: string }> {
  return modalidade === 'venda' ? ESTADOS_VENDA : ESTADOS_DOACAO;
}

export function obterRotuloEstado(estado: EstadoAnuncio): string {
  return ROTULOS_ESTADO[estado];
}

export function obterRotuloModalidade(modalidade: ModalidadeAnuncio): string {
  return ROTULOS_MODALIDADE[modalidade];
}

export function ehAnuncianteDono(
  anuncio: Pick<AnuncioDetalhe, 'anunciante'> | null | undefined,
  usuario: Pick<UsuarioLogado, 'id'> | null | undefined,
): boolean {
  if (!anuncio || !usuario) {
    return false;
  }

  const anuncianteId = anuncio.anunciante?.id;
  return typeof anuncianteId === 'number' && Number.isFinite(anuncianteId) && anuncianteId === usuario.id;
}

export function parseIdAnuncioParam(rawId: string | undefined): number | null {
  if (!rawId || !/^\d+$/.test(rawId)) {
    return null;
  }

  const parsed = Number(rawId);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return null;
  }

  return parsed;
}
