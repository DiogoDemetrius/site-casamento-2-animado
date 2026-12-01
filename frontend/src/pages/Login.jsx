import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Alert from '../components/ui/Alert.jsx';
import Button from '../components/ui/Button.jsx';
import Field from '../components/ui/Field.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSiteConfig } from '../context/SiteConfigContext.jsx';
import { getMonogram } from './PublicSite.jsx';

export default function Login() {
  const { config } = useSiteConfig();
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [status, setStatus] = useState({ loading: false, error: '' });

  if (isAuthenticated) return <Navigate to="/painel" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus({ loading: true, error: '' });
    try {
      await login(form.email, form.password);
      navigate('/painel', { replace: true });
    } catch (error) {
      setStatus({ loading: false, error: error.message });
    }
  }

  return (
    <main className="auth">
      <form className="auth__card" onSubmit={handleSubmit}>
        <span className="auth__monogram">{getMonogram(config.casal)}</span>
        <h1 className="auth__title">Área do casal</h1>
        <p className="auth__text">Acompanhe presentes, confirmações e recados.</p>
        <Field label="E-mail" type="email" autoComplete="username" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Field label="Senha" type="password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <Button type="submit" loading={status.loading} className="btn--block">
          Entrar
        </Button>
        <Alert type="error">{status.error}</Alert>
        <Link to="/" className="auth__back">
          Voltar ao site
        </Link>
      </form>
    </main>
  );
}
