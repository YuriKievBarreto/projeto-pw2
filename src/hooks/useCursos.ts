import { useCallback, useEffect, useState } from 'react';
import { listarCursos } from '../services/api/cursosService';
import type { ApiError } from '../types/api';
import type { Curso } from '../types/curso';

export interface UseCursosResultado {
  cursos: Curso[];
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
 * Busca a lista de cursos localmente na página de cadastro (fora do Redux).
 */
export function useCursos(): UseCursosResultado {
  const [cursos, setCursos] = useState<Curso[]>([]);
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

    listarCursos(controller.signal)
      .then((lista) => {
        if (!controller.signal.aborted) {
          setCursos(lista);
          setCarregando(false);
        }
      })
      .catch((falha: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        const mensagem = isApiError(falha)
          ? falha.mensagem
          : 'Não foi possível carregar a lista de cursos.';
        setErro(mensagem);
        setCursos([]);
        setCarregando(false);
      });

    return () => {
      controller.abort();
    };
  }, [tentativa]);

  return { cursos, carregando, erro, recarregar };
}
