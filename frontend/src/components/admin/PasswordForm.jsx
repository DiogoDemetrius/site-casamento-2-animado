import { useState } from 'react';
import { AuthApi } from '../../api/client.js';
import Alert from '../ui/Alert.jsx';
import Button from '../ui/Button.jsx';
import Field from '../ui/Field.jsx';

const EMPTY = { currentPassword: '', newPassword: '', confirm: '' };

export default function PasswordForm() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState({ loading: false, error: '', success: '' });

  async function handleSubmit(event) {
    event.preventDefault();
    if (form.newPassword !== form.confirm) {
      setStatus({ loading: false, error: 'As senhas novas não conferem', success: '' });
      return;
    }
    setStatus({ loading: true, error: '', success: '' });
    try {
      await AuthApi.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      setForm(EMPTY);
      setStatus({ loading: false, error: '', success: 'Senha alterada com sucesso.' });
    } catch (error) {
      setStatus({ loading: false, error: error.message, success: '' });
    }
  }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <form className="form form--compact" onSubmit={handleSubmit}>
      <h2 className="panel__title">Trocar senha</h2>
      <Field label="Senha atual" type="password" autoComplete="current-password" required value={form.currentPassword} onChange={set('currentPassword')} />
      <Field label="Nova senha" type="password" autoComplete="new-password" required minLength={8} hint="Mínimo de 8 caracteres" value={form.newPassword} onChange={set('newPassword')} />
      <Field label="Repita a nova senha" type="password" autoComplete="new-password" required minLength={8} value={form.confirm} onChange={set('confirm')} />
      <Button type="submit" loading={status.loading}>
        Salvar nova senha
      </Button>
      <Alert type="error">{status.error}</Alert>
      <Alert type="success">{status.success}</Alert>
    </form>
  );
}
