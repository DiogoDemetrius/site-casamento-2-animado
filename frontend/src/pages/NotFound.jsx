import { Link } from 'react-router-dom';
import FullPageState from '../components/ui/FullPageState.jsx';

export default function NotFound() {
  return (
    <FullPageState
      title="Página não encontrada"
      text="O endereço que você abriu não existe."
      action={
        <Link className="btn btn--primary" to="/">
          Ir para o site
        </Link>
      }
    />
  );
}
