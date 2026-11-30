import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { AlertMessage } from '../../components/ui/AlertMessage/AlertMessage';
import { Button } from '../../components/ui/Button/Button';
import {
  PhotoManager,
  type PhotoManagerItem,
} from '../../components/ui/PhotoManager/PhotoManager';
import { SelectField } from '../../components/ui/SelectField/SelectField';
import { TextAreaField } from '../../components/ui/TextAreaField/TextAreaField';
import { TextField } from '../../components/ui/TextField/TextField';
import { useCategorias } from '../../hooks/useCategorias';
import { useEstadosConservacao } from '../../hooks/useEstadosConservacao';
import type { ApiError } from '../../types/api';
import type { EstadoConservacaoValor, ModalidadeAnuncio } from '../../types/anuncio';
import {
  ANUNCIO_LIMITES,
  FOTO_ACCEPT_ATTR,
  parsePrecoReais,
  validarAnuncioForm,
  validarArquivoFoto,
  type AnuncioFormValores,
  type CampoAnuncioForm,
  type ErrosAnuncioForm,
  type FotoExistenteItem,
  type FotoGerenciavel,
} from '../../utils/anuncioValidators';
import styles from './AnuncioForm.module.css';

export interface AnuncioFormSubmitData {
  titulo: string;
  descricao: string;
  modalidade: ModalidadeAnuncio;
  preco: number | null;
  estadoConservacao: EstadoConservacaoValor;
  categoriaId: number;
  localEntrega: string;
  fotosMantidas: number[];
  fotosNovas: File[];
  capaId?: number;
  capaIndice?: number;
}

export interface AnuncioFormProps {
  modo: 'criacao' | 'edicao';
  valoresIniciais?: AnuncioFormValores;
  fotosIniciais?: FotoExistenteItem[];
  enviando: boolean;
  erroApi: ApiError | null;
  textoBotaoSubmit: string;
  textoBotaoEnviando: string;
  onSubmit: (dados: AnuncioFormSubmitData) => void;
  onCancelar?: () => void;
}

const VALORES_PADRAO: AnuncioFormValores = {
  titulo: '',
  descricao: '',
  modalidade: 'venda',
  preco: '',
  estadoConservacao: '',
  categoriaId: '',
  localEntrega: '',
};

const OPCOES_MODALIDADE = [
  { value: 'venda', label: 'Venda' },
  { value: 'doacao', label: 'Doação' },
];

