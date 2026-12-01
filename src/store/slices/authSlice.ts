import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  autenticarEstudante,
  cadastrarEstudante,
  obterUsuarioAtual,
} from '../../services/api/authService';
import {
  atualizarMeuPerfil,
  atualizarMinhaFoto,
} from '../../services/api/usuariosService';
import { tokenStorage } from '../../services/storage/tokenStorage';
import type { ApiError } from '../../types/api';
import type {
  AtualizarUsuarioRequest,
  AuthState,
  CadastroRequest,
  LoginRequest,
  SessaoResposta,
  UsuarioLogado,
} from '../../types/auth';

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

export const cadastrar = createAsyncThunk<
  SessaoResposta,
  CadastroRequest,
  { rejectValue: ApiError }
>('auth/cadastrar', async (dados, { rejectWithValue }) => {
  try {
    const sessao = await cadastrarEstudante(dados);
    tokenStorage.salvar(sessao.token);
    return sessao;
  } catch (erro) {
    return rejectWithValue(
      extrairApiError(erro, 'Não foi possível concluir o cadastro. Tente novamente.'),
    );
  }
});

export const entrar = createAsyncThunk<
  SessaoResposta,
  LoginRequest,
  { rejectValue: ApiError }
>('auth/entrar', async (credenciais, { rejectWithValue }) => {
  try {
    const sessao = await autenticarEstudante(credenciais);
    tokenStorage.salvar(sessao.token);
    return sessao;
  } catch (erro) {
    const apiError = extrairApiError(
      erro,
      'Não foi possível entrar no momento. Tente novamente.',
    );
    if (apiError.status === 401) {
      return rejectWithValue({
        ...apiError,
        mensagem:
          apiError.mensagem === 'Credenciais inválidas ou sessão expirada.'
            ? 'E-mail ou senha incorretos.'
            : apiError.mensagem,
      });
    }
    return rejectWithValue(apiError);
  }
});

export const restaurarSessao = createAsyncThunk<
  UsuarioLogado | null,
  void,
  { rejectValue: ApiError }
>('auth/restaurarSessao', async (_, { rejectWithValue }) => {
  const token = tokenStorage.obter();
  if (!token) {
    return null;
  }

  try {
    return await obterUsuarioAtual();
  } catch (erro) {
    const apiError = extrairApiError(
      erro,
      'Não foi possível verificar sua sessão. Tente novamente.',
    );
    if (apiError.status === 401) {
      tokenStorage.remover();
      return null;
    }
    return rejectWithValue(apiError);
  }
});

export const sair = createAsyncThunk<void, void>('auth/sair', async () => {
  tokenStorage.remover();
});

function mesclarUsuarioAtualizado(
  atual: UsuarioLogado | null,
  recebido: UsuarioLogado,
): UsuarioLogado {
  if (!atual) {
    return recebido;
  }

  return {
    ...atual,
    ...recebido,
    id: typeof recebido.id === 'number' && recebido.id > 0 ? recebido.id : atual.id,
    email: recebido.email || atual.email,
    papel: recebido.papel || atual.papel,
  };
}

export const atualizarPerfil = createAsyncThunk<
  UsuarioLogado,
  AtualizarUsuarioRequest,
  { rejectValue: ApiError }
>('auth/atualizarPerfil', async (dados, { rejectWithValue }) => {
  try {
    return await atualizarMeuPerfil(dados);
  } catch (erro) {
    return rejectWithValue(
      extrairApiError(erro, 'Não foi possível atualizar os dados do perfil. Tente novamente.'),
    );
  }
});

export const atualizarFotoPerfil = createAsyncThunk<
  UsuarioLogado,
  File,
  { rejectValue: ApiError }
