import { useState } from 'react';
import { designPicture, markDesignsSeen, newDesigns, offeredDesigns } from '../../design/offered';
import { useI18n } from '../../i18n/I18n';
import type { StringKey } from '../../i18n/strings';
import { isDesign, type Design, type Look } from '../../settings/settings';
import { Mascot } from '../kid/Mascot';

const NAMES: Record<Design, StringKey> = { paper: 'lookPaper', clay: 'lookClay', cartoon: 'lookCartoon' };

/** The complete designs, each with a real picture of its Home. */
function Worlds({ look, onChange }: { look: Look; onChange: (look: Look) => void }) {
  const { t } = useI18n();
  return (
    <div className="world-grid" role="radiogroup" aria-label={t('settingsLook')}>
      {offeredDesigns().map((d) => (
        <button type="button" key={d} role="radio" aria-checked={look === d} className={`world-tile${look === d ? ' on' : ''}`} onClick={() => onChange(d)}>
          <img src={designPicture(d)} alt="" />
          {t(NAMES[d])}
        </button>
      ))}
    </div>
  );
}

/** Choosing a look (Settings and the end of a game): the complete designs first, the older looks folded under them. */
export function LookGrid({ look, onChange }: { look: Look; onChange: (look: Look) => void }) {
  const { t } = useI18n();
  if (!offeredDesigns().length) return <OlderLooks look={look} onChange={onChange} />;
  return (
    <>
      <Worlds look={look} onChange={onChange} />
      <details className="older-looks" open={!isDesign(look)}>
        <summary>{t('lookOlder')}</summary>
        <OlderLooks look={look} onChange={onChange} />
      </details>
    </>
  );
}

/** On Home, once for each time a new design arrives: choose her world. */
export function NewLookCard({ look, onChange }: { look: Look; onChange: (look: Look) => void }) {
  const { t } = useI18n();
  const [show, setShow] = useState(() => newDesigns().length > 0);
  if (!show) return null;
  const done = () => {
    markDesignsSeen();
    setShow(false);
  };
  return (
    <section className="card new-look-card">
      <h2>🎨 {t('newLookTitle')}</h2>
      <p>{t('newLookBody')}</p>
      <Worlds
        look={look}
        onChange={(next) => {
          done();
          onChange(next);
        }}
      />
      <div className="nudge-actions">
        <button type="button" className="btn ghost" onClick={done}>
          {t('recordCardLater')}
        </button>
      </div>
    </section>
  );
}

/** The five older looks, each shown with the same cow. */
function OlderLooks({ look, onChange }: { look: Look; onChange: (look: Look) => void }) {
  const { t } = useI18n();
  const base = `${import.meta.env.BASE_URL}assets/`;
  const tiles: { id: Look; label: string; picture: string }[] = [
    { id: 'now', label: t('lookNow'), picture: `${base}packs/animals/cow.jpg` },
    { id: 'sticker', label: t('lookSticker'), picture: `${base}looks/sticker/animals/cow.webp` },
    { id: 'storybook', label: t('lookStorybook'), picture: `${base}packs/animals/cow.svg` },
    { id: 'puffy', label: t('lookPuffy'), picture: `${base}looks/puffy/animals/cow.webp` },
    { id: 'bunny', label: t('lookBunny'), picture: `${base}packs/animals/cow.jpg` },
  ];
  return (
    <div className="look-grid" role="radiogroup" aria-label={t('settingsLook')}>
      {tiles.map((tile) => (
        <button
          type="button"
          key={tile.id}
          role="radio"
          aria-checked={look === tile.id}
          className={`look-tile look-tile-${tile.id}${look === tile.id ? ' on' : ''}`}
          onClick={() => onChange(tile.id)}
        >
          <span className="look-pic">
            <img src={tile.picture} alt="" />
            {tile.id === 'bunny' && <Mascot mood="wave" className="look-bunny" />}
          </span>
          {tile.label}
        </button>
      ))}
    </div>
  );
}
