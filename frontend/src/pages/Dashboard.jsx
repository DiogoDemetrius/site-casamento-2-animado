import { useState } from 'react';
import { AdminApi } from '../api/client.js';
import ContributionsPanel from '../components/admin/ContributionsPanel.jsx';
import GiftsManager from '../components/admin/GiftsManager.jsx';
import MessagesPanel from '../components/admin/MessagesPanel.jsx';
import PasswordForm from '../components/admin/PasswordForm.jsx';
import RsvpPanel from '../components/admin/RsvpPanel.jsx';
import StatCard from '../components/admin/StatCard.jsx';
import Alert from '../components/ui/Alert.jsx';
import Icon from '../components/ui/Icon.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSiteConfig } from '../context/SiteConfigContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { formatMoney } from '../utils/format.js';
import { getMonogram } from './PublicSite.jsx';

const TABS = [
  ['contributions', 'Presentes recebidos'],
  ['gifts', 'Lista de presentes'],
  ['rsvps', 'Confirmações'],
  ['messages', 'Recados'],
  ['account', 'Conta'],
];

export default function Dashboard() {
  const { config } = useSiteConfig();
  const { user, logout } = useAuth();
  const [tab, setTab] = useState('contributions');
  const summary = useAsync(() => AdminApi.dashboard(), []);
  const s = summary.data;

  return (
    <div className="admin">
      <header className="admin__bar">
        <div className="admin__brand">
          <span className="admin__monogram">{getMonogram(config.casal)}</span>
          <div>
            <p className="admin__title">Painel do casal</p>
            <p className="admin__subtitle">{user?.email}</p>
          </div>
        </div>
        <button type="button" className="btn btn--ghost btn--small" onClick={logout}>
          <Icon name="logout" size={18} /> Sair
        </button>
      </header>

      <main className="admin__main">
        <Alert type="error">{summary.error?.message}</Alert>
        {summary.loading && !s && (
          <div className="center">
            <Spinner />
          </div>
        )}
        {s && (
          <section className="stats" aria-label="Resumo">
            <StatCard label="Arrecadado (confirmado)" value={formatMoney(s.gifts.confirmedAmount)} hint={`${s.gifts.confirmedCount} presentes`} highlight />
            <StatCard label="Aguardando conferência" value={formatMoney(s.gifts.pendingAmount)} hint={`${s.gifts.pendingCount} avisos de Pix`} />
            <StatCard label="Convidados confirmados" value={s.rsvp.guests} hint={`${s.rsvp.adults} adultos · ${s.rsvp.children} crianças`} />
            <StatCard label="Não vão" value={s.rsvp.declined} hint={`${s.rsvp.withDietary} com restrição alimentar`} />
            <StatCard label="Recados" value={s.messages.total} hint={`${s.messages.unread} não lidos`} />
          </section>
        )}

        <nav className="tabs" role="tablist" aria-label="Seções do painel">
          {TABS.map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={tab === key} className={`tabs__tab ${tab === key ? 'is-active' : ''}`} onClick={() => setTab(key)}>
              {label}
            </button>
          ))}
        </nav>

        <section className="panel" role="tabpanel">
          {tab === 'contributions' && <ContributionsPanel onChange={summary.reload} />}
          {tab === 'gifts' && <GiftsManager />}
          {tab === 'rsvps' && <RsvpPanel />}
          {tab === 'messages' && <MessagesPanel onChange={summary.reload} />}
          {tab === 'account' && <PasswordForm />}
        </section>
      </main>
    </div>
  );
}
