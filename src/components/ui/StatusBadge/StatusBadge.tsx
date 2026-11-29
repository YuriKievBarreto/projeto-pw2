import styles from './StatusBadge.module.css';

export type StatusBadgeVariant = 'success' | 'warning' | 'info' | 'neutral';

export interface StatusBadgeProps {
  label: string;
  variant?: StatusBadgeVariant;
}

export function StatusBadge({ label, variant = 'neutral' }: StatusBadgeProps) {
  return <span className={`${styles.badge} ${styles[variant]}`}>{label}</span>;
}
