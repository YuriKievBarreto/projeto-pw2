import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { AlertMessage } from '../components/ui/AlertMessage/AlertMessage';
import { LoadingSpinner } from '../components/ui/LoadingSpinner/LoadingSpinner';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { restaurarSessao } from '../store/slices/authSlice';

export function ProtectedStudentRoute() {
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { usuario, token, statusRestauracao, erro } = useAppSelector((state) => state.auth);

  if (statusRestauracao === 'loading') {
    return <LoadingSpinner fullscreen label="Verificando sessão..." />;
  }

  if (statusRestauracao === 'failed' && token && !usuario && erro) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.5rem',
        }}
      >
        <div style={{ maxWidth: '440px', width: '100%' }}>
          <AlertMessage
            variant="error"
            title="Não foi possível verificar sua sessão"
            onRetry={() => {
              void dispatch(restaurarSessao());
            }}
          >
            {erro.mensagem}
          </AlertMessage>
        </div>
      </div>
    );
  }

  if (!usuario || !token) {
    const origem = `${location.pathname}${location.search}`;
    return <Navigate to="/login" replace state={{ from: origem }} />;
  }

  return <Outlet />;
}
