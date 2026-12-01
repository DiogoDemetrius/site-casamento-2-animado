import { useState } from 'react';
import { AdminApi } from '../../api/client.js';
import { useAsync } from '../../hooks/useAsync.js';
import { formatMoney, parseMoneyInput } from '../../utils/format.js';
import Alert from '../ui/Alert.jsx';
import Button from '../ui/Button.jsx';
import Field from '../ui/Field.jsx';
import Icon from '../ui/Icon.jsx';
import Spinner from '../ui/Spinner.jsx';

const ICONS = ['gift', 'pan', 'wine', 'boat', 'home', 'cup', 'plane', 'heart', 'camera', 'music', 'bed', 'car'];
const EMPTY = { title: '', description: '', price: '', icon: 'gift', active: true };

function GiftForm({ initial, onCancel, onSaved }) {
  const [form, setForm] = useState(initial ? { ...initial, price: String(initial.price).replace('.', ',') } : EMPTY);
  const [status, setStatus] = useState({ loading: false, error: '' });

  async function handleSubmit(event) {
    event.preventDefault();
    const price = parseMoneyInput(form.price);
    if (!Number.isFinite(price) || price <= 0) {
      setStatus({ loading: false, error: 'Informe um valor válido' });
      return;
    }
    setStatus({ loading: true, error: '' });
    const body = { title: form.title, description: form.description, price, icon: form.icon, active: form.active };
    try {
      if (initial) await AdminApi.updateGift(initial.id, body);
      else await AdminApi.createGift(body);
      onSaved();
    } catch (error) {
      setStatus({ loading: false, error: error.message });
    }
  }

  return (
    <form className="form gift-form" onSubmit={handleSubmit}>
      <Field label="Nome do presente" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required maxLength={120} />
      <Field label="Descrição" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={300} />
      <div className="form__row">
        <Field label="Valor (R$)" inputMode="decimal" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
        <Field as="select" label="Ícone" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })}>
          {ICONS.map((icon) => (
            <option key={icon}>{icon}</option>
          ))}
        </Field>
      </div>
      <label className="checkbox">
        <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Visível no site
      </label>
      <div className="form__actions">
        <Button type="submit" loading={status.loading}>
          Salvar
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
      <Alert type="error">{status.error}</Alert>
    </form>
  );
}

export default function GiftsManager() {
  const { data, error, loading, reload } = useAsync(() => AdminApi.gifts(), []);
  const [editing, setEditing] = useState(null); // null | 'new' | gift
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [actionError, setActionError] = useState('');

  async function remove(id) {
    setActionError('');
    try {
      await AdminApi.deleteGift(id);
      setConfirmDelete(null);
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  }

  const saved = () => {
    setEditing(null);
    reload();
  };

  return (
    <div>
      <div className="panel__head">
        <div>
          <h2 className="panel__title">Lista de presentes</h2>
          <p className="panel__text">Adicione, edite ou esconda presentes do site.</p>
        </div>
        {editing === null && (
          <Button type="button" size="small" onClick={() => setEditing('new')}>
            Novo presente
          </Button>
        )}
      </div>
      <Alert type="error">{error?.message || actionError}</Alert>
      {editing === 'new' && <GiftForm onCancel={() => setEditing(null)} onSaved={saved} />}
      {loading && !data && <Spinner />}
      {data?.length === 0 && <p className="empty">Nenhum presente cadastrado.</p>}
      {data?.length > 0 && (
        <ul className="list">
          {data.map((gift) =>
            editing?.id === gift.id ? (
              <li key={gift.id} className="list__item list__item--form">
                <GiftForm initial={gift} onCancel={() => setEditing(null)} onSaved={saved} />
              </li>
            ) : (
              <li key={gift.id} className={`list__item ${gift.active ? '' : 'is-muted'}`}>
                <div className="list__main list__main--icon">
                  <Icon name={gift.icon} size={26} />
                  <div>
                    <p className="list__title">
                      {gift.title} {!gift.active && <span className="badge badge--cancelled">Oculto</span>}
                    </p>
                    <p className="list__meta">{gift.description}</p>
                  </div>
                </div>
                <div className="list__side">
                  <p className="list__amount">{formatMoney(gift.price)}</p>
                  <div className="list__actions">
                    <button type="button" className="btn btn--small btn--ghost" onClick={() => setEditing(gift)} aria-label={`Editar ${gift.title}`}>
                      <Icon name="edit" size={16} /> Editar
                    </button>
                    {confirmDelete === gift.id ? (
                      <button type="button" className="btn btn--small btn--danger" onClick={() => remove(gift.id)}>
                        Confirmar exclusão
                      </button>
                    ) : (
                      <button type="button" className="btn btn--small btn--ghost" onClick={() => setConfirmDelete(gift.id)} aria-label={`Excluir ${gift.title}`}>
                        <Icon name="trash" size={16} /> Excluir
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ),
          )}
        </ul>
      )}
    </div>
  );
}
