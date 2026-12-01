import { useEffect, useState } from 'react';
import { PublicApi } from '../../api/client.js';
import { formatMoney } from '../../utils/format.js';
import Alert from '../ui/Alert.jsx';
import Button from '../ui/Button.jsx';
import Field from '../ui/Field.jsx';
import Icon from '../ui/Icon.jsx';
import Modal from '../ui/Modal.jsx';
import Spinner from '../ui/Spinner.jsx';

/**
 * Fluxo do presente:
 * 1. gera o QR Pix no backend (o valor do presente vem do banco);
 * 2. convidado paga no app do banco;
 * 3. convidado avisa "Já fiz o Pix" com nome e recado (fica pendente para o casal conferir).
 */
export default function PixModal({ selection, onClose }) {
  const [charge, setCharge] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [step, setStep] = useState('pay');
  const [guest, setGuest] = useState({ name: '', message: '' });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!selection) return;
    setCharge(null);
    setError('');
    setCopied(false);
    setStep('pay');
    const body = selection.giftId ? { giftId: selection.giftId } : { amount: selection.amount };
    PublicApi.createPixCharge(body)
      .then(setCharge)
      .catch((err) => setError(err.message));
  }, [selection]);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(charge.payload);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setError('Não foi possível copiar. Selecione o código e copie manualmente.');
    }
  }

  async function confirmPayment(event) {
    event.preventDefault();
    setSending(true);
    setError('');
    try {
      await PublicApi.registerContribution({
        ...(charge.giftId ? { giftId: charge.giftId } : { amount: charge.amount }),
        guestName: guest.name,
        ...(guest.message && { message: guest.message }),
        txid: charge.txid,
      });
      setStep('done');
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <Modal open={Boolean(selection)} onClose={onClose} title="Presentear com Pix" className="pix-modal">
      <header className="pix-modal__header">
        <p className="pix-modal__eyebrow">Presente</p>
        <h3 className="pix-modal__title">{selection?.title}</h3>
        {charge && <p className="pix-modal__amount">{formatMoney(charge.amount)}</p>}
      </header>

      <div className="pix-modal__content">
        {!charge && !error && (
          <div className="pix-modal__loading">
            <Spinner />
          </div>
        )}

        {charge && step === 'pay' && (
          <>
            <img className="pix-modal__qr" src={charge.qrCode} alt="QR Code Pix" width="220" height="220" />
            <p className="pix-modal__hint">
              Abra o app do seu banco, escolha <strong>Pix</strong> e aponte a câmera para o QR Code, ou use o código copia e cola.
              O pagamento vai para <strong>{charge.receiverName}</strong>.
            </p>
            <div className="copybox">
              <code className="copybox__code">{charge.payload}</code>
              <Button variant={copied ? 'success' : 'primary'} onClick={copyCode} type="button">
                <Icon name={copied ? 'check' : 'copy'} size={18} /> {copied ? 'Copiado' : 'Copiar código'}
              </Button>
            </div>
            <Button variant="outline" type="button" className="btn--block" onClick={() => setStep('confirm')}>
              Já fiz o Pix
            </Button>
          </>
        )}

        {charge && step === 'confirm' && (
          <form className="form" onSubmit={confirmPayment}>
            <p className="pix-modal__hint">Conte para os noivos quem enviou o presente.</p>
            <Field label="Seu nome" value={guest.name} onChange={(e) => setGuest({ ...guest, name: e.target.value })} required minLength={2} maxLength={120} autoComplete="name" />
            <Field as="textarea" label="Mensagem (opcional)" rows={3} maxLength={500} value={guest.message} onChange={(e) => setGuest({ ...guest, message: e.target.value })} />
            <Button type="submit" loading={sending} className="btn--block">
              Enviar
            </Button>
            <button type="button" className="link-button" onClick={() => setStep('pay')}>
              Voltar ao QR Code
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="pix-modal__done">
            <span className="pix-modal__check">
              <Icon name="check" size={32} />
            </span>
            <p>Muito obrigado pelo carinho! Os noivos vão receber o seu recado.</p>
            <Button type="button" onClick={onClose}>
              Fechar
            </Button>
          </div>
        )}

        <Alert type="error">{error}</Alert>
      </div>
    </Modal>
  );
}
