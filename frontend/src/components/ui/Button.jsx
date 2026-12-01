import Spinner from './Spinner.jsx';

export default function Button({ variant = 'primary', size, loading = false, children, className = '', ...props }) {
  const classes = ['btn', `btn--${variant}`, size && `btn--${size}`, className].filter(Boolean).join(' ');
  return (
    <button className={classes} disabled={loading || props.disabled} {...props}>
      {loading ? <Spinner small /> : children}
    </button>
  );
}
