import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { buscarAnuncios } from '../services/api/anunciosService';
import type { BuscaAnunciosParams, PaginaAnuncioResumo } from '../types/anuncio';
import type { ApiError } from '../types/api';
import type { CriteriosBuscaNormalizados } from '../utils/buscaAnunciosUrl';

export interface UseBuscaAnunciosState {
  resultado: PaginaAnuncioResumo | null;
  carregandoInicial: boolean;
  atualizando: boolean;
  erro: ApiError | null;
  recarregar: () => void;
}

interface UseBuscaAnunciosOptions {
  onAjustarPaginaForaDoLimite: (pagina: number) => void;
  habilitada?: boolean;
}

interface Consulta {
  params: BuscaAnunciosParams;
  habilitada: boolean;
  tentativa: number;
}

interface BuscaConcluida {
  consulta: Consulta;
  resultado: PaginaAnuncioResumo | null;
  erro: ApiError | null;
}

function isApiError(falha: unknown): falha is ApiError {
  return (
    typeof falha === 'object' &&
    falha !== null &&
    'status' in falha &&
    typeof falha.status === 'number' &&
    'mensagem' in falha &&
    typeof falha.mensagem === 'string'
  );
}

export function useBuscaAnuncios(
  { modalidade, categoria, precoMin, precoMax, ordem, direcao, pagina, tamanho }: CriteriosBuscaNormalizados,
  { onAjustarPaginaForaDoLimite, habilitada = true }: UseBuscaAnunciosOptions,
): UseBuscaAnunciosState {
  const [tentativa, setTentativa] = useState(0);
  const [buscaConcluida, setBuscaConcluida] = useState<BuscaConcluida | null>(null);
  const requestIdRef = useRef(0);

  const faixaInvertida = modalidade === 'venda' && precoMin !== null && precoMax !== null && precoMin > precoMax;
  const deveBuscar = habilitada && !faixaInvertida;
  const consulta = useMemo<Consulta>(() => ({
    params: {
      modalidade,
      categoria: categoria ?? undefined,
      precoMin: precoMin ?? undefined,
      precoMax: precoMax ?? undefined,
      ordem,
      direcao,
      pagina,
      tamanho,
    },
    habilitada: deveBuscar,
    tentativa,
  }), [modalidade, categoria, precoMin, precoMax, ordem, direcao, pagina, tamanho, deveBuscar, tentativa]);

  const contextoRef = useRef({ consulta, onAjustarPaginaForaDoLimite });
  useLayoutEffect(() => {
    contextoRef.current = { consulta, onAjustarPaginaForaDoLimite };
  }, [consulta, onAjustarPaginaForaDoLimite]);

  const recarregar = useCallback(() => {
    setTentativa((atual) => atual + 1);
  }, []);

  useEffect(() => {
    setBuscaConcluida((anterior) => anterior?.consulta.params.modalidade === modalidade ? anterior : null);
    if (!consulta.habilitada) {
      return;
    }

    const controller = new AbortController();
    const requestId = ++requestIdRef.current;
    const desatualizada = () =>
      controller.signal.aborted ||
      requestId !== requestIdRef.current ||
      contextoRef.current.consulta !== consulta;

    void buscarAnuncios(consulta.params, controller.signal).then(
      (resultado) => {
        if (desatualizada()) {
          return;
        }

        const ultimaPagina = resultado.total === 0 ? 1 : resultado.totalPaginas;
        if (ultimaPagina > 0 && consulta.params.pagina > ultimaPagina) {
          contextoRef.current.onAjustarPaginaForaDoLimite(ultimaPagina);
          return;
        }

        setBuscaConcluida({ consulta, resultado, erro: null });
      },
      (falha: unknown) => {
        if (desatualizada()) {
          return;
        }

        const erro = isApiError(falha)
          ? falha
          : { status: 0, mensagem: 'Não foi possível carregar os anúncios. Tente novamente.' };

        setBuscaConcluida((anterior) => ({
          consulta,
          resultado: anterior?.resultado ?? null,
          erro: erro.status === 401 ? null : erro,
        }));
      },
    );

    return () => controller.abort();
  }, [consulta, modalidade]);

  const buscaDaModalidade = buscaConcluida?.consulta.params.modalidade === modalidade ? buscaConcluida : null;
  const resultado = buscaDaModalidade?.resultado ?? null;
  const pendente = consulta.habilitada && buscaDaModalidade?.consulta !== consulta;

  return {
    resultado,
    carregandoInicial: pendente && resultado === null,
    atualizando: pendente && resultado !== null,
    erro: buscaDaModalidade?.consulta === consulta ? buscaDaModalidade.erro : null,
    recarregar,
  };
}
