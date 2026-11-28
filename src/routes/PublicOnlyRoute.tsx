import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { LoadingSpinner } from '../components/ui/LoadingSpinner/LoadingSpinner';
import { useAppSelector } from '../store/hooks';

export interface PublicOnlyRouteProps {
  respeitarDestinoAnterior?: boolean;
}

function extrairDestinoSeguro(state: unknown): string | null {
  if (typeof state !== 'object' || state === null || !('from' in state)) {
    return null;
  }

  const from = (state as { from: unknown }).from;
  if (typeof from !== 'string') {
    return null;
  }

  if (!from.startsWith('/') || from.startsWith('//')) {
    return null;
  }

  const caminhoSemQuery = from.split('?')[0];
  if (
    caminhoSemQuery === '/login' ||
    caminhoSemQuery === '/cadastro' ||
    caminhoSemQuery === '/admin/login'
  ) {
    return null;
  }

  return from;
}

export function PublicOnlyRoute({ respeitarDestinoAnterior = false }: PublicOnlyRouteProps) {
  const location = useLocation();
  const { usuario, token, statusRestauracao } = useAppSelector((state) => state.auth);

  if (statusRestauracao === 'loading') {
    return <LoadingSpinner fullscreen label="Verificando sessão..." />;
  }

  if (usuario && token) {
    const destinoAnterior = respeitarDestinoAnterior
      ? extrairDestinoSeguro(location.state)
      : null;
    return <Navigate to={destinoAnterior ?? '/vendas'} replace />;
  }

  return <Outlet />;
}
