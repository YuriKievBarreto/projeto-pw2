import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { Link, useNavigationType, useSearchParams } from 'react-router-dom';
import { AlertMessage } from '../../components/ui/AlertMessage/AlertMessage';
import { AnuncioCard } from '../../components/ui/AnuncioCard/AnuncioCard';
import { Button } from '../../components/ui/Button/Button';
import { EmptyState } from '../../components/ui/EmptyState/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner/LoadingSpinner';
import { Pagination } from '../../components/ui/Pagination/Pagination';
import { SelectField, type SelectOption } from '../../components/ui/SelectField/SelectField';
import type { StatusBadgeVariant } from '../../components/ui/StatusBadge/StatusBadge';
import { TextField } from '../../components/ui/TextField/TextField';
import { useBuscaAnuncios } from '../../hooks/useBuscaAnuncios';
import { useCategorias } from '../../hooks/useCategorias';
import type {
  DirecaoBusca,
  EstadoConservacaoValor,
  ModalidadeAnuncio,
  OrdemBusca,
  TamanhoPagina,
} from '../../types/anuncio';
import { formatarPrecoBRL, parsePrecoReais } from '../../utils/anuncioValidators';
import {
  criarSearchParamsBusca,
  formatarDataPublicacaoPTBR,
  formatarNumeroParaCampoBusca,
  limparFiltrosSearchParams,
  obterDirecaoPadrao,
  obterRotuloEstadoConservacao,
  PAGINA_PADRAO,
  parseBuscaUrl,
  TAMANHOS_PAGINA_ACEITOS,
  type CriteriosBuscaNormalizados,
} from '../../utils/buscaAnunciosUrl';
import styles from './ListagemAnunciosPage.module.css';

export interface ListagemAnunciosPageProps {
  modalidade: ModalidadeAnuncio;
}

const OPCOES_TAMANHO: SelectOption[] = TAMANHOS_PAGINA_ACEITOS.map((tamanho) => ({
  value: String(tamanho),
  label: `${tamanho} por página`,
}));

const OPCOES_ORDEM_VENDA: SelectOption[] = [
  { value: 'data', label: 'Data de publicação' },
  { value: 'preco', label: 'Preço' },
];

const OPCOES_ORDEM_DOACAO: SelectOption[] = [
  { value: 'data', label: 'Data de publicação' },
];

const OPCOES_DIRECAO_DATA: SelectOption[] = [
  { value: 'desc', label: 'Mais recentes primeiro' },
  { value: 'asc', label: 'Mais antigos primeiro' },
];

const OPCOES_DIRECAO_PRECO: SelectOption[] = [
  { value: 'asc', label: 'Menor preço primeiro' },
  { value: 'desc', label: 'Maior preço primeiro' },
];

function obterVarianteEstadoConservacao(estado: EstadoConservacaoValor): StatusBadgeVariant {
  if (estado === 'novo') {
    return 'success';
  }
  if (estado === 'seminovo') {
    return 'info';
  }
  return 'neutral';
}