export function AnuncioForm({
  modo,
  valoresIniciais,
  fotosIniciais = [],
  enviando,
  erroApi,
  textoBotaoSubmit,
  textoBotaoEnviando,
  onSubmit,
  onCancelar,
}: AnuncioFormProps) {
  const {
    categorias,
    carregando: carregandoCategorias,
    erro: erroCategorias,
    recarregar: recarregarCategorias,
  } = useCategorias();

  const {
    estadosConservacao,
    carregando: carregandoEstados,
    erro: erroEstados,
    recarregar: recarregarEstados,
  } = useEstadosConservacao();

  const [valores, setValores] = useState<AnuncioFormValores>(
    valoresIniciais ?? VALORES_PADRAO,
  );
  const [fotos, setFotos] = useState<FotoGerenciavel[]>(fotosIniciais);
  const [errosLocais, setErrosLocais] = useState<ErrosAnuncioForm>({});

  const objectUrlsAtivasRef = useRef<Set<string>>(new Set());
  const sequenciaFotoRef = useRef<number>(1);

  useEffect(() => {
    const urlsAtivas = objectUrlsAtivasRef.current;
    return () => {
      for (const url of urlsAtivas) {
        URL.revokeObjectURL(url);
      }
      urlsAtivas.clear();
    };
  }, []);

  const semCategoriasDisponiveis =
    !carregandoCategorias && !erroCategorias && categorias.length === 0;
  const semEstadosDisponiveis =
    !carregandoEstados && !erroEstados && estadosConservacao.length === 0;

  const listasIndisponiveis =
    carregandoCategorias ||
    carregandoEstados ||
    Boolean(erroCategorias) ||
    Boolean(erroEstados) ||
    semCategoriasDisponiveis ||
    semEstadosDisponiveis;

  const opcoesCategorias = categorias.map((categoria) => ({
    value: String(categoria.id),
    label: categoria.nome,
  }));

  const opcoesEstadosConservacao = estadosConservacao.map((estado) => ({
    value: estado.valor,
    label: estado.rotulo,
  }));

  function limparErroCampo(campo: CampoAnuncioForm) {
    setErrosLocais((atual) => {
      if (!atual[campo]) {
        return atual;
      }
      const proximo = { ...atual };
      delete proximo[campo];
      return proximo;
    });
  }

  function atualizarCampoTexto(campo: Exclude<keyof AnuncioFormValores, 'modalidade'>) {
    return (
      event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
    ) => {
      const novoValor = event.target.value;
      setValores((atual) => ({ ...atual, [campo]: novoValor }));
      limparErroCampo(campo);
    };
  }

  function handleAlterarModalidade(event: ChangeEvent<HTMLSelectElement>) {
    if (modo === 'edicao') {
      return;
    }

    const novaModalidade = event.target.value === 'doacao' ? 'doacao' : 'venda';
    setValores((atual) => ({
      ...atual,
      modalidade: novaModalidade,
      preco: novaModalidade === 'doacao' ? '' : atual.preco,
    }));
    limparErroCampo('modalidade');
    if (novaModalidade === 'doacao') {
      limparErroCampo('preco');
    }
  }

  function handleAdicionarFotos(arquivosSelecionados: File[]) {
    let erroEncontrado: string | null = null;
    const espacoRestante = ANUNCIO_LIMITES.fotosMax - fotos.length;

    if (espacoRestante <= 0) {
      setErrosLocais((atual) => ({
        ...atual,
        fotos: `Você pode enviar no máximo ${ANUNCIO_LIMITES.fotosMax} fotos.`,
      }));
      return;
    }

    const novasValidas: FotoGerenciavel[] = [];
    for (const arquivo of arquivosSelecionados) {
      if (novasValidas.length >= espacoRestante) {
        erroEncontrado = `Você pode enviar no máximo ${ANUNCIO_LIMITES.fotosMax} fotos.`;
        break;
      }

      const erroArquivo = validarArquivoFoto(arquivo);
      if (erroArquivo) {
        erroEncontrado = erroArquivo;
        continue;
      }

      const urlPreview = URL.createObjectURL(arquivo);
      objectUrlsAtivasRef.current.add(urlPreview);

      const chaveLocal = `nova-${sequenciaFotoRef.current}`;
      sequenciaFotoRef.current += 1;

      novasValidas.push({
        chaveLocal,
        origem: 'nova',
        arquivo,
        urlPreview,
        capa: false,
      });
    }

    if (novasValidas.length > 0) {
      setFotos((atual) => {
        const jaTemCapa = atual.some((foto) => foto.capa);
        const combinadas = [...atual, ...novasValidas];
        if (!jaTemCapa && combinadas.length > 0) {
          return combinadas.map((foto, indice) => ({
            ...foto,
            capa: indice === 0,
          }));
        }
        return combinadas;
      });
    }

    if (erroEncontrado) {
      setErrosLocais((atual) => ({ ...atual, fotos: erroEncontrado }));
    } else if (novasValidas.length > 0) {
      limparErroCampo('fotos');
    }
  }

  function handleRemoverFoto(chaveLocal: string) {
    setFotos((atual) => {
      const alvo = atual.find((foto) => foto.chaveLocal === chaveLocal);
      if (alvo && alvo.origem === 'nova') {
        URL.revokeObjectURL(alvo.urlPreview);
        objectUrlsAtivasRef.current.delete(alvo.urlPreview);
      }

      const restantes = atual.filter((foto) => foto.chaveLocal !== chaveLocal);
      if (restantes.length === 0) {
        return restantes;
      }

      const aindaTemCapa = restantes.some((foto) => foto.capa);
      if (aindaTemCapa) {
        return restantes;
      }

      return restantes.map((foto, indice) => ({
        ...foto,
        capa: indice === 0,
      }));
    });
    limparErroCampo('fotos');
  }

  function handleSelecionarCapa(chaveLocal: string) {
    setFotos((atual) =>
      atual.map((foto) => ({
        ...foto,
        capa: foto.chaveLocal === chaveLocal,
      })),
    );
  }

  function obterErroCampo(campo: CampoAnuncioForm): string | undefined {
    return errosLocais[campo] ?? erroApi?.campos?.[campo];
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (enviando || listasIndisponiveis) {
      return;
    }

    const errosValidacao = validarAnuncioForm(valores, fotos, {
      categoriasIdsValidos: categorias.map((c) => c.id),
      estadosConservacaoValidos: estadosConservacao.map((e) => e.valor),
    });

    if (Object.keys(errosValidacao).length > 0) {
      setErrosLocais(errosValidacao);
      return;
    }

    setErrosLocais({});

    const fotosMantidas: number[] = [];
    const fotosNovas: File[] = [];
    let capaId: number | undefined;
    let capaIndice: number | undefined;

    for (const foto of fotos) {
      if (foto.origem === 'existente') {
        fotosMantidas.push(foto.id);
        if (foto.capa) {
          capaId = foto.id;
        }
      } else {
        const indiceAtualNova = fotosNovas.length;
        fotosNovas.push(foto.arquivo);
        if (foto.capa) {
          capaIndice = indiceAtualNova;
        }
      }
    }

    const precoNormalizado =
      valores.modalidade === 'venda' ? parsePrecoReais(valores.preco) : null;

    onSubmit({
      titulo: valores.titulo.trim(),
      descricao: valores.descricao.trim(),
      modalidade: valores.modalidade,
      preco: precoNormalizado,
      estadoConservacao: valores.estadoConservacao.trim() as EstadoConservacaoValor,
      categoriaId: Number(valores.categoriaId),
      localEntrega: valores.localEntrega.trim(),
      fotosMantidas,
      fotosNovas,
      capaId,
      capaIndice,
    });
  }

  const itensGerenciador: PhotoManagerItem[] = fotos.map((foto) => ({
    chaveLocal: foto.chaveLocal,
    urlPreview: foto.urlPreview,
    capa: foto.capa,
    origem: foto.origem,
    nomeArquivo: foto.origem === 'nova' ? foto.arquivo.name : undefined,
  }));

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {erroCategorias && (
        <AlertMessage
          variant="error"
          title="Erro ao carregar categorias"
          onRetry={recarregarCategorias}
        >
          {erroCategorias}
        </AlertMessage>
      )}

      {semCategoriasDisponiveis && (
        <AlertMessage variant="warning" title="Nenhuma categoria disponível">
          Não há categorias cadastradas no momento. Não é possível enviar o anúncio sem uma
          categoria válida.
        </AlertMessage>
      )}

      {erroEstados && (
        <AlertMessage
          variant="error"
          title="Erro ao carregar estados de conservação"
          onRetry={recarregarEstados}
        >
          {erroEstados}
        </AlertMessage>
      )}

      {semEstadosDisponiveis && (
        <AlertMessage variant="warning" title="Nenhum estado de conservação disponível">
          Não há estados de conservação disponíveis no momento.
        </AlertMessage>
      )}

      {erroApi && (
        <AlertMessage variant="error" title="Não foi possível salvar o anúncio">
          {erroApi.mensagem}
        </AlertMessage>
      )}

      <TextField
        id="anuncio-titulo"
        name="titulo"
        label="Título"
        value={valores.titulo}
        onChange={atualizarCampoTexto('titulo')}
        placeholder="Ex.: Fone de ouvido Bluetooth"
        helperText={`Máximo de ${ANUNCIO_LIMITES.tituloMax} caracteres.`}
        error={obterErroCampo('titulo')}
        required
        maxLength={ANUNCIO_LIMITES.tituloMax}
        disabled={enviando}
      />

      <TextAreaField
        id="anuncio-descricao"
        name="descricao"
        label="Descrição"
        value={valores.descricao}
        onChange={atualizarCampoTexto('descricao')}
        placeholder="Descreva condições de uso, acessórios inclusos e observações."
        helperText={`Máximo de ${ANUNCIO_LIMITES.descricaoMax} caracteres.`}
        error={obterErroCampo('descricao')}
        required
        maxLength={ANUNCIO_LIMITES.descricaoMax}
        rows={5}
        showCharCount
        disabled={enviando}
      />

      <div className={styles.rowTwoCols}>
        <SelectField
          id="anuncio-modalidade"
          name="modalidade"
          label="Modalidade"
          value={valores.modalidade}
          onChange={handleAlterarModalidade}
          options={OPCOES_MODALIDADE}
          error={obterErroCampo('modalidade')}
          required
          disabled={enviando || modo === 'edicao'}
        />

        {valores.modalidade === 'venda' ? (
          <TextField
            id="anuncio-preco"
            name="preco"
            label="Preço (R$)"
            value={valores.preco}
            onChange={atualizarCampoTexto('preco')}
            placeholder="Ex.: 80,00"
            helperText="Informe o valor em reais maior que zero."
            error={obterErroCampo('preco')}
            required
            disabled={enviando}
          />
        ) : (
          <div className={styles.donationHint} role="note">
            <strong>Item em doação</strong>
            <span>Anúncios de doação não possuem preço.</span>
          </div>
        )}
      </div>

      {modo === 'edicao' && (
        <p className={styles.readOnlyNote}>
          A modalidade não pode ser alterada após a publicação do anúncio.
        </p>
      )}

      <div className={styles.rowTwoCols}>
        <SelectField
          id="anuncio-categoria"
          name="categoriaId"
          label="Categoria"
          value={valores.categoriaId}
          onChange={atualizarCampoTexto('categoriaId')}
          options={opcoesCategorias}
          placeholder="Selecione uma categoria"
          loading={carregandoCategorias}
          error={obterErroCampo('categoriaId')}
          required
          disabled={enviando || Boolean(erroCategorias)}
        />

        <SelectField
          id="anuncio-estado-conservacao"
          name="estadoConservacao"
          label="Estado de conservação"
          value={valores.estadoConservacao}
          onChange={atualizarCampoTexto('estadoConservacao')}
          options={opcoesEstadosConservacao}
          placeholder="Selecione o estado do item"
          loading={carregandoEstados}
          error={obterErroCampo('estadoConservacao')}
          required
          disabled={enviando || Boolean(erroEstados)}
        />
      </div>

      <TextField
        id="anuncio-local-entrega"
        name="localEntrega"
        label="Local de entrega"
        value={valores.localEntrega}
        onChange={atualizarCampoTexto('localEntrega')}
        placeholder="Ex.: Bloco de Informática, intervalo da manhã"
        helperText={`Informe onde entregar no campus (até ${ANUNCIO_LIMITES.localEntregaMax} caracteres).`}
        error={obterErroCampo('localEntrega')}
        required
        maxLength={ANUNCIO_LIMITES.localEntregaMax}
        disabled={enviando}
      />

      <PhotoManager
        id="anuncio-fotos"
        label="Fotos do item"
        items={itensGerenciador}
        maxPhotos={ANUNCIO_LIMITES.fotosMax}
        accept={FOTO_ACCEPT_ATTR}
        error={obterErroCampo('fotos')}
        helperText="Envie de 1 a 10 fotos nos formatos JPEG, PNG ou WebP (até 5 MB cada)."
        disabled={enviando}
        onAddFiles={handleAdicionarFotos}
        onRemoveItem={handleRemoverFoto}
        onSelectCover={handleSelecionarCapa}
      />

      <div className={styles.actions}>
        {onCancelar && (
          <Button type="button" variant="secondary" disabled={enviando} onClick={onCancelar}>
            Cancelar
          </Button>
        )}

        <Button type="submit" loading={enviando} disabled={listasIndisponiveis}>
          {enviando ? textoBotaoEnviando : textoBotaoSubmit}
        </Button>
      </div>
    </form>
  );
}
