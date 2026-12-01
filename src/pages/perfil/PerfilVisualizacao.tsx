import { Link } from 'react-router-dom';
import { AlertMessage } from '../../components/ui/AlertMessage/AlertMessage';
import { AnuncioCard } from '../../components/ui/AnuncioCard/AnuncioCard';
import { Avatar } from '../../components/ui/Avatar/Avatar';
import { EmptyState } from '../../components/ui/EmptyState/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner/LoadingSpinner';
import { Pagination } from '../../components/ui/Pagination/Pagination';
import type { StatusBadgeVariant } from '../../components/ui/StatusBadge/StatusBadge';
import type { PerfilExibido } from '../../hooks/usePerfil';
import type { EstadoConservacaoValor, PaginaAnuncioResumo } from '../../types/anuncio';
import type { ApiError } from '../../types/api';
import { formatarPrecoBRL, obterRotuloEstado } from '../../utils/anuncioValidators';
import {
  formatarDataPublicacaoPTBR,
  obterRotuloEstadoConservacao,
} from '../../utils/buscaAnunciosUrl';
import { obterVarianteEstadoAnuncio } from '../../utils/perfilUtils';
import styles from './PerfilPages.module.css';

export interface PerfilVisualizacaoProps {
  ehProprioPerfil: boolean;
  perfil: PerfilExibido | null;
  carregandoPerfil: boolean;
  erroPerfil: ApiError | null;
  anuncios: PaginaAnuncioResumo | null;
  carregandoAnunciosInicial: boolean;
  atualizandoAnuncios: boolean;
  erroAnuncios: ApiError | null;
  onRecarregarPerfil: () => void;
  onRecarregarAnuncios: () => void;
  onMudarPagina: (novaPagina: number) => void;
}

function obterVarianteEstadoConservacao(estado: EstadoConservacaoValor): StatusBadgeVariant {
  if (estado === 'novo') {
    return 'success';
  }
  if (estado === 'seminovo') {
    return 'info';
  }
  return 'neutral';
}

function formatarCampoOpcional(valor: string | null | undefined): string {
  return valor && valor.trim().length > 0 ? valor.trim() : 'Não informado';
}

