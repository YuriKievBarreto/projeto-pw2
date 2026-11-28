import styles from './LoadingSpinner.module.css';

export type SpinnerSize = 'sm' | 'md' | 'lg';

export interface LoadingSpinnerProps {
  label?: string;
  size?: SpinnerSize;
  fullscreen?: boolean;
}

export function LoadingSpinner({
  label = 'Carregando...',
  size = 'md',
  fullscreen = false,
}: LoadingSpinnerProps) {
  return (
    <div
      className={`${styles.wrapper} ${fullscreen ? styles.fullscreen : ''}`}
      role="status"
      aria-live="polite"
    >
      <span className={`${styles.spinner} ${styles[size]}`} aria-hidden="true" />
      <span className={styles.label}>{label}</span>
    </div>
  );
}
