import { Link } from 'react-router-dom';
import styles from './PerfilPages.module.css';

export function PerfilNaoEncontrado() {
  return (
    <section className={styles.notFoundWrapper} aria-labelledby="perfil-nao-encontrado-titulo">
      <div className={styles.notFoundCard}>
        <h1 id="perfil-nao-encontrado-titulo" className={styles.notFoundTitle}>
          Estudante não encontrado
        </h1>
        <p className={styles.notFoundDescription}>
          O perfil solicitado não existe ou não está mais disponível neste endereço.
        </p>
        <div className={styles.notFoundActions}>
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
