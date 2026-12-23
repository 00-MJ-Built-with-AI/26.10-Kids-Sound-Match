import { useState, type CSSProperties } from 'react';
import { ForYou, PlaceSheet, Sheet, type HomeModel, type PlaceId } from '../common/home';
import { Bunny, Hill, Hung, paper } from './parts';

/** Home: a street in a paper town. Every building holds a group of games, and Bunny's bus is Start. */
export function Home(home: HomeModel) {
  const [open, setOpen] = useState<PlaceId | 'parents' | 'children' | null>(null);
  const close = () => setOpen(null);
  const building = (id: PlaceId) => {
    const place = home.places.find((p) => p.id === id);
    if (!place || !place.tiles.length) return null;
    return (
      <button type="button" className={`building building-${id}`} data-go={id} onClick={() => setOpen(id)}>
        <img src={paper(`town/${id}`)} alt="" draggable={false} />
        <span className="building-sign">{place.label}</span>
      </button>
    );
  };
  return (
    <div className={`paper-home${home.night ? ' night' : ''}`}>
      <div className="town">
        <div className="town-sky" aria-hidden="true">
          {home.night ? (
            <>
              <Hung file="sky/moon" x={56} h={44} />
              <Hung file="sky/star1" x={24} h={20} delay={2} />
              <Hung file="sky/star2" x={42} h={13} delay={4} />
              <Hung file="sky/star3" x={84} h={34} delay={1} />
            </>
          ) : (
            <>
              <img className="town-sun" src={paper('sky/sun')} alt="" />
              <Hung file="sky/cloud1" x={12} h={28} />
              <Hung file="sky/cloud2" x={43} h={18} delay={3} />
              <Hung file="sky/cloud3" x={80} h={38} delay={5} />
            </>
          )}
          {home.season === 'ramadan' && [18, 46, 72].map((x, i) => <Hung key={x} file={i === 1 ? 'sky/crescent' : 'sky/lantern1'} x={x} h={i === 1 ? 26 : 33} delay={i * 2} />)}
          {home.season === 'eid' && <img className="bunting" src={paper('ui/bunting')} alt="" />}
        </div>
        <Hill edge="hill1" color="var(--g1)" className="h1" />
        <div className="street street-back">
          {building('songs')}
          <img className="street-tree" src={paper('town/tree1')} alt="" />
          {building('bed')}
        </div>
        <Hill edge="hill3" color="var(--g2)" className="h2" />
        <div className="street street-front">
          {building('learn')}
          {building('her')}
          {building('together')}
        </div>
        <Hill edge="hill2" color="var(--g3)" className="h3" />
        <Hill edge="flat" color="var(--road)" className="h4">
          <span className="road-line" />
        </Hill>
        <button type="button" className="bus" data-go="start" onClick={home.start.on} disabled={!home.start.ok}>
          <Bunny mood="wave" />
          <img className="bus-body" src={paper('town/bus')} alt="" draggable={false} />
          <img className="wheel a" src={paper('town/wheel')} alt="" draggable={false} />
          <img className="wheel b" src={paper('town/wheel')} alt="" draggable={false} />
          <span className="bus-word">{home.start.label}</span>
        </button>
        <Hill edge="hill1" color="var(--g2)" className="h5" />
        <img className="edge-flower a" src={paper('town/flower1')} alt="" />
        <img className="edge-flower b" src={paper('town/flower4')} alt="" />
        <div className="town-cards">
          {home.lesson && (
            <button type="button" className="town-card words" onClick={home.lesson.on}>
              <span className="town-pics">
                {home.lesson.words.slice(0, 3).map((w) => (
                  <img key={w.picture} src={w.picture} alt={w.name} />
                ))}
              </span>
              <strong>{home.lesson.label}</strong>
            </button>
          )}
          {home.menu && (
            <button type="button" className="town-card pick" data-go="menu" onClick={home.menu.on}>
              <img src={paper('town/picks')} alt="" />
              <strong>{home.menu.label}</strong>
            </button>
          )}
        </div>
        <h1 className="town-name">{home.title}</h1>
        {home.children ? (
          <button type="button" className="town-child" aria-label={home.title} onClick={() => setOpen('children')}>
            {home.avatar}
          </button>
        ) : (
          <span className="town-child">{home.avatar}</span>
        )}
        <button type="button" className="town-door" data-go="parents" aria-label={home.parentsLabel} onClick={() => setOpen('parents')}>
          <img src={paper('town/door')} alt="" />
        </button>
      </div>
      <div className="town-more" style={{ '--sheet': 'var(--g2)' } as CSSProperties}>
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
