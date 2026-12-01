import { useState } from 'react';
import { obterIniciaisNome } from '../../../utils/perfilUtils';
import styles from './Avatar.module.css';

export type AvatarSize = 'sm' | 'md' | 'lg';

export interface AvatarProps {
  nome: string;
  fotoUrl: string | null;
  tamanho?: AvatarSize;
  alt?: string;
}

interface AvatarConteudoProps {
  nome: string;
  fotoUrl: string | null;
  tamanho: AvatarSize;
  alt?: string;
}

function AvatarConteudo({ nome, fotoUrl, tamanho, alt }: AvatarConteudoProps) {
  const [falhou, setFalhou] = useState(false);
  const tamanhoClass = styles[tamanho];
  const descricao = alt ?? `Foto de perfil de ${nome}`;

  if (!fotoUrl || falhou) {
    return (
      <span
        className={`${styles.avatar} ${styles.iniciais} ${tamanhoClass}`}
        role="img"
        aria-label={descricao}
      >
        {obterIniciaisNome(nome)}
      </span>
    );
  }

  return (
    <span className={`${styles.avatar} ${tamanhoClass}`}>
      <img
        className={styles.imagem}
        src={fotoUrl}
        alt={descricao}
        loading="lazy"
        decoding="async"
        onError={() => setFalhou(true)}
      />
    </span>
  );
}

export function Avatar({ nome, fotoUrl, tamanho = 'md', alt }: AvatarProps) {
  return (
    <AvatarConteudo
      key={fotoUrl ?? 'sem-foto'}
      nome={nome}
      fotoUrl={fotoUrl}
      tamanho={tamanho}
      alt={alt}
    />
  );
}
