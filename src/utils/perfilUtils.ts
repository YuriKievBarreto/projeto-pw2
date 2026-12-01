import type { StatusBadgeVariant } from '../components/ui/StatusBadge/StatusBadge';
import type { EstadoAnuncio } from '../types/anuncio';
import type { AtualizarUsuarioRequest } from '../types/auth';

export const PERFIL_LIMITES = {
  nomeMax: 100,
} as const;

export const TELEFONE_PERFIL_REGEX = /^[0-9()+\-\s]{8,20}$/;

export interface EditarPerfilFormValores {
  nome: string;
  cursoId: string;
  telefone: string;
}

export type CampoEditarPerfil = keyof EditarPerfilFormValores;
export type ErrosEditarPerfil = Partial<Record<CampoEditarPerfil, string>>;

function extrairCaracteresValidados(palavra: string): string[] {
  const letrasOuDigitos = Array.from(palavra).filter((caractere) =>
    /[\p{L}\p{N}]/u.test(caractere),
  );
  return letrasOuDigitos.length > 0 ? letrasOuDigitos : Array.from(palavra);
}

/**
 * Calcula até 2 iniciais para o avatar tratando espaços sobrando, nome com uma palavra
 * e letras acentuadas em português.
 */
export function obterIniciaisNome(nome: string): string {
  const normalizado = nome.trim().replace(/\s+/g, ' ');
  if (normalizado.length === 0) {
    return '?';
  }

  const palavras = normalizado.split(' ').filter((parte) => parte.length > 0);
  if (palavras.length === 0) {
    return '?';
  }

  if (palavras.length === 1) {
    const caracteres = extrairCaracteresValidados(palavras[0]);
    return caracteres.slice(0, 2).join('').toLocaleUpperCase('pt-BR') || '?';
  }

  const primeira = extrairCaracteresValidados(palavras[0])[0] ?? '';
  const ultima = extrairCaracteresValidados(palavras[palavras.length - 1])[0] ?? '';
  const iniciais = `${primeira}${ultima}`.toLocaleUpperCase('pt-BR');

  return iniciais.length > 0 ? iniciais : '?';
}

/**
 * Valida o parâmetro `:id` da rota `/usuarios/:id` sem disparar requisição para valores inválidos.
 */
export function parseIdUsuarioParam(rawId: string | undefined): number | null {
  if (!rawId || !/^\d+$/.test(rawId)) {
    return null;
  }

  const parsed = Number(rawId);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return null;
  }

  return parsed;
}

export interface ValidarEdicaoPerfilOpcoes {
  cursosIdsValidos?: number[];
}

export function validarEdicaoPerfil(
  valores: EditarPerfilFormValores,
  opcoes: ValidarEdicaoPerfilOpcoes = {},
): ErrosEditarPerfil {
  const erros: ErrosEditarPerfil = {};

  const nomeLimpo = valores.nome.trim();
  if (nomeLimpo.length === 0) {
    erros.nome = 'Informe seu nome completo.';
  } else if (nomeLimpo.length > PERFIL_LIMITES.nomeMax) {
    erros.nome = `O nome deve ter no máximo ${PERFIL_LIMITES.nomeMax} caracteres.`;
  }

  const cursoIdNumero = Number(valores.cursoId);
  if (
    valores.cursoId.trim().length === 0 ||
    !Number.isInteger(cursoIdNumero) ||
    cursoIdNumero <= 0
  ) {
    erros.cursoId = 'Selecione o seu curso.';
  } else if (
    opcoes.cursosIdsValidos &&
    opcoes.cursosIdsValidos.length > 0 &&
    !opcoes.cursosIdsValidos.includes(cursoIdNumero)
  ) {
    erros.cursoId = 'Selecione um curso válido.';
  }

  const telefoneLimpo = valores.telefone.trim();
  if (telefoneLimpo.length > 0 && !TELEFONE_PERFIL_REGEX.test(telefoneLimpo)) {
    erros.telefone =
      'Informe um telefone válido com 8 a 20 caracteres (números, espaços, +, - ou parênteses).';
  }

  return erros;
}

export function normalizarEdicaoPerfilRequest(
  valores: EditarPerfilFormValores,
): AtualizarUsuarioRequest {
  const telefoneLimpo = valores.telefone.trim();

  return {
    nome: valores.nome.trim(),
    cursoId: Number(valores.cursoId),
    telefone: telefoneLimpo.length > 0 ? telefoneLimpo : null,
  };
}

export function obterVarianteEstadoAnuncio(estado: EstadoAnuncio): StatusBadgeVariant {
  if (estado === 'ativo') {
    return 'success';
  }
  if (estado === 'reservado') {
    return 'warning';
  }
  if (estado === 'vendido' || estado === 'concluido') {
    return 'info';
  }
  return 'neutral';
}
