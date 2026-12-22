import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useI18n } from '../../i18n/I18n';
import type { Season } from '../../settings/season';
import { BackIcon } from '../../ui/parent/components';

/** The five places on Home that hold every game. */
export type PlaceId = 'learn' | 'her' | 'together' | 'songs' | 'bed';
export interface HomeTile {
  id: string;
  label: string;
  /** For when she's older: the age it suits. */
  later?: string;
}

/** Everything Home shows, worked out by the app; each design lays it out in its own world. */
export interface HomeModel {
  title: string;
  avatar: ReactNode;
  /** The children to choose from, when there's more than one. */
  children: ReactNode;
  season: Season | null;
  seasonLine?: string;
  night: boolean;
  start: { label: string; on: () => void; ok: boolean };
  menu: { label: string; on: () => void } | null;
  lesson: { label: string; words: { picture: string; name: string }[]; on: () => void } | null;
  places: { id: PlaceId; label: string; tiles: HomeTile[] }[];
  /** A game's own button, with its picture, name and tip. */
  tile: (t: HomeTile) => ReactNode;
  /** Her favourites, shown first in "Her games". */
  favourites: { tiles: HomeTile[]; label: string; editLabel: string; onEdit: () => void };
  plan: ReactNode;
  notices: ReactNode;
  /** What's behind the parents' door: every link, this game's settings, notes. */
  parents: ReactNode;
  parentsLabel: string;
  stamp: ReactNode;
}

/** A full page over Home: inside a building, or behind the parents' door. */
export function Sheet({ label, className, onClose, children }: { label: string; className: string; onClose: () => void; children: ReactNode }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = before;
    };
  }, [onClose]);
  return (
    <div className={`sheet-page ${className}`} role="dialog" aria-modal="true" aria-label={label} ref={ref} tabIndex={-1}>
      <header className="sheet-top">
        <button type="button" className="icon-btn back" onClick={onClose} aria-label={t('back')}>
          <BackIcon />
        </button>
        <h1>{label}</h1>
      </header>
      <div className="sheet-body">{children}</div>
    </div>
  );
}

/** One building's games: her favourites first (in "Her games"), then the rest, then the ones for later. */
export function PlaceSheet({ home, id, onClose }: { home: HomeModel; id: PlaceId; onClose: () => void }) {
  const { t } = useI18n();
  const place = home.places.find((p) => p.id === id)!;
  const { favourites: fav } = home;
  const first = id === 'her' ? fav.tiles : [];
  const now = place.tiles.filter((g) => !g.later && !first.some((f) => f.id === g.id)), later = place.tiles.filter((g) => g.later);
  return (
    <Sheet label={place.label} className={`place place-${id}`} onClose={onClose}>
      {id === 'her' && (
        <section className="games-group fav-group">
          <h2 className="games-title">
            {fav.label}
            <button type="button" className="fav-edit" onClick={fav.onEdit}>
              {fav.editLabel}
            </button>
          </h2>
          <div className="games-row">{first.map(home.tile)}</div>
        </section>
      )}
      <div className="games-row">{now.map(home.tile)}</div>
      {later.length > 0 && (
        <section className="games-group later-games">
          <h2 className="games-title">{t('laterGames', { n: later.length })}</h2>
          <div className="games-row">{later.map(home.tile)}</div>
        </section>
      )}
    </Sheet>
  );
}

/** One reminder at a time; the others wait behind "more for you". */
export function ForYou({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const look = () => setCount(el.childElementCount);
    look();
    const watch = new MutationObserver(look);
    watch.observe(el, { childList: true });
    return () => watch.disconnect();
  }, []);
  return (
    <div className="for-you">
      <div ref={ref} className={open ? 'for-you-list open' : 'for-you-list'}>
        {children}
      </div>
      {count > 1 && (
        <button type="button" className="for-you-more" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? t('forYouLess') : t('forYouMore', { n: count - 1 })}
        </button>
      )}
    </div>
  );
}
