import type {
  DirecaoBusca,
  EstadoConservacaoValor,
  ModalidadeAnuncio,
  OrdemBusca,
  TamanhoPagina,
} from '../types/anuncio';
import { parsePrecoReais } from './anuncioValidators';

export const TAMANHOS_PAGINA_ACEITOS: readonly TamanhoPagina[] = [5, 10, 25, 50] as const;
export const TAMANHO_PAGINA_PADRAO: TamanhoPagina = 10;
export const PAGINA_PADRAO = 1;

const CHAVES_BUSCA_CONHECIDAS = new Set([
  'categoria',
  'precoMin',
  'precoMax',
  'ordem',
  'direcao',
  'pagina',
  'tamanho',
]);

const ROTULOS_ESTADO_CONSERVACAO: Record<EstadoConservacaoValor, string> = {
  novo: 'Novo',
  seminovo: 'Seminovo',
  usado: 'Usado',
};

const FORMATADOR_DATA_PTBR = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
});

export interface CriteriosBuscaNormalizados {
  modalidade: ModalidadeAnuncio;
  categoria: string | null;
  precoMin: number | null;
  precoMax: number | null;
  ordem: OrdemBusca;
  direcao: DirecaoBusca;
  pagina: number;
  tamanho: TamanhoPagina;
}

export interface ResultadoParseBuscaUrl {
  criterios: CriteriosBuscaNormalizados;
  precisaSubstituirUrl: boolean;
  searchParamsNormalizados: URLSearchParams;
  faixaPrecoInvertida: boolean;
}

export function obterDirecaoPadrao(ordem: OrdemBusca): DirecaoBusca {
  return ordem === 'preco' ? 'asc' : 'desc';
}

function isTamanhoValido(valor: number): valor is TamanhoPagina {
  return TAMANHOS_PAGINA_ACEITOS.some((aceito) => aceito === valor);
}

/**
 * Serializa critérios normalizados para URLSearchParams omitindo padrões redundantes
 * e descartando parâmetros de preço em doações.
 */
export function criarSearchParamsBusca(criterios: CriteriosBuscaNormalizados): URLSearchParams {
  const params = new URLSearchParams();

  if (criterios.categoria && criterios.categoria.trim().length > 0) {
    params.set('categoria', criterios.categoria.trim());
  }

  if (criterios.modalidade === 'venda') {
    if (criterios.precoMin !== null && Number.isFinite(criterios.precoMin) && criterios.precoMin >= 0) {
      params.set('precoMin', String(criterios.precoMin));
    }
    if (criterios.precoMax !== null && Number.isFinite(criterios.precoMax) && criterios.precoMax >= 0) {
      params.set('precoMax', String(criterios.precoMax));
    }
  }

  const ordemEfetiva: OrdemBusca = criterios.modalidade === 'doacao' ? 'data' : criterios.ordem;
  const direcaoPadraoData = obterDirecaoPadrao('data');
  if (ordemEfetiva !== 'data' || criterios.direcao !== direcaoPadraoData) {
    params.set('ordem', ordemEfetiva);
    params.set('direcao', criterios.direcao);
  }

  if (Number.isInteger(criterios.pagina) && criterios.pagina > PAGINA_PADRAO) {
    params.set('pagina', String(criterios.pagina));
  }

  if (isTamanhoValido(criterios.tamanho) && criterios.tamanho !== TAMANHO_PAGINA_PADRAO) {
    params.set('tamanho', String(criterios.tamanho));
  }

  return params;
}

/**
 * Interpreta e normaliza os query params da URL de busca de forma pura e idempotente,
 * sinalizando quando a URL deve ser substituída (`replace`) sem poluir o histórico.
 */
