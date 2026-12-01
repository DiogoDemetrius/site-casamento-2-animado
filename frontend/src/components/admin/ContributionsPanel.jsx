import { useState } from 'react';
import { AdminApi } from '../../api/client.js';
import { useAsync } from '../../hooks/useAsync.js';
import { formatDateTime, formatMoney } from '../../utils/format.js';
import Alert from '../ui/Alert.jsx';
import Spinner from '../ui/Spinner.jsx';

const STATUS = { pending: 'Pendente', confirmed: 'Confirmado', cancelled: 'Cancelado' };

export default function ContributionsPanel({ onChange }) {
  const [filter, setFilter] = useState('');
  const { data, error, loading, reload } = useAsync(() => AdminApi.contributions(filter), [filter]);
  const [actionError, setActionError] = useState('');

  async function setStatus(id, status) {
    setActionError('');
    try {
      await AdminApi.updateContribution(id, status);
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
          <h2 className="panel__title">Presentes recebidos</h2>
          <p className="panel__text">Confira no extrato do banco e confirme cada Pix avisado pelos convidados.</p>
        </div>
        <select className="field__control panel__filter" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filtrar por status">
          <option value="">Todos</option>
          <option value="pending">Pendentes</option>
          <option value="confirmed">Confirmados</option>
          <option value="cancelled">Cancelados</option>
        </select>
      </div>
      <Alert type="error">{error?.message || actionError}</Alert>
      {loading && !data && <Spinner />}
      {data?.length === 0 && <p className="empty">Nenhum presente por aqui ainda.</p>}
      {data?.length > 0 && (
        <ul className="list">
          {data.map((c) => (
            <li key={c.id} className="list__item">
              <div className="list__main">
                <p className="list__title">
                  {c.guestName} <span className={`badge badge--${c.status}`}>{STATUS[c.status]}</span>
                </p>
                <p className="list__meta">
                  {c.giftTitle} · {formatDateTime(c.createdAt)}
                  {c.txid && <> · <span className="mono">{c.txid}</span></>}
                </p>
                {c.guestMessage && <p className="list__quote">“{c.guestMessage}”</p>}
              </div>
              <div className="list__side">
                <p className="list__amount">{formatMoney(c.amount)}</p>
                <div className="list__actions">
                  {c.status !== 'confirmed' && (
                    <button type="button" className="btn btn--small btn--primary" onClick={() => setStatus(c.id, 'confirmed')}>
                      Confirmar
                    </button>
                  )}
                  {c.status !== 'cancelled' && (
                    <button type="button" className="btn btn--small btn--ghost" onClick={() => setStatus(c.id, 'cancelled')}>
                      Cancelar
                    </button>
                  )}
                  {c.status !== 'pending' && (
                    <button type="button" className="btn btn--small btn--ghost" onClick={() => setStatus(c.id, 'pending')}>
                      Voltar a pendente
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
