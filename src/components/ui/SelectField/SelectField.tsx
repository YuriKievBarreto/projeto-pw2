import type { ChangeEventHandler } from 'react';
import styles from './SelectField.module.css';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectFieldProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: ChangeEventHandler<HTMLSelectElement>;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
  loading?: boolean;
  disabled?: boolean;
  required?: boolean;
  includeEmptyOption?: boolean;
}

export function SelectField({
  id,
  name,
  label,
  value,
  onChange,
  options,
  placeholder = 'Selecione uma opção',
  error,
  loading = false,
  disabled = false,
  required = false,
  includeEmptyOption = true,
}: SelectFieldProps) {
  const errorId = `${id}-error`;
  const isEmpty = !loading && options.length === 0;
  const resolvedPlaceholder = loading
    ? 'Carregando opções...'
    : isEmpty
      ? 'Nenhuma opção disponível'
      : placeholder;

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        <span>{label}</span>
        {required && (
          <span className={styles.required} aria-hidden="true">
            *
          </span>
        )}
      </label>

      <select
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled || loading || isEmpty}
        aria-busy={loading}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`${styles.select} ${error ? styles.selectError : ''}`}
      >
        {(includeEmptyOption || loading || isEmpty) && (
          <option value="">{resolvedPlaceholder}</option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {error && (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
