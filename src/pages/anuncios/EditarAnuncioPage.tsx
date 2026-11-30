import { useCallback, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertMessage } from '../../components/ui/AlertMessage/AlertMessage';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner/LoadingSpinner';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  buscarAnuncio,
  editarAnuncio,
  limparAnuncioAtual,
  limparErrosAnuncio,
} from '../../store/slices/anunciosSlice';
import {
  ehAnuncianteDono,
  formatarPrecoParaInput,
  parseIdAnuncioParam,
  type AnuncioFormValores,
  type FotoExistenteItem,
} from '../../utils/anuncioValidators';
import styles from './AnuncioForm.module.css';
import { AnuncioEstadoFeedback } from './AnuncioEstadoFeedback';
import { AnuncioForm, type AnuncioFormSubmitData } from './AnuncioForm';

export function EditarAnuncioPage() {
  const { id } = useParams<{ id: string }>();
  const idNumerico = parseIdAnuncioParam(id);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const usuario = useAppSelector((state) => state.auth.usuario);
  const {
    anuncioAtual,
    statusBusca,
    erroBusca,
    naoEncontrado,
    statusSalvamento,
    erroSalvamento,
  } = useAppSelector((state) => state.anuncios);

  useEffect(() => {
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

  const handleRecarregar = useCallback(() => {
    if (idNumerico !== null) {
      void dispatch(buscarAnuncio(idNumerico));
    }
  }, [dispatch, idNumerico]);

  if (idNumerico === null || naoEncontrado) {
    return <AnuncioEstadoFeedback tipo="nao-encontrado" />;
  }

  if (statusBusca === 'idle' || statusBusca === 'loading') {
    return (
      <div className={styles.page}>
        <div className={styles.card}>
          <LoadingSpinner label="Carregando anúncio para edição..." />
        </div>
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
  if (!ehDono || erroSalvamento?.status === 403) {
    return <AnuncioEstadoFeedback tipo="acesso-negado" anuncioId={anuncioAtual.id} />;
  }

  const enviando = statusSalvamento === 'loading';

  const valoresIniciais: AnuncioFormValores = {
    titulo: anuncioAtual.titulo,
    descricao: anuncioAtual.descricao,
    modalidade: anuncioAtual.modalidade,
    preco:
      anuncioAtual.modalidade === 'venda' ? formatarPrecoParaInput(anuncioAtual.preco) : '',
    estadoConservacao: anuncioAtual.estadoConservacao,
    categoriaId: String(anuncioAtual.categoria.id),
    localEntrega: anuncioAtual.localEntrega,
  };

  const temCapaMarcada = anuncioAtual.fotos.some((foto) => foto.capa);
  const fotosIniciais: FotoExistenteItem[] = anuncioAtual.fotos.map((foto, indice) => ({
    chaveLocal: `existente-${foto.id}`,
    origem: 'existente',
    id: foto.id,
    urlPreview: foto.url,
    capa: temCapaMarcada ? foto.capa : indice === 0,
  }));

  async function handleEditarAnuncio(dados: AnuncioFormSubmitData) {
    if (enviando || !anuncioAtual) {
      return;
    }

    const acao = await dispatch(
      editarAnuncio({
        id: anuncioAtual.id,
        dados: {
          titulo: dados.titulo,
          descricao: dados.descricao,
          modalidade: anuncioAtual.modalidade,
          preco: anuncioAtual.modalidade === 'venda' ? dados.preco : null,
          estadoConservacao: dados.estadoConservacao,
          categoriaId: dados.categoriaId,
          localEntrega: dados.localEntrega,
          fotosMantidas: dados.fotosMantidas,
          fotos: dados.fotosNovas,
          capaId: dados.capaId,
          capaIndice: dados.capaIndice,
        },
      }),
    );

    if (editarAnuncio.fulfilled.match(acao)) {
      navigate(`/anuncios/${acao.payload.id}`, { replace: true });
    }
  }

  return (
    <section className={styles.page} aria-labelledby="editar-anuncio-titulo">
      <div className={styles.card}>
        <header className={styles.header}>
          <h1 id="editar-anuncio-titulo" className={styles.title}>
            Editar anúncio
          </h1>
          <p className={styles.subtitle}>
            Atualize os dados, adicione novas fotos ao final ou altere a foto de capa.
          </p>
        </header>

        <AnuncioForm
          key={`${anuncioAtual.id}-${anuncioAtual.atualizadoEm}`}
          modo="edicao"
          valoresIniciais={valoresIniciais}
          fotosIniciais={fotosIniciais}
          enviando={enviando}
          erroApi={erroSalvamento}
          textoBotaoSubmit="Salvar alterações"
          textoBotaoEnviando="Salvando alterações..."
          onSubmit={(dados) => void handleEditarAnuncio(dados)}
          onCancelar={() => navigate(`/anuncios/${anuncioAtual.id}`)}
        />
      </div>
    </section>
  );
}
