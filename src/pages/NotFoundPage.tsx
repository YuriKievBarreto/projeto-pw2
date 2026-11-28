import { Link } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';

export function NotFoundPage() {
  const autenticado = useAppSelector((state) => Boolean(state.auth.usuario && state.auth.token));

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--space-6) var(--space-4)',
      }}
    >
      <section
        style={{
          maxWidth: '440px',
          width: '100%',
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-md)',
          padding: 'var(--space-8) var(--space-6)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-3)',
          textAlign: 'center',
        }}
        aria-labelledby="not-found-titulo"
      >
        <h1 id="not-found-titulo" style={{ margin: 0, fontSize: 'var(--font-size-xl)' }}>
          Página não encontrada
        </h1>
        <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
          O endereço informado não existe ou não está disponível.
        </p>
        <p style={{ margin: 0, fontSize: 'var(--font-size-sm)' }}>
          <Link to={autenticado ? '/vendas' : '/login'}>
            {autenticado ? 'Voltar para Vendas' : 'Ir para o login'}
          </Link>
        </p>
      </section>
    </main>
  );
}
