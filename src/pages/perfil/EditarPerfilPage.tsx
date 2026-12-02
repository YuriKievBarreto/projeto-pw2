import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertMessage } from '../../components/ui/AlertMessage/AlertMessage';
import { Button } from '../../components/ui/Button/Button';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner/LoadingSpinner';
import { ProfilePhotoPicker } from '../../components/ui/ProfilePhotoPicker/ProfilePhotoPicker';
import { SelectField } from '../../components/ui/SelectField/SelectField';
import { TextField } from '../../components/ui/TextField/TextField';
import { useCursos } from '../../hooks/useCursos';
import { buscarMeuPerfil } from '../../services/api/usuariosService';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  atualizarFotoPerfil,
  atualizarPerfil,
  limparErroAtualizacaoFoto,
  limparErroAtualizacaoPerfil,
} from '../../store/slices/authSlice';
import type { ApiError } from '../../types/api';
import type { UsuarioLogado } from '../../types/auth';
import { validarArquivoFoto } from '../../utils/anuncioValidators';
import {
  normalizarEdicaoPerfilRequest,
  PERFIL_LIMITES,
  validarEdicaoPerfil,
  type CampoEditarPerfil,
  type EditarPerfilFormValores,
  type ErrosEditarPerfil,
} from '../../utils/perfilUtils';
import styles from './PerfilPages.module.css';

function isApiError(falha: unknown): falha is ApiError {
  return (
    typeof falha === 'object' &&
    falha !== null &&
    'status' in falha &&
    typeof (falha as { status: unknown }).status === 'number' &&
    'mensagem' in falha &&
    typeof (falha as { mensagem: unknown }).mensagem === 'string'
  );
}

function extrairValoresIniciais(usuario: UsuarioLogado | null): EditarPerfilFormValores {
  return {
    nome: usuario?.nome ?? '',
    cursoId: usuario?.curso ? String(usuario.curso.id) : '',
    telefone: usuario?.telefone ?? '',
  };
}

