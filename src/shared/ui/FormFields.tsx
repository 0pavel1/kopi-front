import { forwardRef, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import clsx from 'clsx';
import styles from './ui.module.css';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => (
    <>
      <input ref={ref} className={clsx(styles.input, className)} {...props} />
      {error && <div className={styles.fieldError}>{error}</div>}
    </>
  )
);
Input.displayName = 'Input';

export const DateInput = forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => (
    <>
      <input
        ref={ref}
        type="date"
        className={clsx(styles.input, styles.dateInput, className)}
        {...props}
      />
      {error && <div className={styles.fieldError}>{error}</div>}
    </>
  )
);
DateInput.displayName = 'DateInput';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, error, children, ...props }, ref) => (
    <>
      <select ref={ref} className={clsx(styles.input, className)} {...props}>
        {children}
      </select>
      {error && <div className={styles.fieldError}>{error}</div>}
    </>
  )
);
Select.displayName = 'Select';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => (
    <>
      <textarea ref={ref} className={clsx(styles.textarea, className)} {...props} />
      {error && <div className={styles.fieldError}>{error}</div>}
    </>
  )
);
Textarea.displayName = 'Textarea';
