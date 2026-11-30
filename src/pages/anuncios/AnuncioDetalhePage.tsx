import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertMessage } from '../../components/ui/AlertMessage/AlertMessage';
import { Button } from '../../components/ui/Button/Button';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner/LoadingSpinner';
import {
  PhotoGallery,
  type PhotoGalleryItem,
} from '../../components/ui/PhotoGallery/PhotoGallery';
import { SelectField } from '../../components/ui/SelectField/SelectField';
import {
  StatusBadge,
  type StatusBadgeVariant,
} from '../../components/ui/StatusBadge/StatusBadge';
import { useEstadosConservacao } from '../../hooks/useEstadosConservacao';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  alterarEstadoAnuncio,
  buscarAnuncio,
  limparAnuncioAtual,
  limparErrosAnuncio,
} from '../../store/slices/anunciosSlice';
import type { EstadoAnuncio } from '../../types/anuncio';
import {
  ehAnuncianteDono,
  formatarPrecoBRL,
  obterEstadosPorModalidade,
  obterRotuloEstado,
  obterRotuloModalidade,
  parseIdAnuncioParam,
} from '../../utils/anuncioValidators';
import styles from './AnuncioDetalhePage.module.css';
import { AnuncioEstadoFeedback } from './AnuncioEstadoFeedback';

function obterVarianteEstado(estado: EstadoAnuncio): StatusBadgeVariant {
  if (estado === 'ativo') {
    return 'success';
  }
  if (estado === 'reservado') {
    return 'warning';
  }
  if (estado === 'vendido' || estado === 'concluido') {
    return 'info';
  }
  return 'neutral';
}

function formatarDataPublicacao(iso: string): string {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) {
    return 'Data indisponível';
  }

  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(data);
}

