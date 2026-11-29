import type { ApiClientConfig, ApiError, ApiRequestOptions } from '../../types/api';

const DEFAULT_API_URL = 'http://localhost:8080';

let config: ApiClientConfig = {
  baseUrl: (import.meta.env.VITE_API_URL ?? DEFAULT_API_URL).replace(/\/+$/, ''),
  getToken: () => null,
  onSessaoExpirada: () => {},
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function extrairStringNaoVazia(record: Record<string, unknown>, chaves: string[]): string | null {
  for (const chave of chaves) {
    const valor = record[chave];
    if (typeof valor === 'string' && valor.trim().length > 0) {
      return valor.trim();
    }
  }
  return null;
}

function extrairCamposErro(record: Record<string, unknown>): Record<string, string> | undefined {
  for (const chave of ['campos', 'erros', 'errors']) {
    const bruto = record[chave];
    if (!isRecord(bruto)) {
      continue;
    }

    const resultado: Record<string, string> = {};
    for (const [campo, mensagem] of Object.entries(bruto)) {
      if (typeof mensagem === 'string' && mensagem.trim().length > 0) {
        resultado[campo] = mensagem.trim();
      }
    }

    if (Object.keys(resultado).length > 0) {
      return resultado;
    }
  }

  return undefined;
}

function mensagemPadraoPorStatus(status: number): string {
  if (status === 0) {
    return 'Não foi possível conectar ao servidor. Verifique se a API está em execução e tente novamente.';
  }
  if (status === 400) {
    return 'Dados inválidos. Verifique os campos informados.';
  }
  if (status === 401) {
    return 'Credenciais inválidas ou sessão expirada.';
  }
  if (status === 403) {
    return 'Você não tem permissão para realizar esta ação.';
  }
  if (status === 404) {
    return 'Recurso não encontrado.';
  }
  if (status === 409) {
    return 'E-mail já cadastrado.';
  }
  if (status === 413) {
    return 'Uma ou mais fotos ultrapassam o limite máximo de 5 MB.';
  }
  if (status >= 500) {
    return 'Erro interno no servidor. Tente novamente mais tarde.';
  }
  return 'Não foi possível concluir a requisição. Tente novamente.';
}

/**
 * Normaliza respostas de erro da API para o formato estável `ApiError`,
 * isolando o frontend da pendência sobre o payload real de erros (400, 401, 403, 404, 409, 413).
 */
export function normalizarErroApi(status: number, body: unknown): ApiError {
  if (typeof body === 'string' && body.trim().length > 0) {
    return {
      status,
      mensagem: body.trim(),
    };
  }

  if (isRecord(body)) {
    const mensagem =
      extrairStringNaoVazia(body, ['mensagem', 'message', 'detail', 'error']) ??
      mensagemPadraoPorStatus(status);
    const campos = extrairCamposErro(body);

    return campos ? { status, mensagem, campos } : { status, mensagem };
  }

  return {
    status,
    mensagem: mensagemPadraoPorStatus(status),
  };
}

export function configurarApiClient(partialConfig: Partial<ApiClientConfig>): void {
  config = {
    ...config,
    ...partialConfig,
    baseUrl: (partialConfig.baseUrl ?? config.baseUrl).replace(/\/+$/, ''),
  };
}

async function lerCorpoSeguro(response: Response): Promise<unknown> {
  const texto = await response.text();
  if (texto.trim().length === 0) {
    return null;
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    try {
      return JSON.parse(texto) as unknown;
    } catch {
      return texto;
    }
  }

  try {
    return JSON.parse(texto) as unknown;
  } catch {
    return texto;
  }
}

export const apiClient = {
  async request<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
    const {
      method = 'GET',
      body,
      autenticado = false,
      ignorarExpiracaoSessao = false,
      signal,
    } = options;

    const caminhoNormalizado = path.startsWith('/') ? path : `/${path}`;
    const url = `${config.baseUrl}${caminhoNormalizado}`;

    const headers = new Headers();
    if (autenticado) {
      const token = config.getToken();
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
    }

    let requestBody: BodyInit | undefined;
    if (body instanceof FormData) {
      requestBody = body;
    } else if (body !== undefined) {
      headers.set('Content-Type', 'application/json');
      requestBody = JSON.stringify(body);
    }

    let response: Response;
    try {
      response = await fetch(url, {
        method,
        headers,
        body: requestBody,
        signal,
      });
    } catch {
      throw normalizarErroApi(0, null);
    }

    const corpo = await lerCorpoSeguro(response);

    if (!response.ok) {
      if (response.status === 401 && autenticado && !ignorarExpiracaoSessao) {
        config.onSessaoExpirada();
      }
      throw normalizarErroApi(response.status, corpo);
    }

    return corpo as T;
  },
};
