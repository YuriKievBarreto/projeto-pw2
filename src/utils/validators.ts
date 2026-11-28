import type { CadastroRequest, LoginRequest } from '../types/auth';

export interface CadastroFormValores {
  nome: string;
  email: string;
  senha: string;
  cursoId: string;
  telefone: string;
}

export type CampoCadastro = keyof CadastroFormValores;
export type ErrosCadastro = Partial<Record<CampoCadastro, string>>;

export interface LoginFormValores {
  email: string;
  senha: string;
}

export type CampoLogin = keyof LoginFormValores;
export type ErrosLogin = Partial<Record<CampoLogin, string>>;

const EMAIL_BASICO_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_ACADEMICO_REGEX = /^[^\s@]+@academico\.ifpb\.edu\.br$/i;
const TELEFONE_REGEX = /^[0-9()+\-\s]{8,20}$/;

export function validarCadastro(valores: CadastroFormValores): ErrosCadastro {
  const erros: ErrosCadastro = {};

  const nomeLimpo = valores.nome.trim();
  if (nomeLimpo.length === 0) {
    erros.nome = 'Informe seu nome completo.';
  } else if (nomeLimpo.length > 100) {
    erros.nome = 'O nome deve ter no máximo 100 caracteres.';
  }

  const emailLimpo = valores.email.trim();
  if (emailLimpo.length === 0) {
    erros.email = 'Informe seu e-mail institucional.';
  } else if (!EMAIL_BASICO_REGEX.test(emailLimpo)) {
    erros.email = 'Informe um endereço de e-mail válido.';
  } else if (!EMAIL_ACADEMICO_REGEX.test(emailLimpo)) {
    erros.email = 'Use um e-mail institucional do domínio @academico.ifpb.edu.br.';
  }

  if (valores.senha.length === 0) {
    erros.senha = 'Informe uma senha.';
  } else if (valores.senha.length < 6 || valores.senha.length > 72) {
    erros.senha = 'A senha deve ter entre 6 e 72 caracteres.';
  }

  const cursoIdNumero = Number(valores.cursoId);
  if (valores.cursoId.trim().length === 0 || !Number.isInteger(cursoIdNumero) || cursoIdNumero <= 0) {
    erros.cursoId = 'Selecione o seu curso.';
  }

  const telefoneLimpo = valores.telefone.trim();
  if (telefoneLimpo.length > 0 && !TELEFONE_REGEX.test(telefoneLimpo)) {
    erros.telefone = 'Informe um telefone válido com 8 a 20 caracteres (números, espaços, +, - ou parênteses).';
  }

  return erros;
}

export function normalizarCadastroRequest(valores: CadastroFormValores): CadastroRequest {
  const telefoneLimpo = valores.telefone.trim();

  return {
    nome: valores.nome.trim(),
    email: valores.email.trim(),
    senha: valores.senha,
    cursoId: Number(valores.cursoId),
    telefone: telefoneLimpo.length > 0 ? telefoneLimpo : null,
  };
}

export function validarLogin(valores: LoginFormValores): ErrosLogin {
  const erros: ErrosLogin = {};

  if (valores.email.trim().length === 0) {
    erros.email = 'Informe seu e-mail.';
  }

  if (valores.senha.length === 0) {
    erros.senha = 'Informe sua senha.';
  }

  return erros;
}

export function normalizarLoginRequest(valores: LoginFormValores): LoginRequest {
  return {
    email: valores.email.trim(),
    senha: valores.senha,
  };
}
