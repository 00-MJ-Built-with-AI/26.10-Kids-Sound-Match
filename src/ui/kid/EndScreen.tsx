import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { LoadedPack } from '../../content/types';
import { designNow } from '../../design/pics';
import { useI18n } from '../../i18n/I18n';
import { activeGroup, groupPlayable, pickPatch } from '../../settings/quickPick';
import type { Look, Settings } from '../../settings/settings';
import { LookGrid } from '../parent/LookPicker';
import {
  ActionsIcon,
  FeelIcon,
  MoonIcon,
  PaintIcon,
  MusicIcon,
  HideIcon,
  OppositesIcon,
  PuzzleIcon,
  ShapesIcon,
  BigIcon,
  BookIcon,
  BubblesIcon,
  CareIcon,
  CountIcon,
  ExploreIcon,
  HuntIcon,
  MemoryIcon,
  MissingIcon,
  OddIcon,
  PeekabooIcon,
  PlayIcon,
  PointIcon,
  SceneIcon,
  SingIcon,
  SoundsIcon,
  TalkIcon,
  TidyIcon,
  TurnsIcon,
} from './icons';
import type { KidKind } from './kidSnapshot';
import { choosePictures } from './layout';
import { AlbumIcon } from './Stickers';
import { FindReal, type FindRealAsk } from './FindReal';
import { MenuGrid } from './KidMenu';
import { gamePicture } from '../parent/games';
import type { RealThing } from '../../content/realThings';

/** What the end screen's quick picker can offer, from App. */
export interface PickerOptions {
  /** Packs with enough pictures to play. */
  packs: readonly LoadedPack[];
  settings: Settings;
  /** The game just played. */
  kind: KidKind;
  /** The games that can be started now. */
  available: readonly KidKind[];
  /** Starts a game (counted against today's play-again limit) after saving the pack and group. */
  onPlay: (kind: KidKind, patch: Partial<Settings>) => void;
  /** Find the real one: what to ask after this game, if it's time to. */
  realThing?: () => FindRealAsk | null;
  onRealDone?: (thing: RealThing, found: boolean) => void;
  /** Changes the look for this child, straight from the end of a game. */
  onLook?: (look: Look) => void;
  /** Her own menu: the games to offer instead of play-again. */
  menu?: readonly KidKind[];
  onMenu?: (kind: KidKind) => void;
}

/** Games that play the chosen pack; the others bring their own pictures. */
const USES_PACK: readonly KidKind[] = ['game', 'turns', 'talk', 'book', 'bedtime', 'puzzle', 'big', 'missing', 'bubbles', 'peekaboo', 'explore', 'memory'];

/** Four squares: "choose". */
function PickIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="7.5" height="7.5" rx="2" fill="currentColor" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" fill="currentColor" opacity="0.6" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" fill="currentColor" opacity="0.6" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" fill="currentColor" />
    </svg>
  );
}

/** A painter's palette: change the look. */
function PaletteIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3C6.8 3 2.5 6.9 2.5 11.8c0 4.6 3.8 8.2 8.5 8.2 1.4 0 2.2-.9 2.2-2 0-.6-.3-1.1-.6-1.5-.3-.4-.5-.8-.5-1.2 0-1 .8-1.7 1.8-1.7h2.3c2.9 0 5.3-2 5.3-5C21.5 5.7 17.3 3 12 3z" fill="#fff4dc" stroke="#7a5a3a" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="7.3" cy="11.2" r="1.7" fill="#f05a8c" />
      <circle cx="10.3" cy="7" r="1.7" fill="#f7a14a" />
      <circle cx="15.2" cy="7" r="1.7" fill="#4fb477" />
      <circle cx="18.2" cy="10.8" r="1.7" fill="#5b8def" />
    </svg>
  );
}

/**
 * After a game: a big play-again button in the middle, the sticker album in one bottom corner and
 * a small "choose" button in the other, for picking another pack, group or game without the PIN.
 * The look can be changed from the top corner too. Nothing else can be changed from here, so it's
 * fine if the child taps it.
 */