export function AnuncioDetalhePage() {
  const { id } = useParams<{ id: string }>();
  const idNumerico = parseIdAnuncioParam(id);

  const dispatch = useAppDispatch();
  const usuario = useAppSelector((state) => state.auth.usuario);
  const {
    anuncioAtual,
    statusBusca,
    erroBusca,
    naoEncontrado,
    statusAlteracaoEstado,
    erroAlteracaoEstado,
  } = useAppSelector((state) => state.anuncios);
  const { estadosConservacao } = useEstadosConservacao();

  const [avatarComErro, setAvatarComErro] = useState<boolean>(false);
  const [estadoSelecionado, setEstadoSelecionado] = useState<EstadoAnuncio>('ativo');
  const [mensagemSucessoEstado, setMensagemSucessoEstado] = useState<string | null>(null);

  useEffect(() => {
    setAvatarComErro(false);
    setMensagemSucessoEstado(null);
    dispatch(limparErrosAnuncio());

    if (idNumerico === null) {
      dispatch(limparAnuncioAtual());
      return () => {
        dispatch(limparErrosAnuncio());
      };
    }

    const promessa = dispatch(buscarAnuncio(idNumerico));
    return () => {
      promessa.abort();
      dispatch(limparErrosAnuncio());
    };
  }, [dispatch, idNumerico]);

  useEffect(() => {
    if (anuncioAtual) {
      setEstadoSelecionado(anuncioAtual.estado);
    }
  }, [anuncioAtual]);

  const handleRecarregar = useCallback(() => {
    if (idNumerico !== null) {
      setAvatarComErro(false);
      setMensagemSucessoEstado(null);
      void dispatch(buscarAnuncio(idNumerico));
    }
  }, [dispatch, idNumerico]);

  if (idNumerico === null || naoEncontrado) {
    return <AnuncioEstadoFeedback tipo="nao-encontrado" />;
  }

  if (statusBusca === 'idle' || statusBusca === 'loading') {
    return (
      <div className={styles.centeredState}>
        <LoadingSpinner label="Carregando anúncio..." />
      </div>
    );
  }

  if (erroBusca) {
    return (
      <section className={styles.page}>
        <AlertMessage
          variant="error"
          title="Não foi possível carregar o anúncio"
          onRetry={handleRecarregar}
        >
          {erroBusca.mensagem}
        </AlertMessage>
      </section>
    );
  }

  if (!anuncioAtual) {
    return <AnuncioEstadoFeedback tipo="nao-encontrado" />;
  }

  const ehDono = ehAnuncianteDono(anuncioAtual, usuario);
  const rotuloEstado = obterRotuloEstado(anuncioAtual.estado);
  const rotuloModalidade = obterRotuloModalidade(anuncioAtual.modalidade);
  const opcaoConservacao = estadosConservacao.find(
    (opcao) => opcao.valor === anuncioAtual.estadoConservacao,
  );
  const rotuloConservacao = opcaoConservacao?.rotulo ?? anuncioAtual.estadoConservacao;

  const itensGaleria: PhotoGalleryItem[] =
    anuncioAtual.fotos.length > 0
      ? anuncioAtual.fotos.map((foto) => ({
          id: foto.id,
          url: foto.url,
          capa: foto.capa,
        }))
      : anuncioAtual.capaUrl
        ? [{ id: 'capa', url: anuncioAtual.capaUrl, capa: true }]
        : [];

  const inicialAnunciante = anuncioAtual.anunciante.nome.trim().charAt(0).toUpperCase() || '?';
  const alterandoEstado = statusAlteracaoEstado === 'loading';
  const opcoesEstado = obterEstadosPorModalidade(anuncioAtual.modalidade).map((opcao) => ({
    value: opcao.valor,
    label: opcao.rotulo,
  }));

  function handleChangeEstado(event: ChangeEvent<HTMLSelectElement>) {
    const novoValor = event.target.value as EstadoAnuncio;
    if (!novoValor) {
      return;
    }
    setEstadoSelecionado(novoValor);
    setMensagemSucessoEstado(null);
  }

  async function handleConfirmarEstado() {
    if (!anuncioAtual || alterandoEstado || estadoSelecionado === anuncioAtual.estado) {
      return;
    }

    setMensagemSucessoEstado(null);
    const acao = await dispatch(
      alterarEstadoAnuncio({
        id: anuncioAtual.id,
        estado: estadoSelecionado,
      }),
    );

    if (alterarEstadoAnuncio.fulfilled.match(acao)) {
      setMensagemSucessoEstado(
        `Estado atualizado para ${obterRotuloEstado(acao.payload.estado)}.`,
      );
    }
  }

  return (
    <section className={styles.page} aria-labelledby="anuncio-detalhe-titulo">
      {!ehDono && anuncioAtual.estado !== 'ativo' && (
        <AlertMessage variant="warning" title="Anúncio indisponível no momento">
          Este anúncio está atualmente com estado <strong>{rotuloEstado}</strong> e não está
          disponível para novas negociações.
        </AlertMessage>
      )}

      <div className={styles.mainGrid}>
        <div className={styles.galleryColumn}>
          <PhotoGallery
            items={itensGaleria}
            tituloAnuncio={anuncioAtual.titulo}
            onReloadImages={handleRecarregar}
          />
        </div>

        <div className={styles.infoColumn}>
          <div className={styles.badgesRow}>
            <StatusBadge
              label={rotuloModalidade}
              variant={anuncioAtual.modalidade === 'venda' ? 'success' : 'info'}
            />
            <StatusBadge label={rotuloEstado} variant={obterVarianteEstado(anuncioAtual.estado)} />
          </div>

          <h1 id="anuncio-detalhe-titulo" className={styles.title}>
            {anuncioAtual.titulo}
          </h1>

          {anuncioAtual.modalidade === 'venda' && anuncioAtual.preco !== null && (
            <p className={styles.price}>{formatarPrecoBRL(anuncioAtual.preco)}</p>
          )}

          <dl className={styles.metaList}>
            <div className={styles.metaItem}>
              <dt>Categoria</dt>
              <dd>{anuncioAtual.categoria.nome}</dd>
            </div>
            <div className={styles.metaItem}>
              <dt>Estado de conservação</dt>
              <dd>{rotuloConservacao}</dd>
            </div>
            <div className={styles.metaItem}>
              <dt>Local de entrega</dt>
              <dd>{anuncioAtual.localEntrega}</dd>
            </div>
            <div className={styles.metaItem}>
              <dt>Publicado em</dt>
              <dd>{formatarDataPublicacao(anuncioAtual.publicadoEm)}</dd>
            </div>
          </dl>

          {ehDono ? (
            <div className={styles.ownerPanel}>
              <div className={styles.stateControlRow}>
                <div className={styles.stateSelectWrapper}>
                  <SelectField
                    id="anuncio-estado-select"
                    name="estado"
                    label="Alterar estado do anúncio"
                    value={estadoSelecionado}
                    onChange={handleChangeEstado}
                    options={opcoesEstado}
                    disabled={alterandoEstado}
                  />
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  loading={alterandoEstado}
                  disabled={alterandoEstado || estadoSelecionado === anuncioAtual.estado}
                  onClick={() => void handleConfirmarEstado()}
                >
                  {alterandoEstado ? 'Atualizando...' : 'Atualizar estado'}
                </Button>
              </div>

              {erroAlteracaoEstado && (
                <AlertMessage variant="error" title="Não foi possível alterar o estado">
                  {erroAlteracaoEstado.mensagem}
                </AlertMessage>
              )}

              {mensagemSucessoEstado && (
                <AlertMessage variant="success">{mensagemSucessoEstado}</AlertMessage>
              )}

              <div className={styles.ownerActions}>
                <Link to={`/anuncios/${anuncioAtual.id}/editar`} className={styles.editLink}>
                  Editar anúncio
                </Link>
              </div>
            </div>
          ) : (
            <div className={styles.buyerActions}>
              <div className={styles.buyerButtons}>
                <Button type="button" variant="primary" disabled>
                  Tenho interesse
                </Button>
                <Button type="button" variant="secondary" disabled>
                  Negociar
                </Button>
              </div>
              <p className={styles.futureHint}>
                Lista de interesse e negociação por chat estarão disponíveis nas próximas etapas.
              </p>
            </div>
          )}

          <div className={styles.sellerCard}>
            <h2 className={styles.sectionHeading}>Anunciante</h2>
            <div className={styles.sellerRow}>
              {anuncioAtual.anunciante.fotoUrl && !avatarComErro ? (
                <img
                  src={anuncioAtual.anunciante.fotoUrl}
                  alt={`Foto de ${anuncioAtual.anunciante.nome}`}
                  className={styles.sellerAvatar}
                  onError={() => setAvatarComErro(true)}
                />
              ) : (
                <span className={styles.sellerAvatarFallback} aria-hidden="true">
                  {inicialAnunciante}
                </span>
              )}

              <div className={styles.sellerInfo}>
                <strong className={styles.sellerName}>{anuncioAtual.anunciante.nome}</strong>
                {anuncioAtual.anunciante.curso && (
                  <span className={styles.sellerCourse}>{anuncioAtual.anunciante.curso.nome}</span>
                )}
                <Link
                  to={`/usuarios/${anuncioAtual.anunciante.id}`}
                  className={styles.sellerProfileLink}
                >
                  Ver perfil do anunciante
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <article className={styles.descriptionCard} aria-labelledby="anuncio-descricao-titulo">
        <h2 id="anuncio-descricao-titulo" className={styles.sectionHeading}>
          Descrição
        </h2>
        <p className={styles.descriptionText}>{anuncioAtual.descricao}</p>
      </article>
    </section>
  );
}
