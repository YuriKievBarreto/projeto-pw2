import { useId, type ReactNode } from 'react';
import styles from './EmptyState.module.css';

export interface EmptyStateProps {
  titulo: string;
  descricao: string;
  acao?: ReactNode;
}

export function EmptyState({ titulo, descricao, acao }: EmptyStateProps) {
  const tituloId = useId();

  return (
    <section className={styles.estado} aria-labelledby={tituloId}>
      <div className={styles.mensagem} role="status">
        <h2 id={tituloId} className={styles.titulo}>{titulo}</h2>
        <p className={styles.descricao}>{descricao}</p>
      </div>
      {acao != null && <div className={styles.acao}>{acao}</div>}
    </section>
  );
}
