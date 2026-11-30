import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  alterarEstadoAnuncioApi,
  buscarAnuncioPorId,
  criarAnuncioApi,
  editarAnuncioApi,
} from '../../services/api/anunciosService';
import type { ApiError } from '../../types/api';
import type {
  AnuncioDetalhe,
  AnunciosState,
  EdicaoAnuncioPayload,
  EstadoAnuncio,
  NovoAnuncioPayload,
} from '../../types/anuncio';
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

export const buscarAnuncio = createAsyncThunk<
  AnuncioDetalhe,
  number,
  { rejectValue: ApiError }
>('anuncios/buscar', async (id, { rejectWithValue, signal }) => {
  if (!Number.isSafeInteger(id) || id <= 0) {
    return rejectWithValue({
      status: 404,
      mensagem: 'Anúncio não encontrado.',
    });
  }

  try {
    return await buscarAnuncioPorId(id, signal);
  } catch (erro) {
    return rejectWithValue(
      extrairApiError(erro, 'Não foi possível carregar o anúncio. Tente novamente.'),
    );
  }
});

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

export const editarAnuncio = createAsyncThunk<
  AnuncioDetalhe,
  { id: number; dados: EdicaoAnuncioPayload },
  { rejectValue: ApiError }
>('anuncios/editar', async ({ id, dados }, { rejectWithValue }) => {
  try {
    return await editarAnuncioApi(id, dados);
  } catch (erro) {
    return rejectWithValue(
      extrairApiError(erro, 'Não foi possível salvar as alterações do anúncio. Tente novamente.'),
    );
  }
});

export const alterarEstadoAnuncio = createAsyncThunk<
  AnuncioDetalhe,
  { id: number; estado: EstadoAnuncio },
  { rejectValue: ApiError }
>('anuncios/alterarEstado', async ({ id, estado }, { rejectWithValue }) => {
  try {
    return await alterarEstadoAnuncioApi(id, { estado });
  } catch (erro) {
    return rejectWithValue(
      extrairApiError(erro, 'Não foi possível alterar o estado do anúncio. Tente novamente.'),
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
      .addCase(buscarAnuncio.pending, (state) => {
        state.statusBusca = 'loading';
        state.erroBusca = null;
        state.naoEncontrado = false;
        state.anuncioAtual = null;
      })
      .addCase(buscarAnuncio.fulfilled, (state, action) => {
        state.statusBusca = 'succeeded';
        state.anuncioAtual = action.payload;
        state.erroBusca = null;
        state.naoEncontrado = false;
      })
      .addCase(buscarAnuncio.rejected, (state, action) => {
        if (action.meta.aborted) {
          return;
        }
        const erro = action.payload ?? {
          status: 0,
          mensagem: 'Não foi possível carregar o anúncio. Tente novamente.',
        };
        state.statusBusca = 'failed';
        state.anuncioAtual = null;
        state.naoEncontrado = erro.status === 404;
        state.erroBusca = erro;
      })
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
      .addCase(editarAnuncio.pending, (state) => {
        state.statusSalvamento = 'loading';
        state.erroSalvamento = null;
      })
      .addCase(editarAnuncio.fulfilled, (state, action) => {
        state.statusSalvamento = 'succeeded';
        state.anuncioAtual = action.payload;
        state.naoEncontrado = false;
        state.erroSalvamento = null;
      })
      .addCase(editarAnuncio.rejected, (state, action) => {
        state.statusSalvamento = 'failed';
        state.erroSalvamento = action.payload ?? {
          status: 0,
          mensagem: 'Não foi possível salvar as alterações do anúncio. Tente novamente.',
        };
      })
      .addCase(alterarEstadoAnuncio.pending, (state) => {
        state.statusAlteracaoEstado = 'loading';
        state.erroAlteracaoEstado = null;
      })
      .addCase(alterarEstadoAnuncio.fulfilled, (state, action) => {
        state.statusAlteracaoEstado = 'succeeded';
        state.anuncioAtual = action.payload;
        state.erroAlteracaoEstado = null;
      })
      .addCase(alterarEstadoAnuncio.rejected, (state, action) => {
        state.statusAlteracaoEstado = 'failed';
        state.erroAlteracaoEstado = action.payload ?? {
          status: 0,
          mensagem: 'Não foi possível alterar o estado do anúncio. Tente novamente.',
        };
      })
      .addCase(sair.fulfilled, () => initialState)
      .addCase(sessaoExpiradaEmUsoAtivo, () => initialState);
  },
});

export const { limparAnuncioAtual, limparErrosAnuncio } = anunciosSlice.actions;
export const anunciosReducer = anunciosSlice.reducer;
export default anunciosSlice.reducer;
