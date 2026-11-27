import { createSlice } from '@reduxjs/toolkit';
import { tokenStorage } from '../../services/storage/tokenStorage';
import type { AuthState } from '../../types/auth';

const tokenInicial = tokenStorage.obter();

const initialState: AuthState = {
  usuario: null,
  token: tokenInicial,
  expiraEm: null,
  // Mantém estado de carregamento desde o primeiro render quando há token salvo,
  // evitando exposição de rotas protegidas ou redirecionamento prematuro antes da validação.
  statusRestauracao: tokenInicial ? 'loading' : 'succeeded',
  statusRequisicao: 'idle',
  erro: null,
  avisoSessaoExpirada: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    limparErro(state) {
      state.erro = null;
    },
    limparAvisoSessaoExpirada(state) {
      state.avisoSessaoExpirada = null;
    },
  },
});

export const { limparErro, limparAvisoSessaoExpirada } = authSlice.actions;
export const authReducer = authSlice.reducer;
export default authSlice.reducer;