export function EndScreen({
  canReplay,
  onPlayAgain,
  onAlbum,
  picker,
}: {
  canReplay: boolean;
  onPlayAgain: () => void;
  onAlbum: () => void;
  picker?: PickerOptions;
}) {
  const { t } = useI18n();
  const [picking, setPicking] = useState(false);
  const [real, setReal] = useState<FindRealAsk | null>(() => picker?.realThing?.() ?? null);
  const [choosingLook, setChoosingLook] = useState(false);
  // The game on screen holds the pictures it started with, so a new look needs a fresh start.
  const lookAtStart = useRef(picker?.settings.look);
  const lookChanged = picker !== undefined && picker.settings.look !== lookAtStart.current;
  const lookControls = picker?.onLook && (
    <>
      <button type="button" className="end-look" aria-label={t('endChangeLook')} onClick={() => setChoosingLook(true)}>
        <PaletteIcon />
      </button>
      {choosingLook && (
        <div className="quick-picker" role="dialog" aria-modal="true" aria-label={t('endChangeLook')} onPointerDown={(e) => e.stopPropagation()}>
          <div className="qp-top">
            <h2>{t('endChangeLook')}</h2>
            <button type="button" className="album-close" aria-label={t('close')} onClick={() => setChoosingLook(false)}>
              <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
                <path d="M8 8l14 14M22 8L8 22" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <LookGrid
            look={picker.settings.look}
            onChange={(look) => {
              picker.onLook!(look);
              setChoosingLook(false);
            }}
          />
        </div>
      )}
    </>
  );
  if (real) {
    return (
      <div className="end-screen">
        <FindReal
          ask={real}
          onDone={(found) => {
            picker?.onRealDone?.(real.thing, found);
            setReal(null);
          }}
        />
      </div>
    );
  }
  if (canReplay && picker?.menu?.length) {
    return (
      <div className="end-screen">
        <MenuGrid kinds={picker.menu} onPick={picker.onMenu!} />
        {lookControls}
      </div>
    );
  }
  return (
    <div className="end-screen">
      {lookControls}
      {canReplay && (
        <button type="button" className="end-play" aria-label={t('playAgain')} onClick={lookChanged ? () => picker.onPlay(picker.kind, {}) : onPlayAgain}>
          <PlayIcon />
        </button>
      )}
      <button type="button" className="album-btn end-album" aria-label={t('stickerAlbum')} onClick={onAlbum}>
        <AlbumIcon />
      </button>
      {canReplay && picker && picker.available.length > 0 && (
        <button type="button" className="end-pick" aria-label={t('quickPick')} onClick={() => setPicking(true)}>
          <PickIcon />
        </button>
      )}
      {picking && picker && <QuickPicker {...picker} onClose={() => setPicking(false)} />}
    </div>
  );
}

