import type { ReactNode } from 'react';
import { Button } from '../Button/Button';
import styles from './AlertMessage.module.css';

export type AlertVariant = 'error' | 'warning' | 'info' | 'success';

export interface AlertMessageProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  onRetry?: () => void;
  retryLabel?: string;
}

export function AlertMessage({
  variant = 'info',
  title,
  children,
  onRetry,
  retryLabel = 'Tentar novamente',
}: AlertMessageProps) {
  return (
    <div
      className={`${styles.alert} ${styles[variant]}`}
      role={variant === 'error' ? 'alert' : 'status'}
    >
      <div className={styles.content}>
        {title && <strong className={styles.title}>{title}</strong>}
        <div className={styles.message}>{children}</div>
      </div>

      {onRetry && (
        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={onRetry}>
            {retryLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
