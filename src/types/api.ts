export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiError {
  status: number;
  mensagem: string;
  campos?: Record<string, string>;
}

export interface ApiRequestOptions {
  method?: HttpMethod;
  body?: unknown;
  autenticado?: boolean;
  ignorarExpiracaoSessao?: boolean;
  signal?: AbortSignal;
}

export interface ApiClientConfig {
  baseUrl: string;
  getToken: () => string | null;
  onSessaoExpirada: () => void;
}