>('auth/atualizarFotoPerfil', async (arquivo, { rejectWithValue }) => {
  try {
    return await atualizarMinhaFoto(arquivo);
  } catch (erro) {
    return rejectWithValue(
      extrairApiError(erro, 'Não foi possível enviar a foto de perfil. Tente novamente.'),
    );
  }
});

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
  statusAtualizacaoPerfil: 'idle',
  erroAtualizacaoPerfil: null,
  statusAtualizacaoFoto: 'idle',
  erroAtualizacaoFoto: null,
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
    limparErroAtualizacaoPerfil(state) {
      state.erroAtualizacaoPerfil = null;
      if (state.statusAtualizacaoPerfil !== 'loading') {
        state.statusAtualizacaoPerfil = 'idle';
      }
    },
    limparErroAtualizacaoFoto(state) {
      state.erroAtualizacaoFoto = null;
      if (state.statusAtualizacaoFoto !== 'loading') {
        state.statusAtualizacaoFoto = 'idle';
      }
    },
    sessaoExpiradaEmUsoAtivo(state) {
      tokenStorage.remover();
      state.usuario = null;
      state.token = null;
      state.expiraEm = null;
      state.statusRequisicao = 'idle';
      state.statusRestauracao = 'succeeded';
      state.erro = null;
      state.avisoSessaoExpirada = 'Sua sessão expirou. Faça login novamente.';
      state.statusAtualizacaoPerfil = 'idle';
      state.erroAtualizacaoPerfil = null;
      state.statusAtualizacaoFoto = 'idle';
      state.erroAtualizacaoFoto = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(cadastrar.pending, (state) => {
        state.statusRequisicao = 'loading';
        state.erro = null;
      })
      .addCase(cadastrar.fulfilled, (state, action) => {
        state.statusRequisicao = 'succeeded';
        state.statusRestauracao = 'succeeded';
        state.usuario = action.payload.usuario;
        state.token = action.payload.token;
        state.expiraEm = action.payload.expiraEm;
        state.erro = null;
        state.avisoSessaoExpirada = null;
      })
      .addCase(cadastrar.rejected, (state, action) => {
        state.statusRequisicao = 'failed';
        state.erro = action.payload ?? {
          status: 0,
          mensagem: 'Não foi possível concluir o cadastro.',
        };
      })
      .addCase(entrar.pending, (state) => {
        state.statusRequisicao = 'loading';
        state.erro = null;
      })
      .addCase(entrar.fulfilled, (state, action) => {
        state.statusRequisicao = 'succeeded';
        state.statusRestauracao = 'succeeded';
        state.usuario = action.payload.usuario;
        state.token = action.payload.token;
        state.expiraEm = action.payload.expiraEm;
        state.erro = null;
        state.avisoSessaoExpirada = null;
      })
      .addCase(entrar.rejected, (state, action) => {
        state.statusRequisicao = 'failed';
        state.erro = action.payload ?? {
          status: 0,
          mensagem: 'Não foi possível entrar.',
        };
      })
      .addCase(restaurarSessao.pending, (state) => {
        state.statusRestauracao = 'loading';
        state.erro = null;
      })
      .addCase(restaurarSessao.fulfilled, (state, action) => {
        state.statusRestauracao = 'succeeded';
        if (action.payload) {
          state.usuario = action.payload;
          state.token = tokenStorage.obter();
        } else {
          state.usuario = null;
          state.token = null;
          state.expiraEm = null;
        }
        state.erro = null;
      })
      .addCase(restaurarSessao.rejected, (state, action) => {
        state.statusRestauracao = 'failed';
        state.usuario = null;
        state.erro = action.payload ?? {
          status: 0,
          mensagem: 'Não foi possível verificar sua sessão.',
        };
      })
      .addCase(atualizarPerfil.pending, (state) => {
        state.statusAtualizacaoPerfil = 'loading';
        state.erroAtualizacaoPerfil = null;
      })
      .addCase(atualizarPerfil.fulfilled, (state, action) => {
        state.statusAtualizacaoPerfil = 'succeeded';
        state.erroAtualizacaoPerfil = null;
        state.usuario = mesclarUsuarioAtualizado(state.usuario, action.payload);
      })
      .addCase(atualizarPerfil.rejected, (state, action) => {
        const erro = action.payload ?? {
          status: 0,
          mensagem: 'Não foi possível atualizar os dados do perfil. Tente novamente.',
        };
        if (erro.status === 401) {
          state.statusAtualizacaoPerfil = 'idle';
          state.erroAtualizacaoPerfil = null;
          return;
        }
        state.statusAtualizacaoPerfil = 'failed';
        state.erroAtualizacaoPerfil = erro;
      })
      .addCase(atualizarFotoPerfil.pending, (state) => {
        state.statusAtualizacaoFoto = 'loading';
        state.erroAtualizacaoFoto = null;
      })
      .addCase(atualizarFotoPerfil.fulfilled, (state, action) => {
        state.statusAtualizacaoFoto = 'succeeded';
        state.erroAtualizacaoFoto = null;
        state.usuario = mesclarUsuarioAtualizado(state.usuario, action.payload);
      })
      .addCase(atualizarFotoPerfil.rejected, (state, action) => {
        const erro = action.payload ?? {
          status: 0,
          mensagem: 'Não foi possível enviar a foto de perfil. Tente novamente.',
        };
        if (erro.status === 401) {
          state.statusAtualizacaoFoto = 'idle';
          state.erroAtualizacaoFoto = null;
          return;
        }
        state.statusAtualizacaoFoto = 'failed';
        state.erroAtualizacaoFoto = erro;
      })
      .addCase(sair.fulfilled, (state) => {
        state.usuario = null;
        state.token = null;
        state.expiraEm = null;
        state.statusRequisicao = 'idle';
        state.statusRestauracao = 'succeeded';
        state.erro = null;
        state.avisoSessaoExpirada = null;
        state.statusAtualizacaoPerfil = 'idle';
        state.erroAtualizacaoPerfil = null;
        state.statusAtualizacaoFoto = 'idle';
        state.erroAtualizacaoFoto = null;
      });
  },
});

export const {
  limparErro,
  limparAvisoSessaoExpirada,
  limparErroAtualizacaoPerfil,
  limparErroAtualizacaoFoto,
  sessaoExpiradaEmUsoAtivo,
} = authSlice.actions;
export const authReducer = authSlice.reducer;
export default authSlice.reducer;
