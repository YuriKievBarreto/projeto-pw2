import { useCallback, useEffect, useRef, useState } from 'react';
import {
  buscarMeuPerfil,
  buscarPerfilPorId,
  listarAnunciosDoUsuario,
} from '../services/api/usuariosService';
import type { PaginaAnuncioResumo } from '../types/anuncio';
import type { ApiError } from '../types/api';
import type { Perfil } from '../types/auth';

export type ModoPerfil = 'proprio' | 'publico';

export type PerfilExibido = Perfil & {
  email?: string | null;
};

export interface UsePerfilParams {
  modo: ModoPerfil;
  usuarioId: number | null;
  pagina: number;
  habilitado?: boolean;
}

export interface UsePerfilState {
  perfil: PerfilExibido | null;
  carregandoPerfil: boolean;
  erroPerfil: ApiError | null;
  naoEncontrado: boolean;
  anuncios: PaginaAnuncioResumo | null;
  carregandoAnunciosInicial: boolean;
  atualizandoAnuncios: boolean;
  erroAnuncios: ApiError | null;
  recarregarPerfil: () => void;
  recarregarAnuncios: () => void;
}

interface PerfilResultado {
  chave: string;
  perfil: PerfilExibido | null;
  erro: ApiError | null;
  naoEncontrado: boolean;
  tentativa: number;
}

