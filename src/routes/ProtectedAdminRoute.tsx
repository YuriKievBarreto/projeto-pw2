import { Navigate, Outlet } from 'react-router-dom';
import { LoadingSpinner } from '../components/ui/LoadingSpinner/LoadingSpinner';
import { useAppSelector } from '../store/hooks';

export function ProtectedAdminRoute() {
  const { usuario, token, statusRestauracao } = useAppSelector((state) => state.auth);

  if (statusRestauracao === 'loading') {
    return <LoadingSpinner fullscreen label="Verificando sessão..." />;
  }

  if (!usuario || !token || usuario.papel !== 'administrador') {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}
