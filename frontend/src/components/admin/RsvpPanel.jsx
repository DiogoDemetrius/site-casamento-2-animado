import { useState } from 'react';
import { AdminApi } from '../../api/client.js';
import { useAsync } from '../../hooks/useAsync.js';
import { formatDateTime } from '../../utils/format.js';
import Alert from '../ui/Alert.jsx';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import Spinner from '../ui/Spinner.jsx';

export default function RsvpPanel() {
  const { data, error, loading } = useAsync(() => AdminApi.rsvps(), []);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');

  async function exportCsv() {
    setExporting(true);
    setExportError('');
    try {
      const blob = await AdminApi.exportRsvps();
      const url = URL.createObjectURL(blob);
      const link = Object.assign(document.createElement('a'), { href: url, download: 'confirmacoes.csv' });
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setExportError(err.message);
    } finally {
      setExporting(false);
    }
  }

  return (
    <div>
      <div className="panel__head">
        <div>
          <h2 className="panel__title">Confirmações de presença</h2>
          <p className="panel__text">Use a planilha para fechar o número com o buffet.</p>
        </div>
        <Button type="button" size="small" variant="outline" loading={exporting} onClick={exportCsv}>
          <Icon name="download" size={16} /> Exportar CSV
        </Button>
      </div>
      <Alert type="error">{error?.message || exportError}</Alert>
      {loading && !data && <Spinner />}
      {data?.length === 0 && <p className="empty">Ninguém confirmou ainda.</p>}
      {data?.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Vai</th>
                <th className="num">Adultos</th>
                <th className="num">Crianças</th>
                <th>Restrição</th>
                <th>Observações</th>
                <th>Respondido</th>
              </tr>
            </thead>
            <tbody>
              {data.map((r) => (
                <tr key={r.id}>
                  <td data-label="Nome">
                    {r.name}
                    {r.phone && <span className="table__sub">{r.phone}</span>}
                  </td>
                  <td data-label="Vai">
                    <span className={`badge badge--${r.attending ? 'confirmed' : 'cancelled'}`}>{r.attending ? 'Sim' : 'Não'}</span>
                  </td>
                  <td data-label="Adultos" className="num">{r.adults}</td>
                  <td data-label="Crianças" className="num">{r.children}</td>
                  <td data-label="Restrição">{r.dietary || '—'}</td>
                  <td data-label="Observações">{r.notes || '—'}</td>
                  <td data-label="Respondido">{formatDateTime(r.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
