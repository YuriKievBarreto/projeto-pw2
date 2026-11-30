import { useRef, useState, type ChangeEvent } from 'react';
import { Button } from '../Button/Button';
import { StatusBadge } from '../StatusBadge/StatusBadge';
import styles from './PhotoManager.module.css';

export interface PhotoManagerItem {
  chaveLocal: string;
  urlPreview: string;
  capa: boolean;
  origem: 'existente' | 'nova';
  nomeArquivo?: string;
}

export interface PhotoManagerProps {
  id: string;
  label: string;
  items: PhotoManagerItem[];
  maxPhotos?: number;
  accept?: string;
  error?: string;
  helperText?: string;
  disabled?: boolean;
  onAddFiles: (files: File[]) => void;
  onRemoveItem: (chaveLocal: string) => void;
  onSelectCover: (chaveLocal: string) => void;
}

export function PhotoManager({
  id,
  label,
  items,
  maxPhotos = 10,
  accept = 'image/jpeg,image/png,image/webp',
  error,
  helperText,
  disabled = false,
  onAddFiles,
  onRemoveItem,
  onSelectCover,
}: PhotoManagerProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [chavesComErro, setChavesComErro] = useState<Record<string, boolean>>({});

  const errorId = `${id}-error`;
  const helperId = `${id}-helper`;
  const describedBy = error ? errorId : helperText ? helperId : undefined;
  const limiteAtingido = items.length >= maxPhotos;

  function handleAbrirSeletor() {
    if (disabled || limiteAtingido) {
      return;
    }
    inputRef.current?.click();
  }

  function handleChangeArquivos(event: ChangeEvent<HTMLInputElement>) {
    const lista = event.target.files ? Array.from(event.target.files) : [];
    event.target.value = '';
    if (lista.length > 0) {
      onAddFiles(lista);
    }
  }

  function handleErroImagem(chaveLocal: string) {
    setChavesComErro((atual) => (atual[chaveLocal] ? atual : { ...atual, [chaveLocal]: true }));
  }

  return (
    <div className={styles.field}>
      <div className={styles.headerRow}>
        <label className={styles.label} htmlFor={id}>
          <span>{label}</span>
          <span className={styles.required} aria-hidden="true">
            *
          </span>
        </label>

        <span className={styles.counter} aria-live="polite">
          {items.length}/{maxPhotos} fotos
        </span>
      </div>

      <div className={styles.controlsRow}>
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={accept}
          multiple
          disabled={disabled || limiteAtingido}
          onChange={handleChangeArquivos}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={styles.hiddenInput}
        />

        <Button
          type="button"
          variant="secondary"
          disabled={disabled || limiteAtingido}
          onClick={handleAbrirSeletor}
        >
          {limiteAtingido ? `Limite de ${maxPhotos} fotos atingido` : 'Adicionar fotos'}
        </Button>
      </div>

      {items.length === 0 ? (
        <div className={`${styles.emptyBox} ${error ? styles.emptyBoxError : ''}`}>
          <p className={styles.emptyText}>
            Nenhuma foto selecionada ainda. Adicione de 1 a {maxPhotos} imagens (JPEG, PNG ou
            WebP, até 5 MB cada).
          </p>
        </div>
      ) : (
        <ul className={styles.grid} aria-label="Fotos do anúncio">
          {items.map((item, indice) => {
            const falhou = Boolean(chavesComErro[item.chaveLocal]);
            const descricaoFoto = item.nomeArquivo
              ? `Pré-visualização de ${item.nomeArquivo}`
              : `Foto ${indice + 1} do anúncio`;

            return (
              <li
                key={item.chaveLocal}
                className={`${styles.card} ${item.capa ? styles.cardCover : ''}`}
              >
                <div className={styles.previewWrapper}>
                  {falhou ? (
                    <div className={styles.imageFallback} role="img" aria-label={descricaoFoto}>
                      <span>Imagem indisponível</span>
                    </div>
                  ) : (
                    <img
                      src={item.urlPreview}
                      alt={descricaoFoto}
                      className={styles.previewImage}
                      onError={() => handleErroImagem(item.chaveLocal)}
                    />
                  )}

                  {item.capa && (
                    <div className={styles.coverBadge}>
                      <StatusBadge label="Capa" variant="success" />
                    </div>
                  )}
                </div>

                <div className={styles.cardFooter}>
                  {item.nomeArquivo && (
                    <p className={styles.fileName} title={item.nomeArquivo}>
                      {item.nomeArquivo}
                    </p>
                  )}

                  <div className={styles.cardActions}>
                    {!item.capa && (
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={disabled}
                        onClick={() => onSelectCover(item.chaveLocal)}
                      >
                        Definir como capa
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="secondary"
                      disabled={disabled}
                      onClick={() => onRemoveItem(item.chaveLocal)}
                    >
                      Remover
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {error ? (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className={styles.helper}>
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
