import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';

/** Modal acessível baseado em <dialog>: fecha com Esc, clique fora ou botão. */
export default function Modal({ open, onClose, title, children, className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`modal ${className}`}
      data-lenis-prevent
      onClose={onClose}
      onClick={(event) => event.target === ref.current && onClose()}
      aria-label={title}
    >
      <div className="modal__body">
        <button type="button" className="modal__close" onClick={onClose} aria-label="Fechar">
          <Icon name="close" size={22} />
        </button>
        {children}
      </div>
    </dialog>
  );
}
