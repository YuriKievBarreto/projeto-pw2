import { useEffect, useState } from 'react';
import { usePerfil } from '../../hooks/usePerfil';
import { useAppSelector } from '../../store/hooks';
import { PerfilVisualizacao } from './PerfilVisualizacao';

export function MeuPerfilPage() {
  const [pagina, setPagina] = useState(1);
  const usuario = useAppSelector((state) => state.auth.usuario);

  const {
    perfil,
    carregandoPerfil,
    erroPerfil,
    anuncios,
    carregandoAnunciosInicial,
    atualizandoAnuncios,
    erroAnuncios,
    recarregarPerfil,
    recarregarAnuncios,
  } = usePerfil({
    modo: 'proprio',
    usuarioId: usuario?.id ?? null,
    pagina,
    habilitado: true,
  });

  useEffect(() => {
    if (!anuncios) {
      return;
    }

    if (anuncios.total === 0 && pagina > 1) {
      setPagina(1);
      return;
    }

    if (anuncios.totalPaginas > 0 && pagina > anuncios.totalPaginas) {
      setPagina(anuncios.totalPaginas);
    }
  }, [anuncios, pagina]);

  return (
    <PerfilVisualizacao
      ehProprioPerfil
      perfil={perfil}
      carregandoPerfil={carregandoPerfil}
      erroPerfil={erroPerfil}
      anuncios={anuncios}
      carregandoAnunciosInicial={carregandoAnunciosInicial}
      atualizandoAnuncios={atualizandoAnuncios}
      erroAnuncios={erroAnuncios}
      onRecarregarPerfil={recarregarPerfil}
      onRecarregarAnuncios={recarregarAnuncios}
      onMudarPagina={setPagina}
    />
  );
}
