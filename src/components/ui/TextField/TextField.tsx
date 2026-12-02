import type { ChangeEventHandler, FocusEventHandler } from 'react';
import styles from './TextField.module.css';

export type TextFieldType = 'text' | 'email' | 'password' | 'tel';

export interface TextFieldProps {
  id: string;
  name: string;
  label: string;
  type?: TextFieldType;
  value: string;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  onBlur?: FocusEventHandler<HTMLInputElement>;
  placeholder?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  readOnly?: boolean;
  autoComplete?: string;
  disabled?: boolean;
  maxLength?: number;
}

export function TextField({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  helperText,
  required = false,
  readOnly = false,
  autoComplete,
  disabled = false,
  maxLength,
}: TextFieldProps) {
  const errorId = `${id}-error`;
  const helperId = `${id}-helper`;
  const describedBy = error ? errorId : helperText ? helperId : undefined;

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        <span>{label}</span>
        {required ? (
          <span className={styles.required} aria-hidden="true">
            *
          </span>
        ) : readOnly ? (
          <span className={styles.optional}>(somente leitura)</span>
        ) : (
          <span className={styles.optional}>(opcional)</span>
        )}
      </label>

      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        required={required}
        readOnly={readOnly}
        autoComplete={autoComplete}
        disabled={disabled}
        maxLength={maxLength}
        aria-readonly={readOnly || undefined}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={`${styles.input} ${readOnly ? styles.inputReadOnly : ''} ${error ? styles.inputError : ''}`}
      />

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
