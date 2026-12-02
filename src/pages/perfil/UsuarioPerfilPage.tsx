import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { usePerfil } from '../../hooks/usePerfil';
import { useAppSelector } from '../../store/hooks';
import { parseIdUsuarioParam } from '../../utils/perfilUtils';
import { PerfilNaoEncontrado } from './PerfilNaoEncontrado';
import { PerfilVisualizacao } from './PerfilVisualizacao';

export function UsuarioPerfilPage() {
  const { id } = useParams();
  const usuarioId = parseIdUsuarioParam(id);
  const { usuario, statusRestauracao } = useAppSelector((state) => state.auth);

  const sessaoPronta = statusRestauracao === 'succeeded' && usuario !== null;
  const ehProprioPerfil = sessaoPronta && usuarioId !== null && usuarioId === usuario.id;

  const [paginacao, setPaginacao] = useState<{ usuarioId: number | null; pagina: number }>({
    usuarioId,
    pagina: 1,
  });
  const paginaAtual = paginacao.usuarioId === usuarioId ? paginacao.pagina : 1;

  const {
    perfil,
    carregandoPerfil,
    erroPerfil,
    naoEncontrado,
    anuncios,
    carregandoAnunciosInicial,
    atualizandoAnuncios,
    erroAnuncios,
    recarregarPerfil,
    recarregarAnuncios,
  } = usePerfil({
    modo: 'publico',
    usuarioId,
    pagina: paginaAtual,
    habilitado: sessaoPronta && !ehProprioPerfil,
  });

  useEffect(() => {
    if (!anuncios) {
      return;
    }

    if (anuncios.total === 0 && paginaAtual > 1) {
      setPaginacao({ usuarioId, pagina: 1 });
      return;
    }

    if (anuncios.totalPaginas > 0 && paginaAtual > anuncios.totalPaginas) {
      setPaginacao({ usuarioId, pagina: anuncios.totalPaginas });
    }
  }, [anuncios, paginaAtual, usuarioId]);

  if (ehProprioPerfil) {
    return <Navigate to="/perfil" replace />;
  }

  if (naoEncontrado) {
    return <PerfilNaoEncontrado />;
  }

  return (
    <PerfilVisualizacao
      ehProprioPerfil={false}
      perfil={perfil}
      carregandoPerfil={carregandoPerfil}
      erroPerfil={erroPerfil}
      anuncios={anuncios}
      carregandoAnunciosInicial={carregandoAnunciosInicial}
      atualizandoAnuncios={atualizandoAnuncios}
      erroAnuncios={erroAnuncios}
      onRecarregarPerfil={recarregarPerfil}
      onRecarregarAnuncios={recarregarAnuncios}
      onMudarPagina={(novaPagina) => setPaginacao({ usuarioId, pagina: novaPagina })}
    />
  );
}
