import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertMessage } from '../../components/ui/AlertMessage/AlertMessage';
import { Button } from '../../components/ui/Button/Button';
import { SelectField } from '../../components/ui/SelectField/SelectField';
import { TextField } from '../../components/ui/TextField/TextField';
import { useCursos } from '../../hooks/useCursos';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { cadastrar, limparErro } from '../../store/slices/authSlice';
import {
  normalizarCadastroRequest,
  validarCadastro,
  type CadastroFormValores,
  type CampoCadastro,
  type ErrosCadastro,
} from '../../utils/validators';
import styles from './AuthLayout.module.css';

const VALORES_INICIAIS: CadastroFormValores = {
  nome: '',
  email: '',
  senha: '',
  cursoId: '',
  telefone: '',
};

export function CadastroPage() {
  const dispatch = useAppDispatch();
  const { statusRequisicao, erro: erroApi } = useAppSelector((state) => state.auth);
  const {
    cursos,
    carregando: carregandoCursos,
    erro: erroCursos,
    recarregar: recarregarCursos,
  } = useCursos();

  const [valores, setValores] = useState<CadastroFormValores>(VALORES_INICIAIS);
  const [errosLocais, setErrosLocais] = useState<ErrosCadastro>({});

  useEffect(() => {
    dispatch(limparErro());
    return () => {
      dispatch(limparErro());
    };
  }, [dispatch]);

  const enviando = statusRequisicao === 'loading';
  const semCursosDisponiveis = !carregandoCursos && !erroCursos && cursos.length === 0;
  const opcoesCursos = cursos.map((curso) => ({
    value: String(curso.id),
    label: curso.nome,
  }));

  function atualizarCampo(campo: CampoCadastro) {
    return (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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

  function obterErroCampo(campo: CampoCadastro): string | undefined {
    return errosLocais[campo] ?? erroApi?.campos?.[campo];
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (enviando || carregandoCursos || Boolean(erroCursos) || semCursosDisponiveis) {
      return;
    }

    const errosValidacao = validarCadastro(valores);
    if (Object.keys(errosValidacao).length > 0) {
      setErrosLocais(errosValidacao);
      return;
    }

    setErrosLocais({});
    void dispatch(cadastrar(normalizarCadastroRequest(valores)));
  }

  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby="cadastro-titulo">
        <header className={styles.header}>
          <p className={styles.brand}>Marketplace IFPB Cajazeiras</p>
          <h1 id="cadastro-titulo" className={styles.title}>
            Criar conta de estudante
          </h1>
          <p className={styles.subtitle}>
            Use seu e-mail institucional @academico.ifpb.edu.br para participar.
          </p>
        </header>

        {erroCursos && (
          <AlertMessage
            variant="error"
            title="Erro ao carregar cursos"
            onRetry={recarregarCursos}
          >
            {erroCursos}
          </AlertMessage>
        )}

        {semCursosDisponiveis && (
          <AlertMessage variant="warning" title="Nenhum curso disponível">
            Não há cursos disponíveis para seleção no momento. Não é possível concluir o cadastro
            sem selecionar um curso.
          </AlertMessage>
        )}

        {erroApi && (
          <AlertMessage variant="error" title="Não foi possível concluir o cadastro">
            {erroApi.mensagem}
          </AlertMessage>
        )}

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <TextField
            id="cadastro-nome"
            name="nome"
            label="Nome completo"
            value={valores.nome}
            onChange={atualizarCampo('nome')}
            placeholder="Ex.: Maria Silva"
            error={obterErroCampo('nome')}
            required
            autoComplete="name"
            maxLength={100}
            disabled={enviando}
          />

          <TextField
            id="cadastro-email"
            name="email"
            label="E-mail institucional"
            type="email"
            value={valores.email}
            onChange={atualizarCampo('email')}
            placeholder="nome@academico.ifpb.edu.br"
            error={obterErroCampo('email')}
            required
            autoComplete="email"
            disabled={enviando}
          />

          <TextField
            id="cadastro-senha"
            name="senha"
            label="Senha"
            type="password"
            value={valores.senha}
            onChange={atualizarCampo('senha')}
            placeholder="Entre 6 e 72 caracteres"
            helperText="Mínimo de 6 e máximo de 72 caracteres."
            error={obterErroCampo('senha')}
            required
            autoComplete="new-password"
            maxLength={72}
            disabled={enviando}
          />

          <SelectField
            id="cadastro-curso"
            name="cursoId"
            label="Curso"
            value={valores.cursoId}
            onChange={atualizarCampo('cursoId')}
            options={opcoesCursos}
            placeholder="Selecione seu curso"
            loading={carregandoCursos}
            error={obterErroCampo('cursoId')}
            required
            disabled={enviando || Boolean(erroCursos)}
          />

          <TextField
            id="cadastro-telefone"
            name="telefone"
            label="Telefone / WhatsApp"
            type="tel"
            value={valores.telefone}
            onChange={atualizarCampo('telefone')}
            placeholder="(83) 99999-0001"
            helperText="Opcional para contato em negociações."
            error={obterErroCampo('telefone')}
            autoComplete="tel"
            maxLength={20}
            disabled={enviando}
          />

          <Button
            type="submit"
            fullWidth
            loading={enviando}
            disabled={carregandoCursos || Boolean(erroCursos) || semCursosDisponiveis}
          >
            {enviando ? 'Cadastrando...' : 'Cadastrar'}
          </Button>
        </form>

        <p className={styles.footer}>
          Já possui conta? <Link to="/login">Entrar</Link>
        </p>
      </section>
    </main>
  );
}