function QuickPicker({ packs, settings, kind, available, onPlay, onClose }: PickerOptions & { onClose: () => void }) {
  const { t, lang } = useI18n();
  const [game, setGame] = useState<KidKind>(available.includes(kind) ? kind : available[0]);
  const usesPack = USES_PACK.includes(game);
  // Explore, Peekaboo and Memory show the pictures themselves; "Who eats what?" is a question game.
  const packChoices = useMemo(() => packs.filter((p) => game === 'game' || game === 'turns' || p.kind !== 'association'), [packs, game]);
  const [packId, setPackId] = useState(settings.packId);
  const pack = packChoices.find((p) => p.id === packId) ?? packChoices[0];
  // null: the group wasn't touched, so the pictures chosen in Settings stay as they are.
  const [group, setGroup] = useState<string | null>(null);
  const shownGroup = group ?? (pack ? activeGroup(pack, settings) : 'all');
  const thumbs = useMemo(
    () => Object.fromEntries(packs.filter((p) => p.items.length).map((p) => [p.id, choosePictures([p.items[0]], () => 0)[p.items[0].key]])),
    [packs],
  );

  const games: { id: KidKind; label: string; icon: ReactNode }[] = [
    { id: 'game', label: t('matchGame'), icon: <PlayIcon /> },
    { id: 'peekaboo', label: t('peekaboo'), icon: <PeekabooIcon /> },
    { id: 'explore', label: t('explore'), icon: <ExploreIcon /> },
    { id: 'scene', label: t('sceneGame'), icon: <SceneIcon /> },
    { id: 'point', label: t('pointGame'), icon: <PointIcon /> },
    { id: 'actions', label: t('actionsGame'), icon: <ActionsIcon /> },
    { id: 'talk', label: t('talkGame'), icon: <TalkIcon /> },
    { id: 'phrases', label: t('phrasesGame'), icon: <TalkIcon /> },
    { id: 'manners', label: t('mannersGame'), icon: <TalkIcon /> },
    { id: 'lesson', label: t('lessonGame'), icon: <BookIcon /> },
    { id: 'variety', label: t('varietyGame'), icon: <PlayIcon /> },
    { id: 'newone', label: t('newoneGame'), icon: <PlayIcon /> },
    { id: 'verbs', label: t('verbsGame'), icon: <ActionsIcon /> },
    { id: 'showme', label: t('showmeGame'), icon: <PointIcon /> },
    { id: 'places', label: t('placesGame'), icon: <HideIcon /> },
    { id: 'feelings', label: t('feelingsGame'), icon: <FeelIcon /> },
    { id: 'rhymes', label: t('rhymesGame'), icon: <SingIcon /> },
    { id: 'daybook', label: t('daybookGame'), icon: <BookIcon /> },
    { id: 'bring', label: t('bringGame'), icon: <HuntIcon /> },
    { id: 'cups', label: t('cupsGame'), icon: <HideIcon /> },
    { id: 'garden', label: t('gardenGame'), icon: <MusicIcon /> },
    { id: 'camera', label: t('cameraGame'), icon: <HuntIcon /> },
    { id: 'mystory', label: t('mystoryGame'), icon: <BookIcon /> },
    { id: 'instructions', label: t('instructionsGame'), icon: <ActionsIcon /> },
    { id: 'care', label: t('careGame'), icon: <CareIcon /> },
    { id: 'turns', label: t('turnsGame'), icon: <TurnsIcon /> },
    { id: 'book', label: t('bookGame'), icon: <BookIcon /> },
    { id: 'sounds', label: t('soundsGame'), icon: <SoundsIcon /> },
    { id: 'hunt', label: t('huntGame'), icon: <HuntIcon /> },
    { id: 'big', label: t('bigGame'), icon: <BigIcon /> },
    { id: 'missing', label: t('missingGame'), icon: <MissingIcon /> },
    { id: 'count', label: t('countGame'), icon: <CountIcon /> },
    { id: 'bubbles', label: t('bubblesGame'), icon: <BubblesIcon /> },
    { id: 'tidy', label: t('tidyGame'), icon: <TidyIcon /> },
    { id: 'sing', label: t('singGame'), icon: <SingIcon /> },
    { id: 'feel', label: t('feelGame'), icon: <FeelIcon /> },
    { id: 'puzzle', label: t('puzzleGame'), icon: <PuzzleIcon /> },
    { id: 'shapes', label: t('shapesGame'), icon: <ShapesIcon /> },
    { id: 'opposites', label: t('oppositesGame'), icon: <OppositesIcon /> },
    { id: 'bedtime', label: t('bedtimeGame'), icon: <MoonIcon /> },
    { id: 'story', label: t('storyGame'), icon: <BookIcon /> },
    { id: 'paint', label: t('paintGame'), icon: <PaintIcon /> },
    { id: 'music', label: t('musicGame'), icon: <MusicIcon /> },
    { id: 'hide', label: t('hideGame'), icon: <HideIcon /> },
    { id: 'memory', label: t('memoryGame'), icon: <MemoryIcon /> },
    { id: 'odd', label: t('oddOneOut'), icon: <OddIcon /> },
  ];

  const play = () => {
    onClose();
    onPlay(game, usesPack && pack ? pickPatch(settings, pack, group) : {});
  };

  return (
    <div className="quick-picker" role="dialog" aria-modal="true" aria-label={t('quickPick')} onPointerDown={(e) => e.stopPropagation()}>
      <div className="qp-top">
        <h2>{t('quickPick')}</h2>
        <button type="button" className="album-close" aria-label={t('close')} onClick={onClose}>
          <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
            <path d="M8 8l14 14M22 8L8 22" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div className="qp-games" role="radiogroup" aria-label={t('quickPickGame')}>
        {games
          .filter((g) => available.includes(g.id))
          .map((g) => (
            <button
              type="button"
              key={g.id}
              role="radio"
              aria-checked={game === g.id}
              className={game === g.id ? 'qp-game on' : 'qp-game'}
              onClick={() => setGame(g.id)}
            >
              <span className="qp-game-icon">{designNow() ? <img src={gamePicture(g.id)} alt="" loading="lazy" /> : g.icon}</span>
              <span>{g.label}</span>
            </button>
          ))}
      </div>

      {usesPack && (
        <>
          <div className="qp-packs" role="radiogroup" aria-label={t('settingsPack')}>
            {packChoices.map((p) => (
              <button
                type="button"
                key={p.id}
                role="radio"
                aria-checked={p.id === pack?.id}
                className={p.id === pack?.id ? 'qp-pack on' : 'qp-pack'}
                onClick={() => {
                  setPackId(p.id);
                  setGroup(null);
                }}
              >
                {thumbs[p.id] && <img src={thumbs[p.id]} alt="" />}
                <span>{p.name[lang]}</span>
              </button>
            ))}
          </div>
          {pack && pack.groups.length > 0 && (
            <div className="qp-groups" role="radiogroup" aria-label={t('quickPickGroup')}>
              <button
                type="button"
                role="radio"
                aria-checked={shownGroup === 'all'}
                className={shownGroup === 'all' ? 'chip on' : 'chip'}
                onClick={() => setGroup('all')}
              >
                {t('quickPickAll')}
              </button>
              {pack.groups.map((g) => (
                <button
                  type="button"
                  key={g.id}
                  role="radio"
                  aria-checked={shownGroup === g.id}
                  className={shownGroup === g.id ? 'chip on' : 'chip'}
                  disabled={!groupPlayable(pack, g.items, settings)}
                  onClick={() => setGroup(g.id)}
                >
                  {g.name[lang]}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      <button type="button" className="qp-play" onClick={play}>
        <PlayIcon />
        <span>{t('quickPickPlay')}</span>
      </button>
    </div>
  );
}
