import { useState } from 'react';
import { AdminApi } from '../../api/client.js';
import { useAsync } from '../../hooks/useAsync.js';
import { formatDateTime } from '../../utils/format.js';
import Alert from '../ui/Alert.jsx';
import Icon from '../ui/Icon.jsx';
import Spinner from '../ui/Spinner.jsx';

export default function MessagesPanel({ onChange }) {
  const { data, error, loading, reload } = useAsync(() => AdminApi.messages(), []);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [actionError, setActionError] = useState('');

  async function run(action) {
    setActionError('');
    try {
      await action();
      setConfirmDelete(null);
      await reload();
      onChange?.();
    } catch (err) {
      setActionError(err.message);
    }
  }

  return (
    <div>
      <div className="panel__head">
        <div>
          <h2 className="panel__title">Recados dos convidados</h2>
          <p className="panel__text">Só vocês dois veem estas mensagens.</p>
        </div>
      </div>
      <Alert type="error">{error?.message || actionError}</Alert>
      {loading && !data && <Spinner />}
      {data?.length === 0 && <p className="empty">Nenhum recado ainda.</p>}
      {data?.length > 0 && (
        <ul className="notes">
          {data.map((m) => (
            <li key={m.id} className={`note ${m.read ? '' : 'note--unread'}`}>
              <p className="note__body">{m.body}</p>
              <p className="note__meta">
                <strong>{m.author}</strong> · {formatDateTime(m.createdAt)}
              </p>
              <div className="list__actions">
                <button type="button" className="btn btn--small btn--ghost" onClick={() => run(() => AdminApi.markMessage(m.id, !m.read))}>
                  <Icon name="check" size={16} /> {m.read ? 'Marcar como não lido' : 'Marcar como lido'}
                </button>
                {confirmDelete === m.id ? (
                  <button type="button" className="btn btn--small btn--danger" onClick={() => run(() => AdminApi.deleteMessage(m.id))}>
                    Confirmar exclusão
                  </button>
                ) : (
                  <button type="button" className="btn btn--small btn--ghost" onClick={() => setConfirmDelete(m.id)}>
                    <Icon name="trash" size={16} /> Excluir
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
