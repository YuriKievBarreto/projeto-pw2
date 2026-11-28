import { useEffect } from 'react';
import { AppRouter } from './routes/AppRouter';
import { tokenStorage } from './services/storage/tokenStorage';
import { useAppDispatch } from './store/hooks';
import { restaurarSessao } from './store/slices/authSlice';

export function App() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (tokenStorage.obter()) {
      void dispatch(restaurarSessao());
    }
  }, [dispatch]);

  return <AppRouter />;
}

export default App;
