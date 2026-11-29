import { configureStore } from '@reduxjs/toolkit';
import { configurarApiClient } from '../services/api/apiClient';
import { tokenStorage } from '../services/storage/tokenStorage';
import { anunciosReducer } from './slices/anunciosSlice';
import { authReducer, sessaoExpiradaEmUsoAtivo } from './slices/authSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    anuncios: anunciosReducer,
  },
});

configurarApiClient({
  getToken: () => store.getState().auth.token ?? tokenStorage.obter(),
  onSessaoExpirada: () => {
    store.dispatch(sessaoExpiradaEmUsoAtivo());
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
