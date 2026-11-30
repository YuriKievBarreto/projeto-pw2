import { Link } from 'react-router-dom';
import styles from './AnuncioEstadoFeedback.module.css';

export interface AnuncioEstadoFeedbackProps {
  tipo: 'nao-encontrado' | 'acesso-negado';
  anuncioId?: number;
}

export function AnuncioEstadoFeedback({ tipo, anuncioId }: AnuncioEstadoFeedbackProps) {
  if (tipo === 'acesso-negado') {
    return (
      <section className={styles.wrapper} aria-labelledby="feedback-acesso-negado">
        <div className={styles.card}>
          <h1 id="feedback-acesso-negado" className={styles.title}>
            Acesso negado
          </h1>
          <p className={styles.description}>
            Apenas o estudante anunciante pode editar este anúncio.
          </p>
          <div className={styles.actions}>
            {typeof anuncioId === 'number' && (
              <Link to={`/anuncios/${anuncioId}`} className={styles.primaryLink}>
                Voltar ao anúncio
              </Link>
            )}
            <Link to="/vendas" className={styles.secondaryLink}>
              Ver anúncios à venda
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.wrapper} aria-labelledby="feedback-nao-encontrado">
      <div className={styles.card}>
        <h1 id="feedback-nao-encontrado" className={styles.title}>
          Anúncio não encontrado
        </h1>
        <p className={styles.description}>
          O anúncio solicitado não existe ou não está mais disponível neste endereço.
        </p>
        <div className={styles.actions}>
          <Link to="/vendas" className={styles.primaryLink}>
            Ver vendas
          </Link>
          <Link to="/doacoes" className={styles.secondaryLink}>
            Ver doações
          </Link>
        </div>
      </div>
    </section>
  );
}
