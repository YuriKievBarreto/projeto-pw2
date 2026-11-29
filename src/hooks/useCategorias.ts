import { useCallback, useEffect, useState } from 'react';
import { listarCategorias } from '../services/api/categoriasService';
import type { ApiError } from '../types/api';
import type { Categoria } from '../types/anuncio';

export interface UseCategoriasResultado {
  categorias: Categoria[];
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
 * Busca a lista de categorias localmente no formulário de anúncio (fora do Redux).
 */
export function useCategorias(): UseCategoriasResultado {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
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

    listarCategorias(controller.signal)
      .then((lista) => {
        if (!controller.signal.aborted) {
          setCategorias(lista);
          setCarregando(false);
        }
      })
      .catch((falha: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        const mensagem = isApiError(falha)
          ? falha.mensagem
          : 'Não foi possível carregar a lista de categorias.';
        setErro(mensagem);
        setCategorias([]);
        setCarregando(false);
      });

    return () => {
      controller.abort();
    };
  }, [tentativa]);

  return { categorias, carregando, erro, recarregar };
}
