import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertMessage } from '../../components/ui/AlertMessage/AlertMessage';
import { Button } from '../../components/ui/Button/Button';
import { TextField } from '../../components/ui/TextField/TextField';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { entrar, limparErro } from '../../store/slices/authSlice';
import {
  normalizarLoginRequest,
  validarLogin,
  type CampoLogin,
  type ErrosLogin,
  type LoginFormValores,
} from '../../utils/validators';
import styles from './AuthLayout.module.css';

const VALORES_INICIAIS: LoginFormValores = {
  email: '',
  senha: '',
};

export function LoginPage() {
  const dispatch = useAppDispatch();
  const {
    statusRequisicao,
    erro: erroApi,
    avisoSessaoExpirada,
  } = useAppSelector((state) => state.auth);

  const [valores, setValores] = useState<LoginFormValores>(VALORES_INICIAIS);
  const [errosLocais, setErrosLocais] = useState<ErrosLogin>({});

  useEffect(() => {
    dispatch(limparErro());
    return () => {
      dispatch(limparErro());
    };
  }, [dispatch]);

  const enviando = statusRequisicao === 'loading';

  function atualizarCampo(campo: CampoLogin) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      const novoValor = event.target.value;
      setValores((atual) => ({ ...atual, [campo]: novoValor }));
      setErrosLocais((atual) => {
        if (!atual[campo]) {
          return atual;
        }
        const proximo = { ...atual };
        delete proximo[campo];
        return proximo;
      });
    };
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (enviando) {
      return;
    }

    const errosValidacao = validarLogin(valores);
    if (Object.keys(errosValidacao).length > 0) {
      setErrosLocais(errosValidacao);
      return;
    }

    setErrosLocais({});
    void dispatch(entrar(normalizarLoginRequest(valores)));
  }

  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby="login-titulo">
        <header className={styles.header}>
          <p className={styles.brand}>Marketplace IFPB Cajazeiras</p>
          <h1 id="login-titulo" className={styles.title}>
            Entrar
          </h1>
          <p className={styles.subtitle}>
            Acesse sua conta de estudante para anunciar ou buscar itens no campus.
          </p>
        </header>

        {avisoSessaoExpirada && (
          <AlertMessage variant="warning" title="Sessão expirada">
            {avisoSessaoExpirada}
          </AlertMessage>
        )}

        {erroApi && (
          <AlertMessage variant="error" title="Falha ao entrar">
            {erroApi.mensagem}
          </AlertMessage>
        )}

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <TextField
            id="login-email"
            name="email"
            label="E-mail institucional"
            type="email"
            value={valores.email}
            onChange={atualizarCampo('email')}
            placeholder="nome@academico.ifpb.edu.br"
            error={errosLocais.email ?? erroApi?.campos?.email}
            required
            autoComplete="email"
            disabled={enviando}
          />

          <TextField
            id="login-senha"
            name="senha"
            label="Senha"
            type="password"
            value={valores.senha}
            onChange={atualizarCampo('senha')}
            placeholder="Digite sua senha"
            error={errosLocais.senha ?? erroApi?.campos?.senha}
            required
            autoComplete="current-password"
            disabled={enviando}
          />

          <Button type="submit" fullWidth loading={enviando}>
            {enviando ? 'Entrando...' : 'Entrar'}
          </Button>
        </form>

        <p className={styles.footer}>
          Ainda não tem conta? <Link to="/cadastro">Cadastre-se</Link>
        </p>
      </section>
    </main>
  );
}
