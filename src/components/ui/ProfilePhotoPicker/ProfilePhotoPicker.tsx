import { useId, useRef, type ChangeEvent } from 'react';
import { FOTO_ACCEPT_ATTR } from '../../../utils/anuncioValidators';
import { AlertMessage } from '../AlertMessage/AlertMessage';
import { Avatar } from '../Avatar/Avatar';
import { Button } from '../Button/Button';
import styles from './ProfilePhotoPicker.module.css';

export interface ProfilePhotoPickerProps {
  nome: string;
  fotoAtualUrl: string | null;
  previewUrl: string | null;
  nomeArquivo?: string;
  accept?: string;
  erro?: string | null;
  sucesso?: string | null;
  enviando?: boolean;
  desabilitado?: boolean;
  onSelecionarArquivo: (arquivo: File) => void;
  onEnviar: () => void;
  onLimparSelecao?: () => void;
}

export function ProfilePhotoPicker({
  nome,
  fotoAtualUrl,
  previewUrl,
  nomeArquivo,
  accept = FOTO_ACCEPT_ATTR,
  erro = null,
  sucesso = null,
  enviando = false,
  desabilitado = false,
  onSelecionarArquivo,
  onEnviar,
  onLimparSelecao,
}: ProfilePhotoPickerProps) {
  const inputId = useId();
  const helperId = `${inputId}-helper`;
  const inputRef = useRef<HTMLInputElement | null>(null);

  const bloqueado = desabilitado || enviando;
  const possuiFotoOuPreview = Boolean(previewUrl ?? fotoAtualUrl);

  function handleAbrirSeletor() {
    if (bloqueado) {
      return;
    }
    inputRef.current?.click();
  }

  function handleChangeArquivo(event: ChangeEvent<HTMLInputElement>) {
    const arquivo = event.target.files?.[0] ?? null;
    event.target.value = '';
    if (arquivo) {
      onSelecionarArquivo(arquivo);
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.mainRow}>
        <Avatar
          nome={nome}
          fotoUrl={previewUrl ?? fotoAtualUrl}
          tamanho="lg"
          alt={previewUrl ? 'Pré-visualização da nova foto de perfil' : undefined}
        />

        <div className={styles.details}>
          <p id={helperId} className={styles.helper}>
            Formatos aceitos: JPEG, PNG ou WebP (máximo de 5 MB).
          </p>

          {previewUrl && (
            <div className={styles.previewInfo} aria-live="polite">
              <span className={styles.previewBadge}>Pré-visualização pronta para envio</span>
              {nomeArquivo && (
                <span className={styles.fileName} title={nomeArquivo}>
                  {nomeArquivo}
                </span>
              )}
            </div>
          )}

          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept={accept}
            disabled={bloqueado}
            onChange={handleChangeArquivo}
            aria-describedby={helperId}
            className={styles.hiddenInput}
          />

          <div className={styles.actions}>
            <Button
              type="button"
              variant="secondary"
              disabled={bloqueado}
              onClick={handleAbrirSeletor}
            >
              {possuiFotoOuPreview ? 'Trocar foto' : 'Escolher foto'}
            </Button>

            <Button
              type="button"
              variant="primary"
              loading={enviando}
              disabled={desabilitado || !previewUrl}
              onClick={onEnviar}
            >
              {enviando ? 'Enviando foto...' : 'Enviar foto'}
            </Button>

            {previewUrl && onLimparSelecao && (
              <Button
                type="button"
                variant="ghost"
                disabled={bloqueado}
                onClick={onLimparSelecao}
              >
                Cancelar seleção
              </Button>
            )}
          </div>
        </div>
      </div>

      {erro ? (
        <AlertMessage variant="error">{erro}</AlertMessage>
      ) : sucesso ? (
        <AlertMessage variant="success">{sucesso}</AlertMessage>
      ) : null}
    </div>
  );
}