export function PerfilVisualizacao({
  ehProprioPerfil,
  perfil,
  carregandoPerfil,
  erroPerfil,
  anuncios,
  carregandoAnunciosInicial,
  atualizandoAnuncios,
  erroAnuncios,
  onRecarregarPerfil,
  onRecarregarAnuncios,
  onMudarPagina,
}: PerfilVisualizacaoProps) {
  const tituloSecaoAnuncios = ehProprioPerfil ? 'Meus anúncios' : 'Anúncios ativos';

  return (
    <div className={styles.page}>
      <section className={styles.profileCard} aria-label="Dados do estudante">
        {carregandoPerfil && !perfil && (
          <div className={styles.centeredState}>
            <LoadingSpinner label="Carregando dados do perfil..." />
          </div>
        )}

        {!carregandoPerfil && erroPerfil && (
          <AlertMessage
            variant="error"
            title="Não foi possível carregar os dados do perfil"
            onRetry={onRecarregarPerfil}
          >
            {erroPerfil.mensagem}
          </AlertMessage>
        )}

        {perfil && (
          <>
            <header className={styles.profileHeader}>
              <div className={styles.profileIdentity}>
                <Avatar nome={perfil.nome} fotoUrl={perfil.fotoUrl} tamanho="lg" />
                <div className={styles.profileIdentityText}>
                  <h1 className={styles.profileName}>{perfil.nome}</h1>
                  <p className={styles.profileSubtitle}>
                    {ehProprioPerfil ? 'Meu perfil estudantil' : 'Perfil de estudante'}
                  </p>
                </div>
              </div>

              {ehProprioPerfil && (
                <div className={styles.profileActions}>
                  <Link to="/perfil/editar" className={styles.primaryLink}>
                    Editar perfil
                  </Link>
                </div>
              )}
            </header>

            <dl className={styles.detailsList}>
              {ehProprioPerfil && (
                <div className={styles.detailItem}>
                  <dt>E-mail institucional</dt>
                  <dd>{formatarCampoOpcional(perfil.email)}</dd>
                </div>
              )}

              <div className={styles.detailItem}>
                <dt>Curso</dt>
                <dd>{formatarCampoOpcional(perfil.curso?.nome)}</dd>
              </div>

              <div className={styles.detailItem}>
                <dt>Telefone / WhatsApp</dt>
                <dd>{formatarCampoOpcional(perfil.telefone)}</dd>
              </div>
            </dl>
          </>
        )}
      </section>

      <section className={styles.adsSection} aria-labelledby="perfil-anuncios-titulo">
        <div className={styles.sectionHeader}>
          <h2 id="perfil-anuncios-titulo" className={styles.sectionTitle}>
            {tituloSecaoAnuncios}
          </h2>
        </div>

        {carregandoAnunciosInicial && (
          <div className={styles.centeredState}>
            <LoadingSpinner label="Carregando anúncios..." />
          </div>
        )}

        {!carregandoAnunciosInicial && erroAnuncios && (
          <AlertMessage
            variant="error"
            title="Não foi possível carregar os anúncios"
            onRetry={onRecarregarAnuncios}
          >
            {erroAnuncios.mensagem}
          </AlertMessage>
        )}

        {!carregandoAnunciosInicial &&
          !erroAnuncios &&
          !atualizandoAnuncios &&
          anuncios &&
          anuncios.itens.length === 0 && (
            ehProprioPerfil ? (
              <EmptyState
                titulo="Você ainda não publicou nenhum anúncio"
                descricao="Compartilhe livros, eletrônicos, materiais acadêmicos ou outros itens com estudantes do IFPB Cajazeiras."
                acao={
                  <Link to="/anuncios/novo" className={styles.primaryLink}>
                    Publicar anúncio
                  </Link>
                }
              />
            ) : (
              <EmptyState
                titulo="Este estudante não possui anúncios ativos no momento"
                descricao="Quando houver itens disponíveis para venda ou doação, eles aparecerão aqui."
              />
            )
          )}

        {!carregandoAnunciosInicial && anuncios && anuncios.itens.length > 0 && (
          <div className={styles.resultsSection} aria-busy={atualizandoAnuncios}>
            {atualizandoAnuncios && (
              <p className={styles.updatingBanner} role="status" aria-live="polite">
                Atualizando anúncios...
              </p>
            )}

            <div className={`${styles.grid} ${atualizandoAnuncios ? styles.gridUpdating : ''}`}>
              {anuncios.itens.map((item) => (
                <Link key={item.id} to={`/anuncios/${item.id}`} className={styles.cardLink}>
                  <AnuncioCard
                    titulo={item.titulo}
                    capaUrl={item.capaUrl}
                    categoriaNome={item.categoria.nome}
                    estadoConservacaoRotulo={obterRotuloEstadoConservacao(item.estadoConservacao)}
                    estadoConservacaoVariant={obterVarianteEstadoConservacao(item.estadoConservacao)}
                    estadoAnuncioRotulo={ehProprioPerfil ? obterRotuloEstado(item.estado) : undefined}
                    estadoAnuncioVariant={
                      ehProprioPerfil ? obterVarianteEstadoAnuncio(item.estado) : undefined
                    }
                    anuncianteNome={item.anunciante.nome}
                    dataPublicacaoFormatada={formatarDataPublicacaoPTBR(item.publicadoEm)}
                    precoFormatado={
                      item.modalidade === 'venda' && item.preco !== null
                        ? formatarPrecoBRL(item.preco)
                        : null
                    }
                  />
                </Link>
              ))}
            </div>

            <Pagination
              paginaAtual={anuncios.pagina}
              totalPaginas={anuncios.totalPaginas}
              totalItens={anuncios.total}
              desabilitada={atualizandoAnuncios}
              aoMudarPagina={onMudarPagina}
            />
          </div>
        )}
      </section>
    </div>
  );
}
