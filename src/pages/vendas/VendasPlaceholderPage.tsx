import { AlertMessage } from '../../components/ui/AlertMessage/AlertMessage';
import { useAppSelector } from '../../store/hooks';

export function VendasPlaceholderPage() {
  const usuario = useAppSelector((state) => state.auth.usuario);

  return (
    <section
      style={{
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-6)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-4)',
      }}
      aria-labelledby="vendas-titulo"
    >
      <h1 id="vendas-titulo" style={{ margin: 0, fontSize: 'var(--font-size-xl)' }}>
        Itens à venda
      </h1>

      <AlertMessage variant="success" title="Sessão autenticada">
        {usuario
          ? `Bem-vindo(a), ${usuario.nome} (${usuario.email})${usuario.curso ? ` — ${usuario.curso.nome}` : ''}.`
          : 'Você está autenticado na área de estudante.'}
      </AlertMessage>

      <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
        A listagem completa e os filtros de busca de vendas serão implementados no RF04.
      </p>
    </section>
  );
}