export function parseBuscaUrl(
  searchParams: URLSearchParams,
  modalidade: ModalidadeAnuncio,
): ResultadoParseBuscaUrl {
  let precisaSubstituirUrl = false;
  const chavesVistas = new Set<string>();

  for (const chave of searchParams.keys()) {
    if (!CHAVES_BUSCA_CONHECIDAS.has(chave) || chavesVistas.has(chave)) {
      precisaSubstituirUrl = true;
    }
    chavesVistas.add(chave);
  }

  // Categoria
  let categoria: string | null = null;
  if (searchParams.has('categoria')) {
    const rawCategoria = searchParams.get('categoria') ?? '';
    const limpa = rawCategoria.trim();
    if (limpa.length === 0) {
      precisaSubstituirUrl = true;
    } else {
      categoria = limpa;
      if (limpa !== rawCategoria) {
        precisaSubstituirUrl = true;
      }
    }
  }

  // Faixa de preço (exclusiva de vendas)
  let precoMin: number | null = null;
  let precoMax: number | null = null;

  if (searchParams.has('precoMin')) {
    if (modalidade === 'doacao') {
      precisaSubstituirUrl = true;
    } else {
      const rawMin = (searchParams.get('precoMin') ?? '').trim();
      const parsedMin = parsePrecoReais(rawMin);
      if (parsedMin === null || parsedMin < 0) {
        precisaSubstituirUrl = true;
      } else {
        precoMin = parsedMin;
        if (String(parsedMin) !== rawMin) {
          precisaSubstituirUrl = true;
        }
      }
    }
  }

  if (searchParams.has('precoMax')) {
    if (modalidade === 'doacao') {
      precisaSubstituirUrl = true;
    } else {
      const rawMax = (searchParams.get('precoMax') ?? '').trim();
      const parsedMax = parsePrecoReais(rawMax);
      if (parsedMax === null || parsedMax < 0) {
        precisaSubstituirUrl = true;
      } else {
        precoMax = parsedMax;
        if (String(parsedMax) !== rawMax) {
          precisaSubstituirUrl = true;
        }
      }
    }
  }

  // Ordenação
  let ordem: OrdemBusca = 'data';
  if (searchParams.has('ordem')) {
    const rawOrdem = (searchParams.get('ordem') ?? '').trim();
    if (modalidade === 'venda' && (rawOrdem === 'data' || rawOrdem === 'preco')) {
      ordem = rawOrdem;
    } else if (modalidade === 'doacao' && rawOrdem === 'data') {
      ordem = 'data';
    } else {
      precisaSubstituirUrl = true;
    }
  }

  // Direção (padrão depende de ordem)
  let direcao: DirecaoBusca = obterDirecaoPadrao(ordem);
  if (searchParams.has('direcao')) {
    const rawDirecao = (searchParams.get('direcao') ?? '').trim();
    if (rawDirecao === 'asc' || rawDirecao === 'desc') {
      direcao = rawDirecao;
    } else {
      precisaSubstituirUrl = true;
    }
  }

  // Página
  let pagina = PAGINA_PADRAO;
  if (searchParams.has('pagina')) {
    const rawPagina = (searchParams.get('pagina') ?? '').trim();
    if (/^[1-9]\d*$/.test(rawPagina)) {
      const parsedPagina = Number(rawPagina);
      if (Number.isSafeInteger(parsedPagina) && parsedPagina >= 1) {
        pagina = parsedPagina;
      } else {
        precisaSubstituirUrl = true;
      }
    } else {
      precisaSubstituirUrl = true;
    }
  }

  // Tamanho da página
  let tamanho: TamanhoPagina = TAMANHO_PAGINA_PADRAO;
  if (searchParams.has('tamanho')) {
    const rawTamanho = (searchParams.get('tamanho') ?? '').trim();
    if (/^\d+$/.test(rawTamanho)) {
      const parsedTamanho = Number(rawTamanho);
      if (isTamanhoValido(parsedTamanho)) {
        tamanho = parsedTamanho;
      } else {
        precisaSubstituirUrl = true;
      }
    } else {
      precisaSubstituirUrl = true;
    }
  }

  const criterios: CriteriosBuscaNormalizados = {
    modalidade,
    categoria,
    precoMin,
    precoMax,
    ordem,
    direcao,
    pagina,
    tamanho,
  };

  const faixaPrecoInvertida =
    modalidade === 'venda' && precoMin !== null && precoMax !== null && precoMin > precoMax;

  return {
    criterios,
    precisaSubstituirUrl,
    searchParamsNormalizados: criarSearchParamsBusca(criterios),
    faixaPrecoInvertida,
  };
}

/**
 * Remove categoria e faixa de preço voltando à página 1, preservando ordenação e tamanho.
 */
export function limparFiltrosSearchParams(
  criteriosAtuais: CriteriosBuscaNormalizados,
): URLSearchParams {
  return criarSearchParamsBusca({
    ...criteriosAtuais,
    categoria: null,
    precoMin: null,
    precoMax: null,
    pagina: PAGINA_PADRAO,
  });
}

export function obterRotuloEstadoConservacao(estado: EstadoConservacaoValor): string {
  return ROTULOS_ESTADO_CONSERVACAO[estado];
}

export function formatarDataPublicacaoPTBR(isoDate: string): string {
  const data = new Date(isoDate);
  if (Number.isNaN(data.getTime())) {
    return isoDate;
  }

  return FORMATADOR_DATA_PTBR.format(data);
}

export function formatarNumeroParaCampoBusca(valor: number | null): string {
  if (valor === null || !Number.isFinite(valor)) {
    return '';
  }

  if (Number.isInteger(valor)) {
    return String(valor);
  }

  return valor.toFixed(2).replace('.', ',');
}
