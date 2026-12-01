import { useId } from 'react';

/** Campo de formulário com rótulo, ajuda e erro. `as` pode ser input, textarea ou select. */
export default function Field({ label, hint, error, as: Tag = 'input', children, className = '', ...props }) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className={`field ${error ? 'field--error' : ''} ${className}`}>
      <label htmlFor={id} className="field__label">
        {label}
      </label>
      <Tag id={id} className="field__control" aria-invalid={Boolean(error)} aria-describedby={describedBy} {...props}>
        {children}
      </Tag>
      {error ? (
        <span id={`${id}-error`} className="field__error">
          {error}
        </span>
      ) : hint ? (
        <span id={`${id}-hint`} className="field__hint">
          {hint}
        </span>
      ) : null}
    </div>
  );
}
