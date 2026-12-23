import { useState } from 'react';
import { ForYou, PlaceSheet, Sheet, type HomeModel, type PlaceId } from '../common/home';
import { Bunny, Garland, letters, toon } from './parts';

const FRIENDS: Record<PlaceId, string> = { learn: 'owl', bed: 'bear', her: 'toybox', together: 'pals', songs: 'frog' };

/** Home: a big tree on a meadow with a friend for every group of games, and Bunny at the Start button on the path. */
export function Home(home: HomeModel) {
  const [open, setOpen] = useState<PlaceId | 'parents' | 'children' | null>(null);
  const close = () => setOpen(null);
  const season = home.season === 'ramadan' || home.season === 'eid' ? home.season : null;
  return (
    <div className={`toon-home${home.night ? ' night' : ''}`}>
      <div className="tn-land">
        <div className="tn-painted" aria-hidden="true">
          <i className="tn-far" />
          <i className="tn-meadow" />
          <i className="tn-path" />
          <i className="tn-tree" />
          <i className="tn-leaves" />
        </div>
        {season && <Garland season={season} />}
        <div className="tn-friends">
          <img className="tn-zz" src={toon('home/zz')} alt="" draggable={false} />
          {home.places.map(
            (p) =>
              p.tiles.length > 0 && (
                <button key={p.id} type="button" className={`tn-friend at-${p.id}`} data-go={p.id} onClick={() => setOpen(p.id)}>
                  <img src={toon(`home/${FRIENDS[p.id]}`)} alt="" draggable={false} />
                  <span className="tn-ink" style={letters(p.label)}>
                    {p.label}
                  </span>
                </button>
              ),
          )}
        </div>
        <div className="tn-controls">
          <button type="button" className="tn-start" data-go="start" onClick={home.start.on} disabled={!home.start.ok}>
            <span className="tn-ink" style={letters(home.start.label)}>
              {home.start.label}
            </span>
          </button>
          <Bunny mood="point" className="tn-host" />
          <div className="tn-pair">
            {home.lesson && (
              <button type="button" className="tn-card today" data-go="lesson" onClick={home.lesson.on}>
                <span className="tn-words">
                  {home.lesson.words.slice(0, 3).map((w) => (
                    <img key={w.picture} src={w.picture} alt={w.name} />
                  ))}
                </span>
                <strong className="tn-ink" style={letters(home.lesson.label)}>
                  {home.lesson.label}
                </strong>
              </button>
            )}
            {home.menu && (
              <button type="button" className="tn-card choose" data-go="menu" onClick={home.menu.on}>
                <img className="tn-picks" src={toon('home/picks')} alt="" />
                <strong className="tn-ink" style={letters(home.menu.label)}>
                  {home.menu.label}
                </strong>
              </button>
            )}
          </div>
        </div>
        <h1 className="tn-name">{home.title}</h1>
        {home.children ? (
          <button type="button" className="tn-disc tn-child" aria-label={home.title} onClick={() => setOpen('children')}>
            {home.avatar}
          </button>
        ) : (
          <span className="tn-disc tn-child">{home.avatar}</span>
        )}
        <button type="button" className="tn-disc tn-door" data-go="parents" aria-label={home.parentsLabel} onClick={() => setOpen('parents')}>
          <img src={toon('ui/keyhole')} alt="" />
        </button>
      </div>
      <div className="tn-more">
        {home.seasonLine && <p className="season-line tn-ink">{home.seasonLine}</p>}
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
