import { useCallback, useEffect, useState } from 'react';
import { listarEstadosConservacao } from '../services/api/estadosConservacaoService';
import type { ApiError } from '../types/api';
import type { OpcaoEstadoConservacao } from '../types/anuncio';

export interface UseEstadosConservacaoResultado {
  estadosConservacao: OpcaoEstadoConservacao[];
  carregando: boolean;
  erro: string | null;
  recarregar: () => void;
}

function isApiError(erro: unknown): erro is ApiError {
  return (
    typeof erro === 'object' &&
    erro !== null &&
    'mensagem' in erro &&
    typeof (erro as { mensagem: unknown }).mensagem === 'string'
  );
}

/**
 * Busca a lista de estados de conservação localmente no formulário de anúncio (fora do Redux).
 */
export function useEstadosConservacao(): UseEstadosConservacaoResultado {
  const [estadosConservacao, setEstadosConservacao] = useState<OpcaoEstadoConservacao[]>([]);
  const [carregando, setCarregando] = useState<boolean>(true);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState<number>(0);

  const recarregar = useCallback(() => {
    setTentativa((atual) => atual + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setCarregando(true);
    setErro(null);

    listarEstadosConservacao(controller.signal)
      .then((lista) => {
        if (!controller.signal.aborted) {
          setEstadosConservacao(lista);
          setCarregando(false);
        }
      })
      .catch((falha: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        const mensagem = isApiError(falha)
          ? falha.mensagem
          : 'Não foi possível carregar os estados de conservação.';
        setErro(mensagem);
        setEstadosConservacao([]);
        setCarregando(false);
      });

    return () => {
      controller.abort();
    };
  }, [tentativa]);

  return { estadosConservacao, carregando, erro, recarregar };
}
