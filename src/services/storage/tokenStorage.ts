const TOKEN_STORAGE_KEY = 'marketplace_ifpb_token';

/**
 * Encapsula a persistência do JWT no navegador.
 * Isolado em módulo único para aplicar limpeza imediata no logout/401
 * e facilitar futura migração caso a API adote cookies HttpOnly.
 */
export const tokenStorage = {
  obter(): string | null {
    try {
      return window.localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  },

  salvar(token: string): void {
    try {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } catch {
      // Ignora falhas de armazenamento (ex.: modo privado restrito)
    }
  },

  remover(): void {
    try {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // Ignora falhas ao remover do storage
    }
  },
};
