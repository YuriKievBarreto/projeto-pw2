import { Link } from 'react-router-dom';
import { AlertMessage } from '../components/ui/AlertMessage/AlertMessage';
import styles from './EmConstrucaoPage.module.css';

export interface EmConstrucaoPageProps {
  titulo: string;
}

export function EmConstrucaoPage({ titulo }: EmConstrucaoPageProps) {
  return (
    <section className={styles.container} aria-labelledby="em-construcao-titulo">
      <h1 id="em-construcao-titulo" className={styles.title}>
        {titulo}
      </h1>
      <AlertMessage variant="info" title="Página em construção">
        Esta funcionalidade faz parte da Etapa 1 e será entregue nos próximos requisitos.
      </AlertMessage>
      <p className={styles.backLink}>
        <Link to="/vendas">Voltar para Vendas</Link>
      </p>
    </section>
  );
}
