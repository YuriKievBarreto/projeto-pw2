import { Link } from 'react-router-dom';
import { AlertMessage } from '../../components/ui/AlertMessage/AlertMessage';
import styles from './AdminLoginPlaceholderPage.module.css';

export function AdminLoginPlaceholderPage() {
  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby="admin-login-titulo">
        <p className={styles.brand}>Marketplace IFPB Cajazeiras</p>
        <h1 id="admin-login-titulo" className={styles.title}>
          Acesso administrativo
        </h1>
        <AlertMessage variant="info" title="Área reservada para a Etapa 2">
          A autenticação e o painel de administração serão disponibilizados na Etapa 2 do projeto.
        </AlertMessage>
        <p className={styles.actions}>
          <Link to="/login">Ir para o login de estudante</Link>
        </p>
      </section>
    </main>
  );
}
