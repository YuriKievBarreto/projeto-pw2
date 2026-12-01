import { useState } from 'react';
import { StatusBadge, type StatusBadgeVariant } from '../StatusBadge/StatusBadge';
import styles from './AnuncioCard.module.css';

export interface AnuncioCardProps {
  titulo: string;
  capaUrl: string | null;
  categoriaNome: string;
  estadoConservacaoRotulo: string;
  estadoConservacaoVariant?: StatusBadgeVariant;
  estadoAnuncioRotulo?: string;
  estadoAnuncioVariant?: StatusBadgeVariant;
  anuncianteNome: string;
  dataPublicacaoFormatada: string;
  precoFormatado?: string | null;
}

function FotoCapa({ url }: { url: string | null }) {
  const [falhou, setFalhou] = useState(false);

  if (!url || falhou) {
    return <span className={styles.fallback}>Foto indisponível</span>;
  }

  return (
    <img
      className={styles.imagem}
      src={url}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setFalhou(true)}
    />
  );
}

export function AnuncioCard({
  titulo,
  capaUrl,
  categoriaNome,
  estadoConservacaoRotulo,
  estadoConservacaoVariant,
  estadoAnuncioRotulo,
  estadoAnuncioVariant,
  anuncianteNome,
  dataPublicacaoFormatada,
  precoFormatado,
}: AnuncioCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.capa}>
        <FotoCapa key={capaUrl} url={capaUrl} />
      </div>
      <div className={styles.conteudo}>
        {estadoAnuncioRotulo ? (
          <div className={styles.cabecalho}>
            <h2 className={styles.titulo}>{titulo}</h2>
            <StatusBadge label={estadoAnuncioRotulo} variant={estadoAnuncioVariant} />
          </div>
        ) : (
          <h2 className={styles.titulo}>{titulo}</h2>
        )}
        {precoFormatado && <p className={styles.preco}>{precoFormatado}</p>}
        <div className={styles.detalhes}>
          <span>{categoriaNome}</span>
          <StatusBadge label={estadoConservacaoRotulo} variant={estadoConservacaoVariant} />
        </div>
        <p className={styles.publicacao}>
          {anuncianteNome} · {dataPublicacaoFormatada}
        </p>
      </div>
    </article>
  );
}
