import { useState } from 'react';
import { PublicApi } from '../../api/client.js';
import Alert from '../ui/Alert.jsx';
import Button from '../ui/Button.jsx';
import Field from '../ui/Field.jsx';
import Icon from '../ui/Icon.jsx';
import Reveal from '../ui/Reveal.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';

/** Recados são privados: só o casal lê, na área restrita. */
export default function Messages({ settings }) {
  const [form, setForm] = useState({ author: '', body: '' });
  const [status, setStatus] = useState({ loading: false, error: '', success: '' });

  if (!settings.ativo) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus({ loading: true, error: '', success: '' });
    try {
      await PublicApi.submitMessage(form);
      setForm({ author: '', body: '' });
      setStatus({ loading: false, error: '', success: 'Recado enviado! Os noivos vão adorar.' });
    } catch (error) {
      setStatus({ loading: false, error: error.message, success: '' });
    }
  }

  return (
    <section id="recados" className="section section--tinted">
      <div className="container container--narrow">
        <SectionHeading eyebrow="Recados" title="Deixe uma mensagem" text={settings.texto} />
        <Reveal as="form" className="form note-card" onSubmit={handleSubmit}>
          <span className="note-card__stamp" aria-hidden="true">
            <Icon name="heart" size={22} strokeWidth={1.2} />
          </span>
          <Field label="Seu nome" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} required minLength={2} maxLength={120} />
          <Field as="textarea" label="Mensagem" rows={4} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} required minLength={2} maxLength={600} />
          <Button type="submit" loading={status.loading} className="form__submit">
            Enviar recado
          </Button>
          <Alert type="error">{status.error}</Alert>
          <Alert type="success">{status.success}</Alert>
        </Reveal>
      </div>
    </section>
  );
}