export function EditarPerfilPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const {
    usuario,
    statusAtualizacaoPerfil,
    erroAtualizacaoPerfil,
    statusAtualizacaoFoto,
    erroAtualizacaoFoto,
  } = useAppSelector((state) => state.auth);

  const {
    cursos,
    carregando: carregandoCursos,
    erro: erroCursos,
    recarregar: recarregarCursos,
  } = useCursos();

  const [perfilCarregado, setPerfilCarregado] = useState<UsuarioLogado | null>(usuario);
  const [carregandoPerfil, setCarregandoPerfil] = useState<boolean>(true);
  const [erroCarregamentoPerfil, setErroCarregamentoPerfil] = useState<string | null>(null);
  const [tentativaPerfil, setTentativaPerfil] = useState<number>(0);

  const [valores, setValores] = useState<EditarPerfilFormValores>(() =>
    extrairValoresIniciais(usuario),
  );
  const [errosLocais, setErrosLocais] = useState<ErrosEditarPerfil>({});
  const formularioTocadoRef = useRef<boolean>(false);

  const [arquivoSelecionado, setArquivoSelecionado] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const [erroValidacaoFoto, setErroValidacaoFoto] = useState<string | null>(null);
  const [mensagemSucessoFoto, setMensagemSucessoFoto] = useState<string | null>(null);

  const revogarPreviewAtual = useCallback(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    dispatch(limparErroAtualizacaoPerfil());
    dispatch(limparErroAtualizacaoFoto());

    return () => {
      dispatch(limparErroAtualizacaoPerfil());
      dispatch(limparErroAtualizacaoFoto());
      revogarPreviewAtual();
    };
  }, [dispatch, revogarPreviewAtual]);

  useEffect(() => {
    const controller = new AbortController();
    setCarregandoPerfil(true);
    setErroCarregamentoPerfil(null);

    void buscarMeuPerfil(controller.signal).then(
      (dadosAtualizados) => {
        if (controller.signal.aborted) {
          return;
        }
        setPerfilCarregado(dadosAtualizados);
        if (!formularioTocadoRef.current) {
          setValores(extrairValoresIniciais(dadosAtualizados));
        }
        setCarregandoPerfil(false);
      },
      (falha: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        if (isApiError(falha) && falha.status === 401) {
          setCarregandoPerfil(false);
          return;
        }
        const mensagem = isApiError(falha)
          ? falha.mensagem
          : 'Não foi possível carregar os dados mais recentes do seu perfil.';
        setErroCarregamentoPerfil(mensagem);
        setCarregandoPerfil(false);
      },
    );

    return () => {
      controller.abort();
    };
  }, [tentativaPerfil]);

  const perfilReferencia = perfilCarregado ?? usuario;
  const fotoAtualUrl = usuario?.fotoUrl ?? perfilCarregado?.fotoUrl ?? null;
  const nomeExibicao = perfilReferencia?.nome ?? 'Estudante';
  const emailInstitucional = perfilReferencia?.email ?? '';

  const salvandoDados = statusAtualizacaoPerfil === 'loading';
  const enviandoFoto = statusAtualizacaoFoto === 'loading';
  const semCursosDisponiveis = !carregandoCursos && !erroCursos && cursos.length === 0;
  const opcoesCursos = cursos.map((curso) => ({
    value: String(curso.id),
    label: curso.nome,
  }));

  function atualizarCampo(campo: CampoEditarPerfil) {
    return (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const novoValor = event.target.value;
      formularioTocadoRef.current = true;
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

  function obterErroCampo(campo: CampoEditarPerfil): string | undefined {
    return errosLocais[campo] ?? erroAtualizacaoPerfil?.campos?.[campo];
  }

  async function handleSubmitDados(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (salvandoDados || carregandoCursos || Boolean(erroCursos) || semCursosDisponiveis) {
      return;
    }

    const errosValidacao = validarEdicaoPerfil(valores, {
      cursosIdsValidos: cursos.map((curso) => curso.id),
    });
    if (Object.keys(errosValidacao).length > 0) {
      setErrosLocais(errosValidacao);
      return;
    }

    setErrosLocais({});
    dispatch(limparErroAtualizacaoPerfil());

    const acao = await dispatch(atualizarPerfil(normalizarEdicaoPerfilRequest(valores)));
    if (atualizarPerfil.fulfilled.match(acao)) {
      navigate('/perfil');
    }
  }

  function handleSelecionarArquivo(arquivo: File) {
    setMensagemSucessoFoto(null);
    dispatch(limparErroAtualizacaoFoto());

    const erroArquivo = validarArquivoFoto(arquivo);
    if (erroArquivo) {
      setErroValidacaoFoto(erroArquivo);
      return;
    }

    setErroValidacaoFoto(null);
    revogarPreviewAtual();
    const novaPreviewUrl = URL.createObjectURL(arquivo);
    previewUrlRef.current = novaPreviewUrl;
    setArquivoSelecionado(arquivo);
    setPreviewUrl(novaPreviewUrl);
  }

  function handleLimparSelecaoFoto() {
    revogarPreviewAtual();
    setArquivoSelecionado(null);
    setPreviewUrl(null);
    setErroValidacaoFoto(null);
    dispatch(limparErroAtualizacaoFoto());
  }

  async function handleEnviarFoto() {
    if (!arquivoSelecionado || enviandoFoto) {
      return;
    }

    setErroValidacaoFoto(null);
    setMensagemSucessoFoto(null);
    dispatch(limparErroAtualizacaoFoto());

    const acao = await dispatch(atualizarFotoPerfil(arquivoSelecionado));
    if (atualizarFotoPerfil.fulfilled.match(acao)) {
      revogarPreviewAtual();
      setArquivoSelecionado(null);
      setPreviewUrl(null);
      setPerfilCarregado(acao.payload);
      setMensagemSucessoFoto('Foto de perfil atualizada com sucesso.');
    }
  }

  return (
    <div className={styles.editPage}>
      <header className={styles.editHeader}>
        <div className={styles.editHeaderText}>
          <h1 className={styles.editTitle}>Editar perfil</h1>
          <p className={styles.editSubtitle}>
            Atualize sua foto de perfil ou mantenha seus dados acadêmicos e contato em dia.
          </p>
        </div>

        <Link to="/perfil" className={styles.secondaryLink}>
          Voltar ao perfil
        </Link>
      </header>

      {carregandoPerfil && !perfilReferencia && (
        <div className={styles.centeredState}>
          <LoadingSpinner label="Carregando dados do seu perfil..." />
        </div>
      )}

      {erroCarregamentoPerfil && (
        <AlertMessage
          variant="error"
          title="Não foi possível atualizar os dados iniciais do perfil"
          onRetry={() => setTentativaPerfil((atual) => atual + 1)}
        >
          {erroCarregamentoPerfil}
        </AlertMessage>
      )}

      {perfilReferencia && (
        <div className={styles.editSections}>
          <section className={styles.sectionCard} aria-labelledby="editar-foto-titulo">
            <div>
              <h2 id="editar-foto-titulo" className={styles.sectionHeading}>
                Foto de perfil
              </h2>
              <p className={styles.sectionDescription}>
                Escolha uma nova imagem para pré-visualizar e envie separadamente dos seus dados
                pessoais.
              </p>
            </div>

            <ProfilePhotoPicker
              nome={nomeExibicao}
              fotoAtualUrl={fotoAtualUrl}
              previewUrl={previewUrl}
              nomeArquivo={arquivoSelecionado?.name}
              erro={erroValidacaoFoto ?? erroAtualizacaoFoto?.mensagem ?? null}
              sucesso={mensagemSucessoFoto}
              enviando={enviandoFoto}
              onSelecionarArquivo={handleSelecionarArquivo}
              onEnviar={() => void handleEnviarFoto()}
              onLimparSelecao={handleLimparSelecaoFoto}
            />
          </section>

          <section className={styles.sectionCard} aria-labelledby="editar-dados-titulo">
            <div>
              <h2 id="editar-dados-titulo" className={styles.sectionHeading}>
                Dados pessoais
              </h2>
              <p className={styles.sectionDescription}>
                Seu e-mail institucional é apenas informativo. Altere nome, curso ou telefone de
                contato e salve para voltar ao seu perfil.
              </p>
            </div>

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
                Não há cursos disponíveis para seleção no momento. Tente novamente em instantes.
              </AlertMessage>
            )}

            {erroAtualizacaoPerfil && (
              <AlertMessage
                variant="error"
                title="Não foi possível salvar os dados do perfil"
              >
                {erroAtualizacaoPerfil.mensagem}
              </AlertMessage>
            )}

            <form className={styles.form} onSubmit={(event) => void handleSubmitDados(event)} noValidate>
              <TextField
                id="editar-perfil-email"
                name="email"
                label="E-mail institucional"
                type="email"
                value={emailInstitucional}
                readOnly
                helperText="O e-mail institucional não pode ser alterado."
              />

              <TextField
                id="editar-perfil-nome"
                name="nome"
                label="Nome completo"
                value={valores.nome}
                onChange={atualizarCampo('nome')}
                placeholder="Ex.: Maria Silva"
                error={obterErroCampo('nome')}
                required
                autoComplete="name"
                maxLength={PERFIL_LIMITES.nomeMax}
                disabled={salvandoDados}
              />

              <SelectField
                id="editar-perfil-curso"
                name="cursoId"
                label="Curso"
                value={valores.cursoId}
                onChange={atualizarCampo('cursoId')}
                options={opcoesCursos}
                placeholder="Selecione seu curso"
                loading={carregandoCursos}
                error={obterErroCampo('cursoId')}
                required
                disabled={salvandoDados || Boolean(erroCursos)}
              />

              <TextField
                id="editar-perfil-telefone"
                name="telefone"
                label="Telefone / WhatsApp"
                type="tel"
                value={valores.telefone}
                onChange={atualizarCampo('telefone')}
                placeholder="(83) 99999-0001"
                helperText="Opcional. Deixe em branco e salve para remover o telefone cadastrado."
                error={obterErroCampo('telefone')}
                autoComplete="tel"
                maxLength={20}
                disabled={salvandoDados}
              />

              <div className={styles.formActions}>
                <Button
                  type="submit"
                  loading={salvandoDados}
                  disabled={carregandoCursos || Boolean(erroCursos) || semCursosDisponiveis}
                >
                  {salvandoDados ? 'Salvando...' : 'Salvar alterações'}
                </Button>

                <Link to="/perfil" className={styles.secondaryLink}>
                  Cancelar
                </Link>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