export function ListagemAnunciosPage({ modalidade }: ListagemAnunciosPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigationType = useNavigationType();
  const searchParamsKey = searchParams.toString();

  const {
    criterios,
    precisaSubstituirUrl,
    searchParamsNormalizados,
    faixaPrecoInvertida,
  } = useMemo(() => parseBuscaUrl(searchParams, modalidade), [searchParams, modalidade]);

  useEffect(() => {
    if (precisaSubstituirUrl) {
      setSearchParams(searchParamsNormalizados, { replace: true });
    }
  }, [precisaSubstituirUrl, searchParamsNormalizados, setSearchParams]);

  const [precoMinInput, setPrecoMinInput] = useState<string>(() =>
    formatarNumeroParaCampoBusca(criterios.precoMin),
  );
  const [precoMaxInput, setPrecoMaxInput] = useState<string>(() =>
    formatarNumeroParaCampoBusca(criterios.precoMax),
  );
  const [erroPrecoMin, setErroPrecoMin] = useState<string | undefined>(undefined);
  const [erroPrecoMax, setErroPrecoMax] = useState<string | undefined>(undefined);
  const [erroFaixaPreco, setErroFaixaPreco] = useState<string | null>(null);

  const ultimaChavePrecoRef = useRef({
    modalidade,
    precoMin: criterios.precoMin,
    precoMax: criterios.precoMax,
  });

  useEffect(() => {
    const anterior = ultimaChavePrecoRef.current;
    const mudouPrecoOuModalidade =
      anterior.modalidade !== modalidade ||
      anterior.precoMin !== criterios.precoMin ||
      anterior.precoMax !== criterios.precoMax;

    if (mudouPrecoOuModalidade || navigationType === 'POP') {
      setPrecoMinInput(formatarNumeroParaCampoBusca(criterios.precoMin));
      setPrecoMaxInput(formatarNumeroParaCampoBusca(criterios.precoMax));
      setErroPrecoMin(undefined);
      setErroPrecoMax(undefined);
      setErroFaixaPreco(null);
    }

    ultimaChavePrecoRef.current = {
      modalidade,
      precoMin: criterios.precoMin,
      precoMax: criterios.precoMax,
    };
  }, [criterios.precoMin, criterios.precoMax, modalidade, navigationType, searchParamsKey]);

  const atualizarCriterios = useCallback(
    (parcial: Partial<CriteriosBuscaNormalizados>, replace = false) => {
      const proximos: CriteriosBuscaNormalizados = {
        ...criterios,
        ...parcial,
      };
      setSearchParams(criarSearchParamsBusca(proximos), { replace });
    },
    [criterios, setSearchParams],
  );

  const handleAjustarPaginaForaDoLimite = useCallback(
    (novaPagina: number) => {
      atualizarCriterios({ pagina: novaPagina }, true);
    },
    [atualizarCriterios],
  );

  const {
    resultado,
    carregandoInicial,
    atualizando,
    erro,
    recarregar,
  } = useBuscaAnuncios(criterios, {
    onAjustarPaginaForaDoLimite: handleAjustarPaginaForaDoLimite,
    habilitada: !precisaSubstituirUrl,
  });

  const {
    categorias,
    carregando: carregandoCategorias,
    erro: erroCategorias,
    recarregar: recarregarCategorias,
  } = useCategorias();

  const opcoesCategoria = useMemo<SelectOption[]>(
    () =>
      categorias.map((categoria) => ({
        value: categoria.slug,
        label: categoria.nome,
      })),
    [categorias],
  );

  const opcoesOrdem = modalidade === 'venda' ? OPCOES_ORDEM_VENDA : OPCOES_ORDEM_DOACAO;
  const opcoesDirecao =
    criterios.ordem === 'preco' && modalidade === 'venda'
      ? OPCOES_DIRECAO_PRECO
      : OPCOES_DIRECAO_DATA;

  function handleCategoriaChange(event: ChangeEvent<HTMLSelectElement>) {
    const slug = event.target.value.trim();
    atualizarCriterios({
      categoria: slug.length > 0 ? slug : null,
      pagina: PAGINA_PADRAO,
    });
  }

  function handleOrdemChange(event: ChangeEvent<HTMLSelectElement>) {
    const novaOrdem: OrdemBusca =
      event.target.value === 'preco' && modalidade === 'venda' ? 'preco' : 'data';
    atualizarCriterios({
      ordem: novaOrdem,
      direcao: obterDirecaoPadrao(novaOrdem),
      pagina: PAGINA_PADRAO,
    });
  }

  function handleDirecaoChange(event: ChangeEvent<HTMLSelectElement>) {
    const novaDirecao: DirecaoBusca = event.target.value === 'asc' ? 'asc' : 'desc';
    atualizarCriterios({
      direcao: novaDirecao,
      pagina: PAGINA_PADRAO,
    });
  }

  function handleTamanhoChange(event: ChangeEvent<HTMLSelectElement>) {
    const valorNumerico = Number(event.target.value);
    if (TAMANHOS_PAGINA_ACEITOS.some((aceito) => aceito === valorNumerico)) {
      atualizarCriterios({
        tamanho: valorNumerico as TamanhoPagina,
        pagina: PAGINA_PADRAO,
      });
    }
  }

  function handleAplicarPreco(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    let minValido: number | null = null;
    let maxValido: number | null = null;
    let proximoErroMin: string | undefined;
    let proximoErroMax: string | undefined;

    if (precoMinInput.trim().length > 0) {
      const parsedMin = parsePrecoReais(precoMinInput);
      if (parsedMin === null || parsedMin < 0) {
        proximoErroMin = 'Informe um valor válido (ex.: 10 ou 10,50).';
      } else {
        minValido = parsedMin;
      }
    }

    if (precoMaxInput.trim().length > 0) {
      const parsedMax = parsePrecoReais(precoMaxInput);
      if (parsedMax === null || parsedMax < 0) {
        proximoErroMax = 'Informe um valor válido (ex.: 50 ou 50,00).';
      } else {
        maxValido = parsedMax;
      }
    }

    setErroPrecoMin(proximoErroMin);
    setErroPrecoMax(proximoErroMax);

    if (proximoErroMin || proximoErroMax) {
      setErroFaixaPreco(null);
      return;
    }

    if (minValido !== null && maxValido !== null && minValido > maxValido) {
      setErroFaixaPreco('O preço mínimo não pode ser maior que o preço máximo.');
      return;
    }

    setErroFaixaPreco(null);
    atualizarCriterios({
      precoMin: minValido,
      precoMax: maxValido,
      pagina: PAGINA_PADRAO,
    });
  }

  function handleLimparFiltros() {
    setPrecoMinInput('');
    setPrecoMaxInput('');
    setErroPrecoMin(undefined);
    setErroPrecoMax(undefined);
    setErroFaixaPreco(null);
    setSearchParams(limparFiltrosSearchParams(criterios));
  }

  const temFiltrosAtivos =
    criterios.categoria !== null ||
    (modalidade === 'venda' &&
      (criterios.precoMin !== null || criterios.precoMax !== null));

  const podeLimparFiltros =
    temFiltrosAtivos ||
    (modalidade === 'venda' &&
      (precoMinInput.trim().length > 0 || precoMaxInput.trim().length > 0));

  const categoriaInexistente =
    criterios.categoria !== null &&
    !carregandoCategorias &&
    erroCategorias === null &&
    categorias.length > 0 &&
    !categorias.some((categoria) => categoria.slug === criterios.categoria);

  const exibindoCarregamentoInicial =
    carregandoInicial || (precisaSubstituirUrl && resultado === null);

  const tituloPagina = modalidade === 'venda' ? 'Vendas' : 'Doações';
  const subtituloPagina =
    modalidade === 'venda'
      ? 'Itens ativos à venda pela comunidade acadêmica do IFPB Cajazeiras.'
      : 'Itens ativos disponíveis para doação no campus IFPB Cajazeiras.';

  const descricaoEstadoVazio =
    modalidade === 'venda'
      ? 'Ainda não há anúncios ativos de venda publicados no momento.'
      : 'Ainda não há anúncios ativos de doação publicados no momento.';

  return (
    <section className={styles.page} aria-labelledby="listagem-titulo">
      <header className={styles.header}>
        <h1 id="listagem-titulo" className={styles.title}>
          {tituloPagina}
        </h1>
        <p className={styles.subtitle}>{subtituloPagina}</p>
      </header>

      <section className={styles.filtersPanel} aria-label="Filtros e ordenação">
        <div className={styles.selectsRow}>
          <div className={styles.filterControl}>
            <SelectField
              id="filtro-categoria"
              name="categoria"
              label="Categoria"
              value={criterios.categoria ?? ''}
              onChange={handleCategoriaChange}
              options={opcoesCategoria}
              placeholder="Todas as categorias"
              loading={carregandoCategorias}
            />
          </div>

          <div className={styles.filterControl}>
            <SelectField
              id="filtro-ordem"
              name="ordem"
              label="Ordenar por"
              value={criterios.ordem}
              onChange={handleOrdemChange}
              options={opcoesOrdem}
              includeEmptyOption={false}
            />
          </div>

          <div className={styles.filterControl}>
            <SelectField
              id="filtro-direcao"
              name="direcao"
              label="Direção"
              value={criterios.direcao}
              onChange={handleDirecaoChange}
              options={opcoesDirecao}
              includeEmptyOption={false}
            />
          </div>

          <div className={styles.filterControl}>
            <SelectField
              id="filtro-tamanho"
              name="tamanho"
              label="Itens por página"
              value={String(criterios.tamanho)}
              onChange={handleTamanhoChange}
              options={OPCOES_TAMANHO}
              includeEmptyOption={false}
            />
          </div>
        </div>

        {erroCategorias && (
          <AlertMessage
            variant="error"
            title="Não foi possível carregar as categorias"
            onRetry={recarregarCategorias}
          >
            {erroCategorias}
          </AlertMessage>
        )}

        {!carregandoCategorias && !erroCategorias && categorias.length === 0 && (
          <p className={styles.categoriesNotice} role="status">
            Nenhuma categoria cadastrada no momento.
          </p>
        )}

        {modalidade === 'venda' && (
          <form className={styles.priceForm} onSubmit={handleAplicarPreco} noValidate>
            <div className={styles.priceFieldsRow}>
              <div className={styles.priceInput}>
                <TextField
                  id="filtro-preco-min"
                  name="precoMin"
                  label="Preço mínimo (R$)"
                  value={precoMinInput}
                  onChange={(event) => {
                    setPrecoMinInput(event.target.value);
                    setErroPrecoMin(undefined);
                    setErroFaixaPreco(null);
                  }}
                  placeholder="Ex.: 10,00"
                  error={erroPrecoMin}
                />
              </div>

              <div className={styles.priceInput}>
                <TextField
                  id="filtro-preco-max"
                  name="precoMax"
                  label="Preço máximo (R$)"
                  value={precoMaxInput}
                  onChange={(event) => {
                    setPrecoMaxInput(event.target.value);
                    setErroPrecoMax(undefined);
                    setErroFaixaPreco(null);
                  }}
                  placeholder="Ex.: 100,00"
                  error={erroPrecoMax}
                />
              </div>

              <div className={styles.priceSubmit}>
                <Button type="submit" variant="secondary">
                  Aplicar
                </Button>
              </div>
            </div>

            {erroFaixaPreco && (
              <AlertMessage variant="warning">{erroFaixaPreco}</AlertMessage>
            )}
          </form>
        )}

        <div className={styles.filtersFooter}>
          <Button
            type="button"
            variant="ghost"
            onClick={handleLimparFiltros}
            disabled={!podeLimparFiltros}
          >
            Limpar filtros
          </Button>
        </div>
      </section>

      {faixaPrecoInvertida && (
        <AlertMessage variant="warning" title="Faixa de preço inválida">
          O preço mínimo informado na URL é maior que o preço máximo. Ajuste os valores ou clique em
          &quot;Limpar filtros&quot; para realizar a busca.
        </AlertMessage>
      )}

      {categoriaInexistente && (
        <AlertMessage variant="warning" title="Categoria não encontrada">
          A categoria &quot;{criterios.categoria}&quot; informada na URL não existe na lista oficial.
          Selecione outra categoria ou clique em &quot;Limpar filtros&quot;.
        </AlertMessage>
      )}

      {exibindoCarregamentoInicial && (
        <div className={styles.centeredState}>
          <LoadingSpinner label="Carregando anúncios..." />
        </div>
      )}

      {!exibindoCarregamentoInicial && !faixaPrecoInvertida && erro && (
        <AlertMessage
          variant="error"
          title="Não foi possível carregar os anúncios"
          onRetry={recarregar}
        >
          {erro.mensagem}
        </AlertMessage>
      )}

      {!exibindoCarregamentoInicial &&
        !precisaSubstituirUrl &&
        !faixaPrecoInvertida &&
        resultado &&
        resultado.itens.length === 0 &&
        !atualizando &&
        !erro && (
          <EmptyState
            titulo={
              temFiltrosAtivos
                ? 'Nenhum anúncio encontrado para os filtros aplicados'
                : 'Nenhum anúncio publicado nesta modalidade'
            }
            descricao={
              temFiltrosAtivos
                ? modalidade === 'venda'
                  ? 'Tente ajustar a categoria ou a faixa de preço, ou limpe os filtros para ver todos os anúncios ativos.'
                  : 'Tente escolher outra categoria ou limpe os filtros para ver todas as doações ativas.'
                : descricaoEstadoVazio
            }
            acao={
              temFiltrosAtivos ? (
                <Button type="button" variant="secondary" onClick={handleLimparFiltros}>
                  Limpar filtros
                </Button>
              ) : (
                <Link to="/anuncios/novo" className={styles.emptyActionLink}>
                  Publicar anúncio
                </Link>
              )
            }
          />
        )}

      {!exibindoCarregamentoInicial &&
        !faixaPrecoInvertida &&
        resultado &&
        resultado.itens.length > 0 && (
        <div className={styles.resultsSection} aria-busy={atualizando}>
          {atualizando && (
            <p className={styles.updatingBanner} role="status" aria-live="polite">
              Atualizando resultados...
            </p>
          )}

          <div className={`${styles.grid} ${atualizando ? styles.gridUpdating : ''}`}>
            {resultado.itens.map((item) => (
              <Link key={item.id} to={`/anuncios/${item.id}`} className={styles.cardLink}>
                <AnuncioCard
                  titulo={item.titulo}
                  capaUrl={item.capaUrl}
                  categoriaNome={item.categoria.nome}
                  estadoConservacaoRotulo={obterRotuloEstadoConservacao(item.estadoConservacao)}
                  estadoConservacaoVariant={obterVarianteEstadoConservacao(item.estadoConservacao)}
                  anuncianteNome={item.anunciante.nome}
                  dataPublicacaoFormatada={formatarDataPublicacaoPTBR(item.publicadoEm)}
                  precoFormatado={
                    modalidade === 'venda' && item.preco !== null
                      ? formatarPrecoBRL(item.preco)
                      : null
                  }
                />
              </Link>
            ))}
          </div>

          <Pagination
            paginaAtual={resultado.pagina}
            totalPaginas={resultado.totalPaginas}
            totalItens={resultado.total}
            desabilitada={atualizando}
            aoMudarPagina={(novaPagina) => atualizarCriterios({ pagina: novaPagina })}
          />
        </div>
      )}
    </section>
  );
}
