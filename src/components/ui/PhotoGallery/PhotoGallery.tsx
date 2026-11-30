import { useEffect, useState } from 'react';
import { Button } from '../Button/Button';
import { StatusBadge } from '../StatusBadge/StatusBadge';
import styles from './PhotoGallery.module.css';

export interface PhotoGalleryItem {
  id: string | number;
  url: string;
  capa?: boolean;
  alt?: string;
}

export interface PhotoGalleryProps {
  items: PhotoGalleryItem[];
  tituloAnuncio: string;
  onReloadImages?: () => void;
}

function encontrarIndiceInicial(items: PhotoGalleryItem[]): number {
  const indiceCapa = items.findIndex((item) => item.capa);
  return indiceCapa >= 0 ? indiceCapa : 0;
}

export function PhotoGallery({ items, tituloAnuncio, onReloadImages }: PhotoGalleryProps) {
  const [indiceAtual, setIndiceAtual] = useState<number>(() => encontrarIndiceInicial(items));
  const [errosPorChave, setErrosPorChave] = useState<Record<string, boolean>>({});

  const assinaturaItens = items.map((item) => `${item.id}:${item.url}:${Boolean(item.capa)}`).join('|');

  useEffect(() => {
    setIndiceAtual(encontrarIndiceInicial(items));
    setErrosPorChave({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assinaturaItens]);

  if (items.length === 0) {
    return (
      <div className={styles.empty}>
        <p className={styles.emptyText}>Nenhuma foto disponível para este anúncio.</p>
      </div>
    );
  }

  const indiceSeguro = indiceAtual >= 0 && indiceAtual < items.length ? indiceAtual : 0;
  const fotoAtiva = items[indiceSeguro];
  const chaveAtiva = `${fotoAtiva.id}:${fotoAtiva.url}`;
  const erroFotoAtiva = Boolean(errosPorChave[chaveAtiva]);
  const altFotoAtiva =
    fotoAtiva.alt ?? `${tituloAnuncio} - foto ${indiceSeguro + 1} de ${items.length}`;

  function handleErroFoto(chave: string) {
    setErrosPorChave((atual) => (atual[chave] ? atual : { ...atual, [chave]: true }));
  }

  function handleAnterior() {
    setIndiceAtual((atual) => (atual - 1 + items.length) % items.length);
  }

  function handleProxima() {
    setIndiceAtual((atual) => (atual + 1) % items.length);
  }

  return (
    <div className={styles.gallery} aria-label={`Galeria de fotos de ${tituloAnuncio}`}>
      <div className={styles.stage}>
        {erroFotoAtiva ? (
          <div className={styles.fallback} role="img" aria-label={altFotoAtiva}>
            <p className={styles.fallbackText}>Imagem indisponível ou link expirado.</p>
            {onReloadImages && (
              <Button type="button" variant="secondary" onClick={onReloadImages}>
                Recarregar fotos
              </Button>
            )}
          </div>
        ) : (
          <img
            src={fotoAtiva.url}
            alt={altFotoAtiva}
            className={styles.mainImage}
            onError={() => handleErroFoto(chaveAtiva)}
          />
        )}

        {fotoAtiva.capa && (
          <div className={styles.coverBadge}>
            <StatusBadge label="Capa" variant="success" />
          </div>
        )}

        <span className={styles.counter} aria-live="polite">
          {indiceSeguro + 1} / {items.length}
        </span>

        {items.length > 1 && (
          <div className={styles.navButtons}>
            <button
              type="button"
              className={styles.navButton}
              onClick={handleAnterior}
              aria-label="Foto anterior"
            >
              ‹
            </button>
            <button
              type="button"
              className={styles.navButton}
              onClick={handleProxima}
              aria-label="Próxima foto"
            >
              ›
            </button>
          </div>
        )}
      </div>

      {items.length > 1 && (
        <ul className={styles.thumbnails} aria-label="Miniaturas das fotos">
          {items.map((item, indice) => {
            const ativa = indice === indiceSeguro;
            const chave = `${item.id}:${item.url}`;
            const falhou = Boolean(errosPorChave[chave]);
            const altMiniatura = item.alt ?? `${tituloAnuncio} - miniatura ${indice + 1}`;

            return (
              <li key={String(item.id)}>
                <button
                  type="button"
                  onClick={() => setIndiceAtual(indice)}
                  className={`${styles.thumbButton} ${ativa ? styles.thumbActive : ''}`}
                  aria-label={`Ver foto ${indice + 1} de ${items.length}`}
                  aria-current={ativa ? 'true' : undefined}
                >
                  {falhou ? (
                    <span className={styles.thumbFallback}>Indisponível</span>
                  ) : (
                    <img
                      src={item.url}
                      alt={altMiniatura}
                      className={styles.thumbImage}
                      onError={() => handleErroFoto(chave)}
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