interface AnunciosResultado {
  chave: string;
  anuncios: PaginaAnuncioResumo | null;
  erro: ApiError | null;
  naoEncontrado: boolean;
  paginaSolicitada: number;
  tentativa: number;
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

export function usePerfil({
  modo,
  usuarioId,
  pagina,
  habilitado = true,
}: UsePerfilParams): UsePerfilState {
  const [tentativaPerfil, setTentativaPerfil] = useState(0);
  const [tentativaAnuncios, setTentativaAnuncios] = useState(0);
  const [perfilState, setPerfilState] = useState<PerfilResultado | null>(null);
  const [anunciosState, setAnunciosState] = useState<AnunciosResultado | null>(null);

  const perfilRequestIdRef = useRef(0);
  const anunciosRequestIdRef = useRef(0);

  const paginaNormalizada = Number.isInteger(pagina) && pagina >= 1 ? pagina : 1;
  const idInvalidoPublico = modo === 'publico' && usuarioId === null;
  const chavePerfil =
    modo === 'proprio' ? 'proprio' : `publico:${usuarioId ?? 'invalido'}`;

  const perfilDaChave = perfilState?.chave === chavePerfil ? perfilState : null;
  const anunciosDaChave = anunciosState?.chave === chavePerfil ? anunciosState : null;

  const idAnunciosAlvo =
    modo === 'publico'
      ? usuarioId
      : (usuarioId ?? perfilDaChave?.perfil?.id ?? null);
  const perfilNaoEncontrado = Boolean(perfilDaChave?.naoEncontrado);

  const recarregarPerfil = useCallback(() => {
    setTentativaPerfil((atual) => atual + 1);
  }, []);

  const recarregarAnuncios = useCallback(() => {
    setTentativaAnuncios((atual) => atual + 1);
  }, []);

  useEffect(() => {
    setPerfilState((anterior) => (anterior?.chave === chavePerfil ? anterior : null));
    if (!habilitado || idInvalidoPublico) {
      perfilRequestIdRef.current += 1;
      return;
    }

    const controller = new AbortController();
    const requestId = ++perfilRequestIdRef.current;

    const requisicao =
      modo === 'proprio'
        ? buscarMeuPerfil(controller.signal)
        : buscarPerfilPorId(usuarioId as number, controller.signal);

    void requisicao.then(
      (perfilCarregado) => {
        if (controller.signal.aborted || requestId !== perfilRequestIdRef.current) {
          return;
        }
        setPerfilState({
          chave: chavePerfil,
          perfil: perfilCarregado,
          erro: null,
          naoEncontrado: false,
          tentativa: tentativaPerfil,
        });
      },
      (falha: unknown) => {
        if (controller.signal.aborted || requestId !== perfilRequestIdRef.current) {
          return;
        }
        const erro = isApiError(falha)
          ? falha
          : {
              status: 0,
              mensagem: 'Não foi possível carregar os dados do perfil. Tente novamente.',
            };

        if (erro.status === 401) {
          setPerfilState((anterior) => ({
            chave: chavePerfil,
            perfil: anterior?.chave === chavePerfil ? anterior.perfil : null,
            erro: null,
            naoEncontrado: false,
            tentativa: tentativaPerfil,
          }));
          return;
        }

        if (erro.status === 404) {
          setPerfilState({
            chave: chavePerfil,
            perfil: null,
            erro: null,
            naoEncontrado: true,
            tentativa: tentativaPerfil,
          });
          return;
        }

        setPerfilState({
          chave: chavePerfil,
          perfil: null,
          erro,
          naoEncontrado: false,
          tentativa: tentativaPerfil,
        });
      },
    );

    return () => controller.abort();
  }, [chavePerfil, habilitado, idInvalidoPublico, modo, tentativaPerfil, usuarioId]);

  useEffect(() => {
    setAnunciosState((anterior) => (anterior?.chave === chavePerfil ? anterior : null));
    if (!habilitado || idInvalidoPublico || perfilNaoEncontrado || idAnunciosAlvo === null) {
      anunciosRequestIdRef.current += 1;
      return;
    }

    const controller = new AbortController();
    const requestId = ++anunciosRequestIdRef.current;

    void listarAnunciosDoUsuario(idAnunciosAlvo, paginaNormalizada, controller.signal).then(
      (paginaResultado) => {
        if (controller.signal.aborted || requestId !== anunciosRequestIdRef.current) {
          return;
        }
        setAnunciosState({
          chave: chavePerfil,
          anuncios: paginaResultado,
          erro: null,
          naoEncontrado: false,
          paginaSolicitada: paginaNormalizada,
          tentativa: tentativaAnuncios,
        });
      },
      (falha: unknown) => {
        if (controller.signal.aborted || requestId !== anunciosRequestIdRef.current) {
          return;
        }
        const erro = isApiError(falha)
          ? falha
          : {
              status: 0,
              mensagem: 'Não foi possível carregar os anúncios do estudante. Tente novamente.',
            };

        if (erro.status === 401) {
          setAnunciosState((anterior) => ({
            chave: chavePerfil,
            anuncios: anterior?.chave === chavePerfil ? anterior.anuncios : null,
            erro: null,
            naoEncontrado: false,
            paginaSolicitada: paginaNormalizada,
            tentativa: tentativaAnuncios,
          }));
          return;
        }

        if (erro.status === 404) {
          setAnunciosState({
            chave: chavePerfil,
            anuncios: null,
            erro: null,
            naoEncontrado: true,
            paginaSolicitada: paginaNormalizada,
            tentativa: tentativaAnuncios,
          });
          return;
        }

        setAnunciosState((anterior) => ({
          chave: chavePerfil,
          anuncios: anterior?.chave === chavePerfil ? anterior.anuncios : null,
          erro,
          naoEncontrado: false,
          paginaSolicitada: paginaNormalizada,
          tentativa: tentativaAnuncios,
        }));
      },
    );

    return () => controller.abort();
  }, [
    chavePerfil,
    habilitado,
    idAnunciosAlvo,
    idInvalidoPublico,
    paginaNormalizada,
    perfilNaoEncontrado,
    tentativaAnuncios,
  ]);

  const naoEncontrado =
    idInvalidoPublico ||
    Boolean(perfilDaChave?.naoEncontrado) ||
    Boolean(anunciosDaChave?.naoEncontrado);

  const aguardandoPerfil =
    habilitado &&
    !idInvalidoPublico &&
    !naoEncontrado &&
    (perfilDaChave === null || perfilDaChave.tentativa !== tentativaPerfil);

  const aguardandoIdProprio =
    habilitado &&
    modo === 'proprio' &&
    idAnunciosAlvo === null &&
    aguardandoPerfil;

  const aguardandoAnuncios =
    (habilitado &&
      !idInvalidoPublico &&
      !naoEncontrado &&
      idAnunciosAlvo !== null &&
      (anunciosDaChave === null ||
        anunciosDaChave.paginaSolicitada !== paginaNormalizada ||
        anunciosDaChave.tentativa !== tentativaAnuncios)) ||
    aguardandoIdProprio;

  const perfil = naoEncontrado ? null : (perfilDaChave?.perfil ?? null);
  const anuncios = naoEncontrado ? null : (anunciosDaChave?.anuncios ?? null);

  return {
    perfil,
    carregandoPerfil: aguardandoPerfil,
    erroPerfil: naoEncontrado || aguardandoPerfil ? null : (perfilDaChave?.erro ?? null),
    naoEncontrado,
    anuncios,
    carregandoAnunciosInicial: aguardandoAnuncios && anuncios === null,
    atualizandoAnuncios: aguardandoAnuncios && anuncios !== null,
    erroAnuncios: naoEncontrado || aguardandoAnuncios ? null : (anunciosDaChave?.erro ?? null),
    recarregarPerfil,
    recarregarAnuncios,
  };
}
