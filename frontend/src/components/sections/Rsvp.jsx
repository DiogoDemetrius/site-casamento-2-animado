import { useState } from 'react';
import { PublicApi } from '../../api/client.js';
import { formatDateOnly } from '../../utils/format.js';
import Alert from '../ui/Alert.jsx';
import Button from '../ui/Button.jsx';
import Field from '../ui/Field.jsx';
import Reveal from '../ui/Reveal.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import Sprig from '../ui/Sprig.jsx';

const EMPTY = { name: '', phone: '', attending: true, adults: 1, children: 0, dietary: '', notes: '' };

const range = (max, start = 0) => Array.from({ length: max - start + 1 }, (_, i) => i + start);

export default function Rsvp({ settings }) {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState({ loading: false, error: '', success: '' });

  if (!settings.ativo) return null;

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus({ loading: true, error: '', success: '' });
    try {
      const payload = {
        name: form.name,
        attending: form.attending,
        adults: Number(form.adults),
        children: Number(form.children),
        ...(form.phone && { phone: form.phone }),
        ...(form.dietary && { dietary: form.dietary }),
        ...(form.notes && { notes: form.notes }),
      };
      const result = await PublicApi.submitRsvp(payload);
      const first = form.name.trim().split(' ')[0];
      setStatus({
        loading: false,
        error: '',
        success: result.attending
          ? `Presença confirmada, ${first}! Mal podemos esperar para celebrar com você.`
          : `Obrigado por avisar, ${first}. Vamos sentir sua falta.`,
      });
      setForm(EMPTY);
    } catch (error) {
      setStatus({ loading: false, error: error.message, success: '' });
    }
  }

  return (
    <section id="presenca" className="section rsvp-section">
      <div className="container rsvp">
        <div className="rsvp__intro">
          <SectionHeading eyebrow="RSVP" title="Você vem celebrar com a gente?" text={settings.texto} align="left" />
          {settings.prazo && (
            <Reveal className="rsvp__deadline">
              <span className="rsvp__deadline-label">Confirme até</span>
              <span className="rsvp__deadline-date">{formatDateOnly(settings.prazo)}</span>
              <Sprig className="rsvp__sprig" />
            </Reveal>
          )}
        </div>
        <Reveal as="form" className="form rsvp__card" onSubmit={handleSubmit} noValidate={false}>
          <div className="segmented" role="radiogroup" aria-label="Você vai ao casamento?">
            {[
              [true, 'Estarei presente'],
              [false, 'Não poderei ir'],
            ].map(([value, label]) => (
              <button
                key={label}
                type="button"
                role="radio"
                aria-checked={form.attending === value}
                className={`segmented__option ${form.attending === value ? 'is-active' : ''}`}
                onClick={() => setForm((prev) => ({ ...prev, attending: value }))}
              >
                {label}
              </button>
            ))}
          </div>

          <Field label="Nome completo" value={form.name} onChange={update('name')} required minLength={2} maxLength={120} autoComplete="name" />
          <Field label="WhatsApp" value={form.phone} onChange={update('phone')} inputMode="tel" autoComplete="tel" placeholder="(00) 00000-0000" maxLength={30} />

          {form.attending && (
            <>
              <div className="form__row">
                <Field as="select" label="Adultos (com você)" value={form.adults} onChange={update('adults')}>
                  {range(settings.maxAdultos, 1).map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </Field>
                <Field as="select" label="Crianças" value={form.children} onChange={update('children')}>
                  {range(settings.maxCriancas).map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </Field>
              </div>
              {settings.restricoes.length > 0 && (
                <Field as="select" label="Restrição alimentar" value={form.dietary} onChange={update('dietary')}>
                  <option value="">Nenhuma</option>
                  {settings.restricoes.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </Field>
              )}
            </>
          )}

          <Field as="textarea" label="Algo que devemos saber?" value={form.notes} onChange={update('notes')} maxLength={500} rows={3} placeholder="Nomes dos acompanhantes, alergias, acessibilidade..." />

          <Button type="submit" loading={status.loading} className="form__submit">
            Enviar confirmação
          </Button>
          <Alert type="error">{status.error}</Alert>
          <Alert type="success">{status.success}</Alert>
        </Reveal>
      </div>
    </section>
  );
}
