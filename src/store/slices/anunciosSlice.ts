import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { criarAnuncioApi } from '../../services/api/anunciosService';
import type { ApiError } from '../../types/api';
import type { AnuncioDetalhe, AnunciosState, NovoAnuncioPayload } from '../../types/anuncio';
import { sair, sessaoExpiradaEmUsoAtivo } from './authSlice';

function isApiError(value: unknown): value is ApiError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'status' in value &&
    'mensagem' in value &&
    typeof (value as { status: unknown }).status === 'number' &&
    typeof (value as { mensagem: unknown }).mensagem === 'string'
  );
}

function extrairApiError(erro: unknown, fallbackMensagem: string): ApiError {
  if (isApiError(erro)) {
    return erro;
  }
  return {
    status: 0,
    mensagem: fallbackMensagem,
  };
}

export const criarAnuncio = createAsyncThunk<
  AnuncioDetalhe,
  NovoAnuncioPayload,
  { rejectValue: ApiError }
>('anuncios/criar', async (dados, { rejectWithValue }) => {
  try {
    return await criarAnuncioApi(dados);
  } catch (erro) {
    return rejectWithValue(
      extrairApiError(erro, 'Não foi possível publicar o anúncio. Tente novamente.'),
    );
  }
});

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
      .addCase(criarAnuncio.pending, (state) => {
        state.statusSalvamento = 'loading';
        state.erroSalvamento = null;
      })
      .addCase(criarAnuncio.fulfilled, (state, action) => {
        state.statusSalvamento = 'succeeded';
        state.anuncioAtual = action.payload;
        state.naoEncontrado = false;
        state.erroSalvamento = null;
      })
      .addCase(criarAnuncio.rejected, (state, action) => {
        state.statusSalvamento = 'failed';
        state.erroSalvamento = action.payload ?? {
          status: 0,
          mensagem: 'Não foi possível publicar o anúncio. Tente novamente.',
        };
      })
      .addCase(sair.fulfilled, () => initialState)
      .addCase(sessaoExpiradaEmUsoAtivo, () => initialState);
  },
});

export const { limparAnuncioAtual, limparErrosAnuncio } = anunciosSlice.actions;
export const anunciosReducer = anunciosSlice.reducer;
export default anunciosSlice.reducer;
