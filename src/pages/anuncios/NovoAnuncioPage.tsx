import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { criarAnuncio, limparErrosAnuncio } from '../../store/slices/anunciosSlice';
import { AnuncioForm, type AnuncioFormSubmitData } from './AnuncioForm';
import styles from './AnuncioForm.module.css';

export function NovoAnuncioPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { statusSalvamento, erroSalvamento } = useAppSelector((state) => state.anuncios);

  useEffect(() => {
    dispatch(limparErrosAnuncio());
    return () => {
      dispatch(limparErrosAnuncio());
    };
  }, [dispatch]);

  const enviando = statusSalvamento === 'loading';

  async function handleCriarAnuncio(dados: AnuncioFormSubmitData) {
    if (enviando) {
      return;
    }

    const acao = await dispatch(
      criarAnuncio({
        titulo: dados.titulo,
        descricao: dados.descricao,
        modalidade: dados.modalidade,
        preco: dados.modalidade === 'venda' ? dados.preco : null,
        estadoConservacao: dados.estadoConservacao,
        categoriaId: dados.categoriaId,
        localEntrega: dados.localEntrega,
        fotos: dados.fotosNovas,
        capaIndice: dados.capaIndice ?? 0,
      }),
    );

    if (criarAnuncio.fulfilled.match(acao)) {
      navigate(`/anuncios/${acao.payload.id}`, { replace: true });
    }
  }

  return (
    <section className={styles.page} aria-labelledby="novo-anuncio-titulo">
      <div className={styles.card}>
        <header className={styles.header}>
          <h1 id="novo-anuncio-titulo" className={styles.title}>
            Novo anúncio
          </h1>
          <p className={styles.subtitle}>
            Preencha os dados do item. A publicação é imediata e o anúncio ficará ativo para os
            estudantes do campus.
          </p>
        </header>

        <AnuncioForm
          modo="criacao"
          enviando={enviando}
          erroApi={erroSalvamento}
          textoBotaoSubmit="Publicar anúncio"
          textoBotaoEnviando="Publicando anúncio..."
          onSubmit={(dados) => void handleCriarAnuncio(dados)}
        />
      </div>
    </section>
  );
}
