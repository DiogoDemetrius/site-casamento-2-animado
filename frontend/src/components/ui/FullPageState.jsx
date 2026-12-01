import Spinner from './Spinner.jsx';

export default function FullPageState({ loading = false, title, text, action }) {
  return (
    <main className="page-state">
      {loading ? <Spinner /> : null}
      {title && <h1 className="page-state__title">{title}</h1>}
      {text && <p className="page-state__text">{text}</p>}
      {action}
    </main>
  );
}
