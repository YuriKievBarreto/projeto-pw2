import { createSlice } from '@reduxjs/toolkit';
import type { AnunciosState } from '../../types/anuncio';
import { sair, sessaoExpiradaEmUsoAtivo } from './authSlice';

const initialState: AnunciosState = {
  anuncioAtual: null,
  statusBusca: 'idle',
  erroBusca: null,
  naoEncontrado: false,
  statusSalvamento: 'idle',
  erroSalvamento: null,
  statusAlteracaoEstado: 'idle',
  erroAlteracaoEstado: null,
};

const anunciosSlice = createSlice({
  name: 'anuncios',
  initialState,
  reducers: {
    limparAnuncioAtual() {
      return initialState;
    },
    limparErrosAnuncio(state) {
      state.erroBusca = null;
      state.erroSalvamento = null;
      state.erroAlteracaoEstado = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sair.fulfilled, () => initialState)
      .addCase(sessaoExpiradaEmUsoAtivo, () => initialState);
  },
});

export const { limparAnuncioAtual, limparErrosAnuncio } = anunciosSlice.actions;
export const anunciosReducer = anunciosSlice.reducer;
export default anunciosSlice.reducer;
