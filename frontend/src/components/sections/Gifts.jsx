import { useState } from 'react';
import { PublicApi } from '../../api/client.js';
import { useAsync } from '../../hooks/useAsync.js';
import Alert from '../ui/Alert.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import Spinner from '../ui/Spinner.jsx';
import FreeValueCard from './FreeValueCard.jsx';
import GiftCard from './GiftCard.jsx';
import PixModal from './PixModal.jsx';

export default function Gifts({ settings }) {
  const { data: gifts, error, loading } = useAsync(() => PublicApi.getGifts(), []);
  const [selection, setSelection] = useState(null);

  return (
    <section id="presentes" className="section section--tinted">
      <div className="container">
        <SectionHeading eyebrow="Com carinho" title="Lista de presentes" text={settings.texto} />
        {loading && (
          <div className="center">
            <Spinner />
          </div>
        )}
        <Alert type="error">{error && 'Não foi possível carregar a lista de presentes.'}</Alert>
        {gifts && (
          <div className="gifts">
            {gifts.map((gift, index) => (
              <GiftCard key={gift.id} gift={gift} onSelect={setSelection} delay={(index % 3) * 90} />
            ))}
            {settings.valorLivre.ativo && <FreeValueCard limits={settings.valorLivre} onSelect={setSelection} />}
          </div>
        )}
      </div>
      <PixModal selection={selection} onClose={() => setSelection(null)} />
    </section>
  );
}
