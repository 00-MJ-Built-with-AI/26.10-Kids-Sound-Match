import { useState } from 'react';
import { art } from '../pics';
import { ForYou, PlaceSheet, Sheet, type HomeModel, type PlaceId } from '../common/home';
import { Bunny, clay, Flags, Hung } from './parts';

const TOYS: Record<PlaceId, string> = { learn: 'blocks', songs: 'drum', together: 'ball', her: 'rings', bed: 'night' };

/** Home: a round clay table with a toy for every group of games, Bunny behind it, and Start as one big slab of clay. */
export function Home(home: HomeModel) {
  const [open, setOpen] = useState<PlaceId | 'parents' | 'children' | null>(null);
  const close = () => setOpen(null);
  const season = home.season === 'ramadan' || home.season === 'eid' ? home.season : null;
  return (
    <div className={`clay-home cl-studio${home.night ? ' dark' : ''}`}>
      <div className="cl-desk">
        {season && <Flags src={art(`backgrounds/season-${season}.webp`, 'clay')} />}
        {home.night && !season && (
          <>
            <Hung file="moon" x={16} h={26} delay={2} />
            <Hung file="star" x={74} h={18} />
          </>
        )}
        <div className="cl-table">
          <img className="cl-table-top" src={clay('home/table')} alt="" draggable={false} />
          <Bunny mood="wave" className="cl-host" />
          {home.places.map(
            (p) =>
              p.tiles.length > 0 && (
                <button key={p.id} type="button" className={`cl-toy toy-${p.id}`} data-go={p.id} onClick={() => setOpen(p.id)}>
                  <img src={clay(`home/${TOYS[p.id]}`)} alt="" draggable={false} />
                  <span>{p.label}</span>
                </button>
              ),
          )}
        </div>
        <div className="cl-controls">
          <button type="button" className="cl-start" data-go="start" onClick={home.start.on} disabled={!home.start.ok}>
            <img src={clay('home/start')} alt="" draggable={false} />
            <span>{home.start.label}</span>
          </button>
          <div className="cl-pair">
            {home.lesson && (
              <button type="button" className="cl-card" data-go="lesson" onClick={home.lesson.on}>
                <img className="cl-slab" src={clay('home/card-butter')} alt="" draggable={false} />
                <span className="cl-words">
                  {home.lesson.words.slice(0, 3).map((w) => (
                    <img key={w.picture} src={w.picture} alt={w.name} />
                  ))}
                </span>
                <strong>{home.lesson.label}</strong>
              </button>
            )}
            {home.menu && (
              <button type="button" className="cl-card" data-go="menu" onClick={home.menu.on}>
                <img className="cl-slab" src={clay('home/card-mint')} alt="" draggable={false} />
                <img className="cl-picks" src={clay('home/picks')} alt="" />
                <strong>{home.menu.label}</strong>
              </button>
            )}
          </div>
        </div>
        <h1 className="cl-name">{home.title}</h1>
        {home.children ? (
          <button type="button" className="cl-child" aria-label={home.title} onClick={() => setOpen('children')}>
            {home.avatar}
          </button>
        ) : (
          <span className="cl-child">{home.avatar}</span>
        )}
        <button type="button" className="cl-door" data-go="parents" aria-label={home.parentsLabel} onClick={() => setOpen('parents')}>
          <img src={clay('home/key')} alt="" />
        </button>
      </div>
      <div className="cl-more">
        {home.seasonLine && <p className="season-line">{home.seasonLine}</p>}
        <ForYou>{home.notices}</ForYou>
        {home.plan}
        {home.stamp}
      </div>
      {open === 'parents' && (
        <Sheet label={home.parentsLabel} className="parents" onClose={close}>
          {home.parents}
        </Sheet>
      )}
      {open === 'children' && (
        <Sheet label={home.title} className="parents" onClose={close}>
          {home.children}
        </Sheet>
      )}
      {open && open !== 'parents' && open !== 'children' && <PlaceSheet home={home} id={open} onClose={close} />}
    </div>
  );
}
