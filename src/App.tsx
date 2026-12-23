import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from './audio/audioEngine';
import { FEEDBACK_SPEECH, findLine, voicedClip } from './audio/clips';
import { forgetHeard, heardWords } from './audio/heard';
import { packIsLive } from './content/newWords';
import { phraseOrder } from './content/phrases';
import { pickRealThing, type RealThing } from './content/realThings';
import type { FindRealAsk } from './ui/kid/FindReal';
import { placeholderPictureUsable } from './content/emojiSupport';
import { loadContent } from './content/loader';
import { buildMixedPack, sourcePacks } from './content/mixed';
import type { ChoiceCount, MemoryPairs } from './engine';
import { buildOddPack } from './content/odd';
import { MIN_SCENE_THINGS, SCENES, sceneCandidates, sceneCapacity, type SceneDef } from './content/scenes';
import type { ArGender, LoadedContent, LoadedFeedback, LoadedPack } from './content/types';
import { MIN_ITEMS_PER_PACK } from './content/validate';
import { cloud } from './custom/cloud';
import { applyOverrides, overrideMap } from './custom/overrides';
import { applyLook } from './content/looks';
import { DesignProvider, previewDesign, useDesignKit } from './design/kit';
import { warmLook } from './ui/theme/looks';
import { customStore } from './custom/store';
import { customToLoaded } from './custom/toLoaded';
import type { AssetOverride, CustomItem, CustomPack } from './custom/types';
import { I18nProvider, useI18n } from './i18n/I18n';
import { enterFullscreen } from './lock/fullscreen';
import { loadPinRecord } from './lock/pin';
import { bookWords } from './report/book';
import { reportStore } from './report/db';
import { resultPack } from './report/types';
import { memoryReady, oddLevel, type MemoryNext, type OddLevel } from './report/levels';
import { readyForMore, type NextLevel } from './report/practice';
import { knownWords, wordEvidence, wordId } from './report/words';
import { pic } from './design/pics';
import {
  animalPicture,
  characterUrl,
  forProfile,
  loadProfiles,
  newProfile,
  profileKey,
  saveProfiles,
  type Profile,
  type ProfileState,
} from './settings/profiles';
import { countReplay, forgetReplays } from './settings/replays';
import { forgetStickers } from './settings/stickers';
import { voiceStore } from './settings/herVoice';
import { forgetMilestones, loadMilestones, markCertificatesSeen, toggleMilestone, unseenCertificate, updateCertificates, type Certificate } from './settings/milestones';
import { countWords } from './report/wordCount';
import { forgetFavourites, herMenu, loadFavourites, saveFavourites } from './settings/favourites';
import { ageInMonths, forgetBirthMonth, loadBirthMonth, saveBirthMonth } from './settings/birth';
import { forLater } from './ui/parent/games';
import { forgetPath, loadPath } from './learn/path';
import { bringList, cupToys, gardenThings } from './content/playThings';
import { brainWeights, buildBrain, learningWords } from './learn/brain';
import { customKind } from './custom/types';
import { endRest, REST_ALLOWED, restingUntil, startRest } from './settings/rest';
import { ownBooks } from './ui/kid/KidDayBook';
import { ParentGate } from './lock/ParentGate';
import { learnToday, type LessonPlan } from './learn/today';
import { wordRefs } from './learn/steps';
import { choosePictures } from './ui/kid/layout';
import { loadPlayed, markPlayed, planFor, playedToday } from './settings/plan';
import { forgetPlayLog, loadPlayLog, logPlay, topGames } from './settings/playLog';
import { today } from './settings/routine';
import { loadSleepPrefs, saveSleepPrefs, type SleepPrefs } from './settings/sleepLight';
import { currentSeason, loadSeasonPref, markCelebrated, saveSeasonPref, shouldCelebrate, type SeasonPref } from './settings/season';
import { forgetWordMarks, loadWordMarks } from './settings/words';
import {
  calmNow,
  effectiveMode,
  enabledItemKeys,
  forgetSettings,
  loadSettings,
  saveSettings,
  spokenLanguages,
  uiLanguage,
  type Look,
  type Settings,
} from './settings/settings';
import { local } from './settings/storage';
import { telemetry } from './telemetry/telemetry';
import { KidMode } from './ui/kid/KidMode';
import { pointItems } from './ui/kid/KidPoint';
import { restTime, SittingContext } from './ui/kid/sitting';
import { clearKidSnapshot, loadKidSnapshot, type KidConfig, type KidKind, type KidSnapshot } from './ui/kid/kidSnapshot';
import { FirstRun } from './ui/parent/FirstRun';
import { Flashcards } from './ui/parent/Flashcards';
import { Home, type HomeLink } from './ui/parent/Home';
import { AboutScreen, ContentProblems, PrivacyScreen } from './ui/parent/InfoScreens';
import { MyPacks } from './ui/parent/MyPacks';
import { Personalize, recordedToday, SESSION_DAILY } from './ui/parent/Personalize';
import { wordsToRecord } from './ui/parent/recordQueue';
import { takeSharedVoiceNote, VoiceNoteScreen } from './ui/parent/VoiceNoteScreen';
import { ReportScreen } from './ui/parent/ReportScreen';
import { RoutineScreen } from './ui/parent/RoutineScreen';
import { MilestonesScreen } from './ui/parent/MilestonesScreen';
import { SnapScreen } from './ui/parent/SnapScreen';
import { PottyScreen } from './ui/parent/PottyScreen';
import { forgetPotty } from './settings/potty';
import { SettingsScreen } from './ui/parent/SettingsScreen';
import { ArabicCheck } from './ui/parent/ArabicCheck';
import { VoiceTimeline } from './ui/parent/VoiceTimeline';
import { FamilyCircle } from './ui/parent/FamilyCircle';
import { cloudClient } from './custom/cloud';
import { parentFamily, PUBLISH_EVERY_MS } from './family/family';
import { buildSummary, collectInbox } from './family/publish';
import { fixPacks, loadFixes } from './i18n/arabicFixes';
import { checkinDue, markCheckinSeen } from './report/checkin';
import { StartFlow, type StartStep } from './ui/parent/StartFlow';
import { Overlay } from './ui/parent/components';
import { Studio } from './ui/parent/Studio';
import { WordsScreen } from './ui/parent/WordsScreen';

type Screen =
  | 'arabicCheck'
  | 'timeline'
  | 'familyCircle'
  | 'loading'
  | 'problems'
  | 'firstRun'
  | 'home'
  | 'settings'
  | 'report'
  | 'privacy'
  | 'about'
  | 'myPacks'
  | 'personalize'
  | 'voiceNote'
  | 'studio'
  | 'flashcards'
  | 'words'
  | 'routine'
  | 'milestones'
  | 'snap'
  | 'potty'
  | 'start'
  | 'kid';

const LOCK_NOTE_KEY = 'ksm.lockNoteShown.v1';
/** "Not now" on the Ready-for-more card: the level, and how many games had been played at it. */
const NUDGE_DISMISSED_KEY = 'ksm.nudgeDismissed.v1';
/** After "Not now", the suggestion comes back only after this many more games at that level. */
const NUDGE_AGAIN_AFTER_GAMES = 3;
/** "Not now" on the memory suggestion: the pairs, and how many games had been played with them. */
const MEMORY_NUDGE_DISMISSED_KEY = 'ksm.memoryNudgeDismissed.v1';
/** Find it in the picture: the scene played last, so the next game shows the other one. */
const LAST_SCENE_KEY = 'ksm.lastScene.v1';
/** "Not today" on the Record 5 words card: the day. */
const RECORD_CARD_KEY = 'ksm.recordCard.v1';
/** "Not yet" on the two-words milestone card. */
const TWO_WORDS_KEY = 'ksm.twoWordsAsked.v1';
/** After these she doesn't need to be sent looking for something. */
/** Do what I say: two-step instructions join in after this many one-step ones. */
const TWO_STEPS_AFTER = 15;
/** "Not now" on the birth month card. */
const BIRTH_ASKED_KEY = 'ksm.birthAsked.v1';
// Bring me is already the real thing; a book of her own photos and Song time end calmly.
/** Family voice messages already played on Home (ids). */
const MESSAGES_HEARD_KEY = 'ksm.messagesHeard.v1';
const heardMessages = (): string[] => {
  const r = local.getJson<unknown>(MESSAGES_HEARD_KEY);
  return Array.isArray(r) ? r.filter((x): x is string => typeof x === 'string') : [];
};
const NO_REAL_THING: readonly KidKind[] = ['book', 'bedtime', 'sleep', 'menu', 'story', 'bring', 'daybook', 'rhymes', 'camera', 'mystory'];
/** When this phone last refreshed what the family circle sees. */
const FAMILY_PUBLISHED_KEY = 'ksm.familyPublished.v1';
/** Where's your nose? needs at least this many body parts it can ask about. */
const MIN_POINT_ITEMS = 3;
const PARENTS_GROUP_URL = (import.meta.env.VITE_PARENTS_GROUP_URL ?? '').trim();
const NO_FEEDBACK: LoadedFeedback = { correct: { en: [], ar: [] }, incorrectTone: null, sessionEnd: { en: null, ar: null } };

/** Everything the parent made on this phone: their packs, and their voice and photos in ours. */
interface CustomData {
  packs: CustomPack[];
  items: CustomItem[];
  overrides: AssetOverride[];
}

const NO_CUSTOM: CustomData = { packs: [], items: [], overrides: [] };

async function readCustom(): Promise<CustomData> {
  const [packs, items, overrides] = await Promise.all([customStore.packs(), customStore.items(), customStore.overrides()]);
  return { packs, items, overrides };
}

/**
 * The packs the app shows, in order: the built-in packs (with the parent's voice and photos swapped
 * in), the Mixed game, then the parent's own packs. Custom packs borrow the built-in praise.
 */
function composePacks(builtin: readonly LoadedPack[], custom: CustomData, look: Look) {
  const voiced = applyLook(applyOverrides(builtin, overrideMap(custom.overrides)), look);
  const feedback = voiced[0]?.feedback ?? NO_FEEDBACK;
  const customViews = customToLoaded(custom.packs, custom.items, feedback);
  const own = customViews.map((v) => v.loaded);
  const mixed = buildMixedPack([...voiced, ...own], feedback);
  return { customViews, allPacks: [...voiced, ...(mixed ? [mixed] : []), ...own], oddPack: buildOddPack(voiced, feedback) };
}

/** What the parent screens can do with the children's profiles. */
export interface ProfileControls {
  state: ProfileState;
  /** Switch to another child: their settings, Report and practice. */
  select: (id: string) => void;
  /** A new child, selected straight away so the parent can set them up. */
  add: () => void;
  edit: (profile: Profile) => void;
  /** Also deletes that child's results on this phone. */
  remove: (id: string) => Promise<void>;
}

export function App() {
  const [profiles, setProfiles] = useState<ProfileState>(loadProfiles);
  // Read by `update`, which never changes, so it always saves to the child on screen.
  const activeRef = useRef(profiles.activeId);
  const [settings, setSettings] = useState<Settings>(() => loadSettings(profiles.activeId));
  const lang = uiLanguage(settings);
  // Evening calm: soft dark colours from the chosen hour until morning (checked every minute).
  useEffect(() => {
    const apply = () => document.documentElement.toggleAttribute('data-calm', calmNow(settings.eveningCalm));
    apply();
    const timer = window.setInterval(apply, 60_000);
    return () => {
      window.clearInterval(timer);
      document.documentElement.removeAttribute('data-calm');
    };
  }, [settings.eveningCalm]);

  // The look chosen for this child: the whole app reads it from <html data-look> (and data-design for a complete design).
  const [preview] = useState(previewDesign);
  const { kit, look } = useDesignKit(preview ?? settings.look);
  // Set while rendering, so the pictures inside are looked up in the right design from the first frame.
  if (look) {
    const root = document.documentElement;
    root.dataset.look = look;
    if (kit) root.dataset.design = kit.id;
    else delete root.dataset.design;
  }
  useEffect(() => {
    if (look) warmLook(look);
  }, [look]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next, activeRef.current);
      return next;
    });
    if (patch.telemetryEnabled === false) telemetry.discard();
  }, []);

  const change = useCallback((next: ProfileState) => {
    saveProfiles(next);
    setProfiles(next);
    if (next.activeId !== activeRef.current) {
      activeRef.current = next.activeId;
      setSettings(loadSettings(next.activeId));
    }
  }, []);

  const controls: ProfileControls = {
    state: profiles,
    select: (id) => change({ ...profiles, activeId: id }),
    add: () => {
      const child = newProfile(profiles.profiles);
      change({ profiles: [...profiles.profiles, child], activeId: child.id });
    },
    edit: (profile) => change({ ...profiles, profiles: profiles.profiles.map((p) => (p.id === profile.id ? profile : p)) }),
    remove: async (id) => {
      const rest = profiles.profiles.filter((p) => p.id !== id);
      if (!rest.length) return;
      const games = forProfile(await reportStore.sessions(), id);
      await reportStore.deleteSessions(games.map((g) => g.id));
      forgetSettings(id);
      forgetReplays(id);
      forgetStickers(id);
      forgetWordMarks(id);
      forgetFavourites(id);
      forgetMilestones(id);
      forgetPotty(id);
      forgetBirthMonth(id);
      forgetPath(id);
      local.remove(profileKey(BIRTH_ASKED_KEY, id));
      forgetPlayLog(id);
      void voiceStore.forgetChild(id);
      local.remove(profileKey(NUDGE_DISMISSED_KEY, id));
      local.remove(profileKey(LAST_SCENE_KEY, id));
      change({ profiles: rest, activeId: profiles.activeId === id ? rest[0].id : profiles.activeId });
    },
  };

  return (
    <I18nProvider lang={lang}>
      <DesignProvider value={kit}>{look && <Shell settings={settings} look={look} update={update} profiles={controls} />}</DesignProvider>
    </I18nProvider>
  );
}

function Shell({
  settings,
  look,
  update,
  profiles,
}: {
  settings: Settings;
  /** The look on screen: the child's choice, once it has loaded. */
  look: Look;
  update: (patch: Partial<Settings>) => void;
  profiles: ProfileControls;
}) {
  const profileId = profiles.state.activeId;
  const { t, lang } = useI18n();
  const [builtin, setBuiltin] = useState<LoadedContent | null>(null);
  const [custom, setCustom] = useState<CustomData>(NO_CUSTOM);
  const [screen, setScreen] = useState<Screen>('loading');
  // `run` changes with every game started, so Kid Mode starts afresh even for the same game.
  const [kid, setKid] = useState<{ config: KidConfig; snapshot: KidSnapshot | null; pack: LoadedPack; run: number } | null>(null);
  const runs = useRef(0);
  const [startStep, setStartStep] = useState<StartStep>('soundCheck');
  const [startKind, setStartKind] = useState<KidKind>('game');
  // Where's your nose?: asking a parent once whether the child is a girl or a boy (Arabic grammar).
  // Where's your nose? and Do it with me ask once whether the child is a girl or a boy (Arabic grammar).
  const [askGender, setAskGender] = useState<'point' | 'actions' | 'hunt' | 'instructions' | 'bring' | null>(null);
  // Games rest until morning after Bedtime in the evening: the game she tried to open, and the PIN.
  const [resting, setResting] = useState<{ until: number; gate: boolean } | null>(null);
  /** Today's lesson: the new words and how many to review. */
  const [lesson, setLesson] = useState<LessonPlan | null>(null);
  /** Her birth month: Home shows the games for her age first. */
  const [birth, setBirth] = useState('');
  const [birthAsked, setBirthAsked] = useState(false);
  const pendingGender = useRef<ArGender | null>(null);
  const [nudge, setNudge] = useState<NextLevel | null>(null);
  const [memoryNudge, setMemoryNudge] = useState<MemoryNext | null>(null);
  const [newCert, setNewCert] = useState<Certificate | null>(null);
  const soundChecked = useRef(false);
  /** A voice note shared into the app from WhatsApp. */
  const [sharedNote, setSharedNote] = useState<Blob | null>(null);
  /** How often she has played each word (word id), for the order to record them in. */
  const [wordPlays, setWordPlays] = useState<ReadonlyMap<string, number>>(new Map());
  const [recordCardOff, setRecordCardOff] = useState(() => local.get(RECORD_CARD_KEY) === new Date().toDateString());
  const [twoWordsCard, setTwoWordsCard] = useState(false);
  const personalizeFrom = useRef<'home' | 'myPacks'>('myPacks');

  // The parent's corrections from Check the Arabic, applied to word and rhyme names.
  const [arFixes, setArFixes] = useState(loadFixes);
  const { customViews, allPacks, oddPack } = useMemo(
    () => composePacks(fixPacks(builtin?.packs ?? [], arFixes), custom, look),
    [builtin, custom, look, arFixes],
  );
  // Home's cards that come and go (her week, a family message): re-read when one is closed.
  const [homeTick, setHomeTick] = useState(0);
  // Packs with enough finished items to play.
  // "Do it with me" has its own game: it isn't one of the packs to choose from.
  const playablePacks = useMemo(() => allPacks.filter((p) => p.items.length >= MIN_ITEMS_PER_PACK && !p.ownGame), [allPacks]);
  const content: LoadedContent = { packs: playablePacks, issues: builtin?.issues ?? [] };
  const pack = playablePacks.find((p) => p.id === settings.packId) ?? playablePacks[0];
  const profile = profiles.state.profiles.find((p) => p.id === profileId);
  const languages = spokenLanguages(settings.language);

  /** Find it in the picture: the things a scene may show, with this child's pictures and sound setting. */
  const sceneKeys = (scene: SceneDef, s: Settings = settings): string[] =>
    scene.packs.flatMap((id) => {
      const p = allPacks.find((x) => x.id === id);
      if (!p) return [];
      const enabled = new Set(enabledItemKeys(p, s));
      // "Sound only" can't ask for things that make no sound.
      return p.items.filter((i) => enabled.has(i.key) && (s.mode !== 'SOUND_ONLY' || i.sound)).map((i) => i.key);
    });
  const playableScenes = SCENES.filter((s) => {
    const keys = new Set(sceneKeys(s));
    return sceneCapacity(s, sceneCandidates(s, allPacks, (_, i) => keys.has(i.key))) >= MIN_SCENE_THINGS;
  });
  const bodyPack = allPacks.find((p) => p.id === 'body');
  const canPoint = pointItems(bodyPack, languages, profile?.arGender ?? 'f').length >= MIN_POINT_ITEMS;
  const actionsPack = allPacks.find((p) => p.id === 'actions');
  const carePack = allPacks.find((p) => p.id === 'care');
  const routinePack = allPacks.find((p) => p.id === 'routine');
  const animalsPack = allPacks.find((p) => p.id === 'animals');
  const colorsPack = allPacks.find((p) => p.id === 'colors');
  const songsPack = allPacks.find((p) => p.id === 'songs');
  const toysPack = allPacks.find((p) => p.id === 'toys');
  const feelingsPack = allPacks.find((p) => p.id === 'feelings');
  const oppositesPack = allPacks.find((p) => p.id === 'opposites');
  const shapesPack = allPacks.find((p) => p.id === 'shapes');
  const storiesPack = allPacks.find((p) => p.id === 'stories');
  const hidePack = allPacks.find((p) => p.id === 'hide');
  const phrasesPack = allPacks.find((p) => p.id === 'phrases');
  const mannersPack = allPacks.find((p) => p.id === 'manners');
  const learnPack = allPacks.find((p) => p.id === 'learn');
  const instructionsPack = allPacks.find((p) => p.id === 'instructions');
  const rhymesPack = allPacks.find((p) => p.id === 'rhymes');
  // Her books (My packs > New book) and the parent's own songs.
  const books = ownBooks(allPacks);
  const canRhymes = (rhymesPack?.groups.length ?? 0) > 0 || allPacks.some((p) => customKind(p.id) === 'song' && p.id.startsWith('custom:') && p.items.length > 0);
  const canGarden = gardenThings(allPacks).length >= 4;
  const canCups = cupToys(allPacks).length >= 1;
  // What's this? needs a camera and a phone that can run the model (any phone from the last few years).
  const canCamera = typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia);
  const canPaint = (colorsPack?.items.length ?? 0) >= 4;
  const canHide = (hidePack?.items.length ?? 0) >= 3;
  const canStory = (storiesPack?.groups.length ?? 0) > 0;
  /** Animal sounds and Count with me: the animals with a sound (the ones chosen in Settings, if enough). */
  const soundAnimals = (s: Settings): string[] => {
    if (!animalsPack) return [];
    const withSound = animalsPack.items.filter((i) => i.sound).map((i) => i.key);
    const chosen = new Set(enabledItemKeys(animalsPack, s));
    const mine = withSound.filter((k) => chosen.has(k));
    return mine.length >= 4 ? mine : withSound;
  };
  const canSounds = soundAnimals(settings).length >= 4;
  const canHunt = (colorsPack?.items.length ?? 0) >= 4;
  const canSing = (songsPack?.groups.length ?? 0) > 0;
  const canTidy = ['toys', 'food', 'clothes'].every((id) => (allPacks.find((p) => p.id === id)?.items.length ?? 0) >= 2);
  // Look after the baby needs every one of its needs (food, milk, bath, bed, hug).
  const canCare = pointItems(carePack, languages, profile?.arGender ?? 'f').length >= 5;
  const canActions = pointItems(actionsPack, languages, profile?.arGender ?? 'f').length >= MIN_POINT_ITEMS;
  const canInstructions = pointItems(instructionsPack, languages, profile?.arGender ?? 'f').length >= MIN_POINT_ITEMS;
  // Today's lesson on Home: the new words' pictures and names.
  const lessonRefs = useMemo(() => wordRefs(allPacks), [allPacks]);
  const lessonCard = lesson
    ? {
        words: lesson.fresh.flatMap((id) => {
          const ref = lessonRefs.get(id);
          return ref ? [{ picture: choosePictures([ref.item], () => 0)[ref.item.key], name: ref.item.name }] : [];
        }),
        review: lesson.review.length,
      }
    : null;
  /** The play-time timer: when this sitting began (the first game played from Home), null at Home. */
  const sittingStart = useRef<number | null>(null);
  /** Play time: the game on screen and when it began (logged when it ends). */
  const playing = useRef<{ kind: KidKind; profileId: string; start: number } | null>(null);
  const endPlay = () => {
    const p = playing.current;
    if (p) logPlay(p.profileId, p.kind, p.start);
    playing.current = null;
  };
  // Ramadan and Eid: lanterns over Home and the games in season (or whenever the parent chooses).
  const [seasonPref, setSeasonPref] = useState<SeasonPref>(loadSeasonPref);
  const season = currentSeason(seasonPref);
  useEffect(() => {
    const root = document.documentElement;
    const url = (name: string) => `url("${pic(`backgrounds/season-${name}.svg`)}")`;
    root.style.setProperty('--season-eid', url('eid'));
    if (season) {
      root.setAttribute('data-season', season);
      root.style.setProperty('--season', url(season));
    } else {
      root.removeAttribute('data-season');
      root.style.removeProperty('--season');
    }
  }, [season]);
  const [celebrate, setCelebrate] = useState(() => season === 'eid' && shouldCelebrate(today()));
  /** A game started with other settings than the parent's (the Ramadan and Eid words on Home). */
  const nextSettings = useRef<Settings | null>(null);
  /** Stories: the one to open straight away (the potty story). */
  const nextStory = useRef<string | null>(null);
  const [sleepPrefs, setSleepPrefs] = useState<SleepPrefs>(loadSleepPrefs);
  const [favourites, setFavourites] = useState<string[]>(() => loadFavourites(profileId));
  useEffect(() => {
    setBirth(loadBirthMonth(profileId));
    setBirthAsked(Boolean(local.get(profileKey(BIRTH_ASKED_KEY, profileId))));
  }, [profileId, screen === 'home']);
  const ageMonths = ageInMonths(birth);
  useEffect(() => setFavourites(loadFavourites(profileId)), [profileId]);

  const refreshCustom = useCallback(async () => {
    try {
      setCustom(await readCustom());
    } catch (e) {
      console.warn('[custom] could not read my packs', e);
    }
  }, []);

  const afterLoad = (packs: readonly LoadedPack[]) => {
    if (!loadPinRecord()) {
      setScreen('firstRun');
      return;
    }
    // A voice note shared from WhatsApp: the service worker kept it for us.
    if (new URLSearchParams(window.location.search).get('shared') === 'voice') {
      window.history.replaceState(null, '', window.location.pathname);
      void takeSharedVoiceNote().then((note) => {
        setSharedNote(note);
        setScreen('voiceNote');
      });
      return;
    }
    // A reload during a game returns to that game (the web's version of process death).
    const snap = loadKidSnapshot();
    const snapPack = snap && packs.find((p) => p.id === snap.config.packId);
    if (snap && snapPack) {
      setKid({ config: snap.config, snapshot: snap, pack: snapPack, run: ++runs.current });
      sittingStart.current = Date.now();
      playing.current = { kind: snap.config.kind, profileId: snap.config.profileId, start: Date.now() };
      setScreen('kid');
      return;
    }
    if (snap) clearKidSnapshot();
    setScreen('home');
    // Back from Google's sign-in page: reopen My packs.
    if (cloud.takeReturnToMyPacks()) setScreen('myPacks');
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let loaded: LoadedContent;
      try {
        loaded = await loadContent({
          baseUrl: import.meta.env.BASE_URL,
          allowPlaceholders: __ALLOW_PLACEHOLDERS__,
          placeholderPictureUsable,
        });
      } catch (e) {
        loaded = { packs: [], issues: [{ packId: '?', message: String(e), level: 'error' }] };
      }
      if (cancelled) return;
      // New words the parent hasn't checked yet stay out of the live app.
      loaded = { ...loaded, packs: loaded.packs.filter((p) => packIsLive(p.id)) };
      let own = NO_CUSTOM;
      try {
        own = await readCustom();
      } catch (e) {
        console.warn('[custom] could not read my packs', e);
      }
      if (cancelled) return;
      setBuiltin(loaded);
      setCustom(own);
      if (loaded.issues.length) console.warn('[content]', loaded.issues);
      // Spec 3.4: fail loudly in development; in release, skip broken items and carry on.
      if (import.meta.env.DEV && loaded.issues.some((i) => i.level === 'error')) setScreen('problems');
      else {
        const composed = composePacks(loaded.packs, own, look);
        // A reload during Odd one out finds its game too.
        afterLoad([...composed.allPacks.filter((p) => p.items.length >= MIN_ITEMS_PER_PACK), ...(composed.oddPack ? [composed.oddPack] : [])]);
      }
      // Only contacts the cloud if a parent signed in before, or is coming back from Google.
      void cloud.init(() => void refreshCustom());
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // The web has no background jobs: telemetry (if enabled) uploads when the app is opened or shown.
  useEffect(() => {
    const flush = () => {
      if (document.visibilityState === 'visible') void telemetry.flush(settings.telemetryEnabled);
    };
    flush();
    document.addEventListener('visibilitychange', flush);
    return () => document.removeEventListener('visibilitychange', flush);
  }, [settings.telemetryEnabled]);

  // "Ready for more?": look at the Report whenever Home is shown.
  useEffect(() => {
    if (screen !== 'home') return;
    let cancelled = false;
    Promise.all([reportStore.sessions(), reportStore.questions()])
      .then(([sessions, questions]) => {
        if (cancelled) return;
        const next = readyForMore(forProfile(sessions, profileId), questions, settings.choiceCount);
        const dismissed = local.getJson<{ level: number; games: number }>(profileKey(NUDGE_DISMISSED_KEY, profileId));
        const snoozed =
          next && dismissed?.level === next.from && next.gamesAtLevel < dismissed.games + NUDGE_AGAIN_AFTER_GAMES;
        setNudge(next && !snoozed ? next : null);
        const memory = memoryReady(forProfile(sessions, profileId), settings.memoryPairs);
        const memoryDismissed = local.getJson<{ level: number; games: number }>(profileKey(MEMORY_NUDGE_DISMISSED_KEY, profileId));
        const memorySnoozed =
          memory && memoryDismissed?.level === memory.from && memory.gamesAtLevel < memoryDismissed.games + NUDGE_AGAIN_AFTER_GAMES;
        setMemoryNudge(memory && !memorySnoozed ? memory : null);
        // A new certificate (10, 25, 50 words or her first sentence): celebrated once on Home.
        const total = countWords(allPacks, forProfile(sessions, profileId), questions, loadWordMarks(profileId));
        setNewCert(unseenCertificate(profileId, updateCertificates(profileId, total, loadMilestones(profileId))));
        // The order to record her words in: the ones she plays most first.
        const plays = new Map<string, number>();
        const byId = new Map(sessions.map((s) => [s.id, s]));
        for (const q of questions) {
          const s = byId.get(q.sessionId);
          if (!s) continue;
          const id = wordId(resultPack(q, s), q.itemKey);
          plays.set(id, (plays.get(id) ?? 0) + 1);
        }
        setWordPlays(plays);
        const saidPhrase = forProfile(sessions, profileId).some((s) => s.game === 'phrases' && s.questionCount > 0);
        setTwoWordsCard(saidPhrase && loadMilestones(profileId).talk_two === undefined && !local.get(profileKey(TWO_WORDS_KEY, profileId)));
        setLesson(learnToday(profileId, allPacks, forProfile(sessions, profileId), questions));
      })
      .catch(() => {
        setNudge(null);
        setMemoryNudge(null);
      });
    return () => {
      cancelled = true;
    };
  }, [screen, settings.choiceCount, settings.memoryPairs, profileId, allPacks]);

  /**
   * Home opens the parent's screens without the PIN (the parent asked for it): a child only reaches
   * Home by leaving a game, and leaving a game is what's locked.
   */
  const open = (link: HomeLink) => {
    if (link === 'parentsGroup') window.open(PARENTS_GROUP_URL, '_blank', 'noopener,noreferrer');
    else setScreen(link);
  };

  /** The other scene than last time, when both can be played. */
  const pickScene = (): SceneDef | undefined => {
    if (!playableScenes.length) return undefined;
    const last = local.get(profileKey(LAST_SCENE_KEY, profileId));
    const fresh = playableScenes.filter((s) => s.id !== last);
    const from = fresh.length ? fresh : playableScenes;
    const scene = from[Math.floor(Math.random() * from.length)];
    local.set(profileKey(LAST_SCENE_KEY, profileId), scene.id);
    return scene;
  };

  /** Words from the pack being played, shuffled: to top up her picture book while it's short. */
  const fillWords = (p: LoadedPack, s: Settings): string[] => {
    const sources = sourcePacks(p);
    const keys = [...enabledItemKeys(p, s)];
    for (let i = keys.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [keys[i], keys[j]] = [keys[j], keys[i]];
    }
    return keys.map((k) => wordId(sources.get(k) ?? p.id, k));
  };

  /** Starts a game. `s` is the settings to use: the quick picker passes the ones it just saved. */
  const startKid = async (kind: KidKind, given?: Settings, opts?: { fromMenu?: boolean }) => {
    const s = given ?? nextSettings.current ?? settings;
    nextSettings.current = null;
    const storyId = kind === 'story' ? nextStory.current : null;
    nextStory.current = null;
    const scene = kind === 'scene' ? pickScene() : undefined;
    const spoken = spokenLanguages(s.language);
    const arGender = pendingGender.current ?? profile?.arGender ?? 'f';
    pendingGender.current = null;
    // Odd one out plays with every pack of things, a scene with its own packs, Where's your nose?
    // with the body parts, Do it with me with the actions; the other games with the chosen pack.
    const gamePack =
      kind === 'rhymes'
        ? (rhymesPack ?? songsPack)
        : kind === 'daybook'
          ? books[0]
          : kind === 'bring' || kind === 'cups' || kind === 'garden' || kind === 'camera' || kind === 'mystory'
            ? (animalsPack ?? playablePacks[0])
            : ["lesson","variety","newone","verbs","showme","places","feelings"].includes(kind)
        ? learnPack
        : kind === 'instructions'
          ? instructionsPack
          : kind === 'phrases'
        ? phrasesPack
        : kind === 'manners'
          ? mannersPack
          : kind === 'odd'
        ? oddPack
        : kind === 'scene'
          ? scene?.packs.map((id) => allPacks.find((p) => p.id === id)).find((p) => p !== undefined)
          : kind === 'point'
            ? bodyPack
            : kind === 'actions'
              ? actionsPack
              : kind === 'care'
                ? carePack
                : kind === 'sounds' || kind === 'count'
                  ? animalsPack
                  : kind === 'hunt'
                    ? colorsPack
                    : kind === 'sing'
                      ? songsPack
                      : kind === 'feel'
                        ? feelingsPack
                        : kind === 'opposites'
                          ? oppositesPack
                          : kind === 'shapes'
                            ? shapesPack
                            : kind === 'story'
                              ? storiesPack
                              : kind === 'paint' || kind === 'music'
                                ? colorsPack
                                : kind === 'hide'
                                  ? hidePack
                                  : kind === 'sleep'
                                    ? (songsPack ?? playablePacks[0])
                      : kind === 'tidy'
                        ? toysPack
                        : (playablePacks.find((p) => p.id === s.packId) ?? playablePacks[0]);
    if (!gamePack) return;
    // Toddler mode is for the matching game: the others have a right answer even for the youngest.
    const toddlerMode = s.toddlerMode && kind === 'game' && gamePack.kind !== 'association';
    let weights: Record<string, number> = {};
    let level: OddLevel = 'easy';
    let bookIds: string[] = [];
    let phraseIds: string[] = gamePack.items.map((i) => i.key);
    let learn: LessonPlan | undefined;
    let twoSteps = false;
    let thingIds: string[] = kind === 'cups' ? cupToys(allPacks) : kind === 'garden' ? gardenThings(allPacks) : [];
    try {
      const sessions = forProfile(await reportStore.sessions(), profileId);
      // Adaptive practice: weights come from the Report on this device when the game starts.
      if (kind === 'game' && s.adaptive && !toddlerMode) {
        // The learning brain: words she's unsure of come up more, from every game she played.
        const ids = new Set(sessions.map((x) => x.id));
        const brain = buildBrain(sessions, (await reportStore.questions()).filter((q) => ids.has(q.sessionId)), loadWordMarks(profileId).says);
        weights = brainWeights(brain, gamePack.parts ? gamePack.parts : [gamePack]);
      }
      if (kind === 'odd') level = oddLevel(sessions, await reportStore.questions());
      if (kind === 'mystory') {
        const ids = new Set(sessions.map((x) => x.id));
        const questions = (await reportStore.questions()).filter((q) => ids.has(q.sessionId));
        thingIds = [...knownWords(wordEvidence(sessions, questions)).keys(), ...Object.keys(loadWordMarks(profileId).says)];
      }
      if (kind === 'bring') {
        const ids = new Set(sessions.map((x) => x.id));
        const questions = (await reportStore.questions()).filter((q) => ids.has(q.sessionId));
        const brain = buildBrain(sessions, questions, loadWordMarks(profileId).says);
        const learning = new Set([...loadPath(profileId).words.filter((w) => w.done < 3).map((w) => w.word), ...learningWords(brain)]);
        thingIds = bringList(allPacks, learning, new Set(knownWords(wordEvidence(sessions, questions)).keys()));
      }
      if (kind === 'lesson' || kind === 'variety' || kind === 'newone') learn = learnToday(profileId, allPacks, sessions, await reportStore.questions());
      if (kind === 'instructions') {
        // Two steps join in once she has done 15 one-step instructions.
        const ids = new Set(sessions.filter((x) => x.game === 'instructions').map((x) => x.id));
        const oneStep = new Set(gamePack.groups.find((g) => g.id === 'one')?.items ?? []);
        twoSteps = (await reportStore.questions()).filter((q) => ids.has(q.sessionId) && oneStep.has(q.itemKey)).length >= TWO_STEPS_AFTER;
      }
      if (kind === 'phrases') {
        // Phrases built from words she understands or says come first.
        const ids = new Set(sessions.map((x) => x.id));
        const questions = (await reportStore.questions()).filter((q) => ids.has(q.sessionId));
        const said = Object.keys(loadWordMarks(profileId).says);
        phraseIds = phraseOrder(phraseIds, new Set([...knownWords(wordEvidence(sessions, questions)).keys(), ...said]));
      }
      if (kind === 'book' || kind === 'bedtime') {
        // Her picture book: the words she knows or says, newest first, topped up from this pack.
        const ids = new Set(sessions.map((x) => x.id));
        const questions = (await reportStore.questions()).filter((q) => ids.has(q.sessionId));
        const wordPacks = allPacks.filter((p) => p.kind === 'match' && !p.parts && !p.ownGame);
        const usable = (id: string) => {
          const slash = id.indexOf('/');
          return wordPacks.some((p) => p.id === id.slice(0, slash) && p.items.some((i) => i.key === id.slice(slash + 1)));
        };
        const known = knownWords(wordEvidence(sessions, questions, (packId) => wordPacks.some((p) => p.id === packId)));
        bookIds = bookWords(known, loadWordMarks(profileId).says, fillWords(gamePack, s), usable);
      }
    } catch {
      if (kind === 'book' || kind === 'bedtime') bookIds = fillWords(gamePack, s);
      if (kind === 'bring') thingIds = bringList(allPacks, new Set(), new Set());
      // No history available: every animal equally often, and an easy Odd one out.
    }
    if (kind !== 'menu') markPlayed(profileId, kind);
    if (kind === 'bedtime') startRest(profileId);
    endPlay();
    forgetHeard();
    // The sleep light and her menu aren't play time.
    playing.current = kind === 'sleep' || kind === 'menu' ? null : { kind, profileId, start: Date.now() };
    // The first game from Home starts the sitting; play-agains and the end screen's picker continue it.
    if (sittingStart.current === null) sittingStart.current = Date.now();
    setKid({
      pack: gamePack,
      run: ++runs.current,
      config: {
        kind,
        profileId,
        packId: gamePack.id,
        itemKeys:
          kind === 'bring' || kind === 'cups' || kind === 'garden' || kind === 'mystory' || kind === 'camera'
            ? thingIds
            : kind === 'rhymes' || kind === 'daybook'
              ? gamePack.items.map((i) => i.key)
              : kind === 'phrases'
            ? phraseIds
            : kind === 'manners'
              ? gamePack.items.map((i) => i.key)
              : kind === 'odd'
            ? gamePack.items.map((i) => i.key)
            : kind === 'scene' && scene
              ? sceneKeys(scene, s)
              : kind === 'instructions'
                ? pointItems(gamePack, spoken, arGender)
                    .map((i) => i.key)
                    .filter((k) => twoSteps || (gamePack.groups.find((g) => g.id === 'one')?.items ?? []).includes(k))
                : kind === 'point' || kind === 'actions' || kind === 'care'
                ? pointItems(gamePack, spoken, arGender).map((i) => i.key)
                : kind === 'book' || kind === 'bedtime'
                  ? bookIds
                  : kind === 'sounds' || kind === 'count'
                    ? soundAnimals(s)
                    : kind === 'hunt' || kind === 'sing' || kind === 'story' || kind === 'paint' || kind === 'music' || kind === 'hide' || kind === 'tidy' || kind === 'feel' || kind === 'opposites' || kind === 'shapes'
                      ? gamePack.items.map((i) => i.key)
                      : enabledItemKeys(gamePack, s),
        // Odd one out shows 3 or 4: two or three alike and the different one.
        choiceCount: kind === 'odd' ? (Math.min(4, Math.max(3, s.choiceCount)) as ChoiceCount) : s.choiceCount,
        questionsPerSession: s.questionsPerSession,
        memoryPairs: s.memoryPairs,
        oddLevel: level,
        toddlerMode,
        // Packs without sounds (Food, Colours...) are played by name whatever the setting says. A scene
        // mixes packs, so it keeps the setting (things without a sound are asked for by name).
        // The baby's needs always come with their sound (a rumbling tummy, a yawn).
        mode:
          kind === 'scene'
            ? s.mode
            : kind === 'care'
              ? 'SOUND_AND_NAME'
              : ['sounds', 'hunt', 'big', 'missing', 'bubbles', 'opposites', 'shapes', 'puzzle', 'story', 'paint', 'music', 'hide', 'phrases', 'manners', 'instructions', 'lesson', 'variety', 'newone', 'verbs', 'showme', 'places', 'feelings', 'rhymes', 'daybook', 'bring', 'cups', 'garden', 'camera', 'mystory'].includes(kind)
                ? 'NAME_ONLY'
                : effectiveMode(gamePack, s.mode),
        ...(scene ? { sceneId: scene.id } : {}),
        ...(['point', 'actions', 'care', 'hunt', 'sing', 'feel', 'opposites', 'bedtime', 'instructions', 'bring'].includes(kind) ? { arGender } : {}),
        ...(learn ? { learn } : {}),
        ...(storyId ? { storyId } : {}),
        ...(opts?.fromMenu ? { fromMenu: true } : {}),
        ...(kind === 'sleep' || (kind === 'bedtime' && sleepPrefs.afterBedtime)
          ? { sleep: { sound: sleepPrefs.sound, minutes: sleepPrefs.minutes } }
          : {}),
        ...((kind === 'turns' || kind === 'book' || kind === 'bedtime' || kind === 'story') && profile ? { avatar: { animal: profile.animal, color: profile.color, picture: characterUrl(profile) ?? animalPicture(profile) } } : {}),
        language: s.language,
        repeatIntervalSec: s.repeatIntervalSec,
        hints: s.hints,
        replaysPerDay: s.replaysPerDay,
        cardNames: s.cardNames,
        weights,
      },
      snapshot: null,
    });
    setScreen('kid');
  };

  /**
   * The end screen's quick picker: save the pack and group it chose, then start that game straight
   * away. Counted against today's play-again limit, like the play-again button.
   */
  const restartKid = (kind: KidKind, patch: Partial<Settings>) => {
    countReplay(profileId);
    if (Object.keys(patch).length) update(patch);
    void startKid(kind, { ...settings, ...patch });
  };
  // What the picker offers: Where's your nose? and Do it with me only once the child's Arabic grammar is known.
  const genderKnown = !(languages.includes('ar') && !profile?.arGender);
  const pickerKinds: KidKind[] = [
    'game',
    'peekaboo',
    'explore',
    ...(playableScenes.length ? (['scene'] as const) : []),
    ...(canPoint && genderKnown ? (['point'] as const) : []),
    ...(canActions && genderKnown ? (['actions'] as const) : []),
    'talk',
    ...(phrasesPack ? (['phrases'] as const) : []),
    ...(mannersPack ? (['manners'] as const) : []),
    ...(learnPack ? (["lesson","variety","newone","verbs","showme","places","feelings"] as const) : []),
    ...(canRhymes ? (['rhymes'] as const) : []),
    ...(books.length ? (['daybook'] as const) : []),
    ...(genderKnown ? (['bring'] as const) : []),
    ...(canCups ? (['cups'] as const) : []),
    ...(canGarden ? (['garden'] as const) : []),
    ...(canCamera ? (['camera'] as const) : []),
    'mystory',
    ...(canInstructions && genderKnown ? (['instructions'] as const) : []),
    ...(canCare ? (['care'] as const) : []),
    'turns',
    'book',
    ...(canStory ? (['story'] as const) : []),
    ...(canPaint ? (['paint', 'music'] as const) : []),
    ...(canHide ? (['hide'] as const) : []),
    'feel',
    'puzzle',
    'shapes',
    ...(oppositesPack ? (['opposites'] as const) : []),
    'bedtime',
    ...(canSounds ? (['sounds', 'count'] as const) : []),
    ...(canHunt && genderKnown ? (['hunt'] as const) : []),
    'big',
    'missing',
    'bubbles',
    ...(canTidy ? (['tidy'] as const) : []),
    ...(canSing ? (['sing'] as const) : []),
    'memory',
    ...(oddPack ? (['odd'] as const) : []),
  ];
  // Today's play: three games for today, from those that can be played (point, actions and hunt even
  // before the grammar is known: starting one asks).
  const planKinds: KidKind[] = [
    ...pickerKinds,
    ...(canPoint && !genderKnown ? (['point'] as const) : []),
    ...(canActions && !genderKnown ? (['actions'] as const) : []),
    ...(canHunt && !genderKnown ? (['hunt'] as const) : []),
    ...(canInstructions && !genderKnown ? (['instructions'] as const) : []),
    ...(!genderKnown ? (['bring'] as const) : []),
  ];
  const played = loadPlayed(profileId);
  // Today's play and her menu suggest games that suit her age (her favourites always count).
  const forHerAge = (k: KidKind) => !forLater(k, ageMonths) || favourites.includes(k);
  const todayPlan = planFor(today(), planKinds.filter(forHerAge), played, favourites).map((kind) => ({ kind, done: playedToday(played, kind) }));

  // Her own menu: four big pictures she chooses from herself.
  const menuKinds = herMenu(favourites, pickerKinds.filter(forHerAge), topGames(loadPlayLog(profileId), 0, 12).map((g) => g.kind));

  /** Find the real one: once a sitting, a real thing from the words she just heard. */
  const realAsk = useRef<{ sitting: number; ask: FindRealAsk; done: boolean } | null>(null);
  const takeReal = (): FindRealAsk | null => {
    const sitting = sittingStart.current;
    if (sitting === null || !kid || NO_REAL_THING.includes(kid.config.kind)) return null;
    if (realAsk.current?.sitting === sitting) return realAsk.current.done ? null : realAsk.current.ask;
    const thing = pickRealThing(heardWords(), allPacks);
    if (!thing) return null;
    const line = findLine(allPacks, profile?.arGender === 'm' ? 'find_real_m' : 'find_real_f');
    const ask = { thing, line, languages: spokenLanguages(kid.config.language) };
    realAsk.current = { sitting, ask, done: false };
    return ask;
  };
  const onRealDone = (thing: RealThing, found: boolean) => {
    if (realAsk.current) realAsk.current.done = true;
    if (!found) return;
    const now = Date.now();
    void reportStore
      .saveSession(
        {
          packId: thing.pack.id,
          startedAt: now,
          endedAt: now,
          questionCount: 1,
          toddlerMode: false,
          choiceCount: 1,
          language: settings.language,
          mode: 'NAME_ONLY',
          completed: true,
          profileId,
          game: 'real',
        },
        [{ itemKey: thing.item.key, packId: thing.pack.id, firstTryCorrect: true, attempts: 1, choiceCount: 1 }],
      )
      .catch((e) => console.warn('[report] could not save the real thing', e));
  };

  /** Runs inside a tap: fullscreen must be requested from a user gesture. */
  const launch = (kind: KidKind) => {
    void enterFullscreen().then((ok) => {
      if (ok || local.get(LOCK_NOTE_KEY)) void startKid(kind);
      else {
        setStartKind(kind);
        setStartStep('lockNote');
        setScreen('start');
      }
    });
  };

  const begin = (kind: KidKind) => {
    audioEngine.unlock(); // browsers only allow sound after a tap
    const until = REST_ALLOWED.includes(kind) ? null : restingUntil(profileId);
    if (until !== null) {
      setResting({ until, gate: false });
      return;
    }
    if (soundChecked.current) launch(kind);
    else {
      setStartKind(kind);
      setStartStep('soundCheck');
      setScreen('start');
    }
  };

  /** Arabic needs to know: "أين أنفُكِ؟" and "سقّفي!" for a girl, "أين أنفُكَ؟" and "سقّف!" for a boy. */
  const beginWithGender = (kind: 'point' | 'actions' | 'hunt' | 'instructions' | 'bring') => {
    if (genderKnown) begin(kind);
    else setAskGender(kind);
  };

  /** A game from Home, a tip or the milestones (the ones with Arabic grammar ask first). */
  const playGame = (kind: KidKind) =>
    kind === 'hunt' || kind === 'point' || kind === 'actions' || kind === 'instructions' || kind === 'bring' ? beginWithGender(kind) : begin(kind);

  const onCustomChanged = async () => {
    await refreshCustom();
    cloud.scheduleSync();
  };

  const heard = homeTick >= 0 ? heardMessages() : [];
  const newestMessage = customViews
    .filter((v) => customKind(v.pack.id) === 'note')
    .flatMap((v) => v.loaded.items)
    .filter((i) => !heard.includes(i.key))
    .sort((a, b) => (a.key < b.key ? 1 : -1))[0];
  /** Refreshes what the family circle sees (the active child). */
  const publishFamily = async () => {
    if (!cloud.userId || !profile || !builtin) return;
    const sessions = forProfile(await reportStore.sessions(), profileId);
    const ids = new Set(sessions.map((x) => x.id));
    const summary = await buildSummary({
      child: profile,
      log: loadPlayLog(profileId),
      sessions,
      questions: (await reportStore.questions()).filter((q) => ids.has(q.sessionId)),
      says: loadWordMarks(profileId).says,
      builtin: builtin.packs,
      views: customViews,
      lang,
    });
    await parentFamily(await cloudClient(), cloud.userId).publish(summary);
    local.set(FAMILY_PUBLISHED_KEY, String(Date.now()));
  };
  /** Picks up the family's recordings: words in their voice, and messages for her. */
  const collectFamily = async () => {
    if (!cloud.userId || !builtin) return 0;
    const n = await collectInbox(parentFamily(await cloudClient(), cloud.userId), builtin.packs, customViews);
    if (n) await onCustomChanged();
    return n;
  };
  const familyChecked = useRef(false);
  const familyJobs = useRef({ publishFamily, collectFamily });
  familyJobs.current = { publishFamily, collectFamily };
  // Once the cloud backup is signed in and synced: pick up the family's recordings, and refresh what
  // they see every few hours. Quietly does nothing until the family circle is set up.
  useEffect(() => {
    const check = () => {
      if (familyChecked.current || cloud.state.status !== 'synced' || !cloud.userId || !builtin) return;
      familyChecked.current = true;
      void (async () => {
        try {
          await familyJobs.current.collectFamily();
          const last = Number(local.get(FAMILY_PUBLISHED_KEY));
          if (!Number.isFinite(last) || Date.now() - last > PUBLISH_EVERY_MS) await familyJobs.current.publishFamily();
        } catch (e) {
          console.info('[family] not set up yet, or offline', e);
        }
      })();
    };
    check();
    return cloud.subscribe(check);
  }, [builtin]);
  const home = () => setScreen('home');
  const playableCount = pack ? enabledItemKeys(pack, settings).length : 0;
  let body;
  switch (screen) {
    case 'loading':
      body = <div className="parent center-screen">{t('loading')}</div>;
      break;
    case 'problems':
      body = (
        <ContentProblems
          issues={content.issues}
          canContinue={playablePacks.length > 0}
          onContinue={() => afterLoad(playablePacks)}
        />
      );
      break;
    case 'firstRun':
      body = <FirstRun update={update} onDone={home} />;
      break;
    case 'timeline':
      body = profile ? <VoiceTimeline child={profile} packs={allPacks} views={customViews} onBack={home} /> : null;
      break;
    case 'familyCircle':
      body = <FamilyCircle onPublish={publishFamily} onCollect={collectFamily} onMyPacks={() => setScreen('myPacks')} onBack={home} />;
      break;
    case 'arabicCheck':
      body = <ArabicCheck packs={builtin?.packs ?? []} onChanged={() => setArFixes(loadFixes())} onBack={() => setScreen('settings')} />;
      break;
    case 'settings':
      body = pack ? (
        <SettingsScreen
          content={content}
          pack={pack}
          settings={settings}
          update={update}
          profiles={profiles}
          onBack={home}
          onArabicCheck={() => setScreen('arabicCheck')}
          seasonPref={seasonPref}
          onSeasonPref={(pref) => {
            saveSeasonPref(pref);
            setSeasonPref(pref);
          }}
        />
      ) : null;
      break;
    case 'report':
      body = (
        <ReportScreen
          packs={allPacks}
          profiles={profiles.state}
          onBack={home}
          onWords={() => setScreen('words')}
          onLanguage={(childId, language) => {
            if (childId === profileId) update({ language });
            else saveSettings({ ...loadSettings(childId), language }, childId);
          }}
        />
      );
      break;
    case 'privacy':
      body = <PrivacyScreen onBack={home} />;
      break;
    case 'about':
      body = <AboutScreen onBack={home} />;
      break;
    case 'myPacks':
      body = (
        <MyPacks
          views={customViews}
          onBack={home}
          onPersonalize={() => {
            personalizeFrom.current = 'myPacks';
            setScreen('personalize');
          }}
          onChanged={onCustomChanged}
        />
      );
      break;
    case 'personalize':
      body = (
        <Personalize
          packs={builtin?.packs ?? []}
          overrides={custom.overrides}
          onChanged={onCustomChanged}
          onBack={() => setScreen(personalizeFrom.current)}
          startSession={personalizeFrom.current === 'home'}
          playCounts={wordPlays}
          onVoiceNote={() => setScreen('voiceNote')}
        />
      );
      break;
    case 'voiceNote':
      body = (
        <VoiceNoteScreen
          packs={builtin?.packs ?? []}
          views={customViews}
          overrides={custom.overrides}
          shared={sharedNote}
          onChanged={onCustomChanged}
          onBack={() => {
            const fromShare = sharedNote !== null;
            setSharedNote(null);
            setScreen(fromShare ? 'home' : 'personalize');
          }}
        />
      );
      break;
    case 'studio':
      body = <Studio packs={builtin?.packs ?? []} onBack={home} />;
      break;
    case 'flashcards':
      body = <Flashcards packs={playablePacks.filter((p) => !p.parts)} initialPackId={pack?.id} onBack={home} />;
      break;
    case 'routine':
      body = routinePack && profile && (
        <RoutineScreen pack={routinePack} packs={allPacks} profileId={profile.id} language={settings.language} onBack={home} />
      );
      break;
    case 'potty':
      body = (
        <PottyScreen
          profiles={profiles.state}
          onStory={() => {
            nextStory.current = 'potty';
            begin('story');
          }}
          onBack={home}
        />
      );
      break;
    case 'snap':
      body = (
        <SnapScreen
          views={customViews.filter((v) => customKind(v.pack.id) === 'words')}
          familyPack={allPacks.find((p) => p.id === 'family')}
          overrides={custom.overrides}
          onChanged={onCustomChanged}
          onPlay={(kind, packId) => {
            nextSettings.current = { ...settings, packId };
            begin(kind);
          }}
          onBack={home}
        />
      );
      break;
    case 'milestones':
      body = (
        <MilestonesScreen
          profiles={profiles.state}
          onBack={home}
          onGame={(id) => (id === 'routine' ? setScreen('routine') : id === 'potty' ? setScreen('potty') : playGame(id as KidKind))}
        />
      );
      break;
    case 'words':
      body = <WordsScreen packs={allPacks} profiles={profiles.state} onBack={home} />;
      break;
    case 'start':
      body = pack && (
        <StartFlow
          pack={pack}
          itemKeys={enabledItemKeys(pack, settings)}
          languages={spokenLanguages(settings.language)}
          step={startStep}
          onStep={setStartStep}
          onGo={() => {
            soundChecked.current = true;
            launch(startKind);
          }}
          onLockNoteDone={() => {
            local.set(LOCK_NOTE_KEY, '1');
            void startKid(startKind);
          }}
          onCancel={home}
        />
      );
      break;
    case 'kid': {
      const restLines = allPacks.find((p) => p.feedback.rest)?.feedback.rest;
      const restClips = kid
        ? spokenLanguages(kid.config.language).flatMap((lang) => {
            const asset = restLines?.[lang];
            return asset ? [voicedClip(asset, FEEDBACK_SPEECH[asset.path], lang, 'feedback', `rest:${lang}`)] : [];
          })
        : [];
      body = kid && (
        <SittingContext.Provider value={{ restAt: kid?.config.kind === 'sleep' ? null : restTime(sittingStart.current, settings.playMinutes), restClips, startedAt: sittingStart.current }}>
        <KidMode
          key={kid.run}
          pack={kid.pack}
          packs={allPacks}
          raw={builtin?.packs ?? []}
          config={kid.config}
          snapshot={kid.snapshot}
          telemetryEnabled={settings.telemetryEnabled}
          picker={
            restingUntil(profileId) !== null && REST_ALLOWED.includes(kid.config.kind)
              ? undefined
              : {
            packs: playablePacks,
            settings,
            kind: kid.config.kind,
            available: pickerKinds,
            onPlay: restartKid,
            onLook: (look) => update({ look }),
            realThing: takeReal,
            onRealDone,
            ...(kid.config.fromMenu || kid.config.kind === 'menu'
              ? {
                  menu: menuKinds,
                  onMenu: (next: KidKind) => {
                    // The first choice is the one you opened the menu for; after that it's a play-again.
                    if (kid.config.kind !== 'menu') countReplay(profileId);
                    void startKid(next, undefined, { fromMenu: true });
                  },
                }
              : {}),
          }
          }
          onExit={() => {
            endPlay();
            setKid(null);
            sittingStart.current = null;
            setScreen('home');
          }}
        />
        </SittingContext.Provider>
      );
      break;
    }
    default:
      body = (
        <Home
          pack={pack}
          settings={settings}
          canStart={playableCount >= MIN_ITEMS_PER_PACK}
          // Explore is for hearing things; "Who eats what?" is only a question game.
          canExplore={playableCount > 0 && pack?.kind !== 'association'}
          showParentsGroup={PARENTS_GROUP_URL !== ''}
          profiles={profiles.state}
          onProfile={profiles.select}
          onLook={(look) => update({ look })}
          nudge={nudge}
          onStart={() => begin('game')}
          onExplore={() => begin('explore')}
          onMemory={() => begin('memory')}
          onOdd={() => begin('odd')}
          canOdd={oddPack !== null}
          onPeekaboo={() => begin('peekaboo')}
          onScene={() => begin('scene')}
          canScene={playableScenes.length > 0}
          onPoint={() => beginWithGender('point')}
          canPoint={canPoint}
          onActions={() => beginWithGender('actions')}
          canActions={canActions}
          canCare={canCare}
          canRoutine={(routinePack?.items.length ?? 0) > 0}
          onTalk={() => begin('talk')}
          onBook={() => begin('book')}
          onCare={() => begin('care')}
          onTurns={() => begin('turns')}
          onRoutine={() => setScreen('routine')}
          canSounds={canSounds}
          canHunt={canHunt}
          canSing={canSing}
          canTidy={canTidy}
          canStory={canStory}
          canPaint={canPaint}
          canHide={canHide}
          onGame={playGame}
          plan={todayPlan}
          topPlayed={topGames(loadPlayLog(profileId), Date.now() - 30 * 86_400_000, 6).map((g) => g.kind)}
          allPacks={allPacks}
          checkin={homeTick >= 0 && checkinDue(profileId, loadPlayLog(profileId))}
          onCheckinDone={() => {
            markCheckinSeen(profileId);
            setHomeTick((n) => n + 1);
          }}
          message={newestMessage ? { id: newestMessage.key, from: newestMessage.name[lang] } : null}
          onMessagePlay={() => {
            if (!newestMessage) return;
            audioEngine.unlock();
            audioEngine.stopAll();
            void audioEngine.play({ kind: 'file', url: newestMessage.nameAudio[languages[0] ?? 'ar'].url, category: 'name', label: 'family-message' }, () => false);
          }}
          onMessageDone={() => {
            if (newestMessage) local.setJson(MESSAGES_HEARD_KEY, [...heardMessages(), newestMessage.key].slice(-200));
            setHomeTick((n) => n + 1);
          }}
          sleepPrefs={sleepPrefs}
          onPotty={() => setScreen('potty')}
          canPhrases={Boolean(phrasesPack)}
          canManners={Boolean(mannersPack)}
          canLearn={Boolean(learnPack)}
          canInstructions={canInstructions}
          canRhymes={canRhymes}
          hasBooks={books.length > 0}
          canCups={canCups}
          canGarden={canGarden}
          lesson={lessonCard}
          ageMonths={ageMonths}
          askBirth={!birth && !birthAsked}
          onBirth={(month) => {
            if (month) {
              saveBirthMonth(profileId, month);
              setBirth(month);
            } else {
              local.set(profileKey(BIRTH_ASKED_KEY, profileId), '1');
              setBirthAsked(true);
            }
          }}
          canMenu={menuKinds.length >= 2}
          recordLeft={!recordCardOff && recordedToday() < SESSION_DAILY ? wordsToRecord(builtin?.packs ?? [], (path) => custom.overrides.some((o) => o.path === path)).length : 0}
          onRecordToday={() => {
            personalizeFrom.current = 'home';
            setScreen('personalize');
          }}
          onRecordLater={() => {
            local.set(RECORD_CARD_KEY, new Date().toDateString());
            setRecordCardOff(true);
          }}
          twoWordsCard={twoWordsCard}
          onTwoWords={(tick) => {
            if (tick) toggleMilestone(profileId, 'talk_two');
            else local.set(profileKey(TWO_WORDS_KEY, profileId), '1');
            setTwoWordsCard(false);
          }}
          onSleep={(prefs) => {
            saveSleepPrefs(prefs);
            setSleepPrefs(prefs);
            begin('sleep');
          }}
          season={season}
          onSeasonPlay={
            playablePacks.some((p) => p.id === 'eid')
              ? (kind) => {
                  nextSettings.current = { ...settings, packId: 'eid' };
                  begin(kind);
                }
              : undefined
          }
          celebrate={celebrate && season === 'eid'}
          onCelebrated={() => {
            markCelebrated(today());
            setCelebrate(false);
          }}
          newCert={newCert}
          onCertSeen={(open) => {
            if (newCert) markCertificatesSeen(profileId, [newCert.id]);
            setNewCert(null);
            if (open) setScreen(newCert?.milestone ? 'milestones' : 'words');
          }}
          favourites={favourites}
          onFavourites={(ids) => {
            saveFavourites(profileId, ids);
            setFavourites(ids);
          }}
          memoryNudge={memoryNudge}
          onMemoryNudgeAccept={(to) => {
            update({ memoryPairs: to as MemoryPairs });
            setMemoryNudge(null);
          }}
          onMemoryNudgeDismiss={(next) => {
            local.setJson(profileKey(MEMORY_NUDGE_DISMISSED_KEY, profileId), { level: next.from, games: next.gamesAtLevel });
            setMemoryNudge(null);
          }}
          onOpen={open}
          onNudgeAccept={(to) => {
            update({ choiceCount: to });
            setNudge(null);
          }}
          onNudgeDismiss={(next) => {
            local.setJson(profileKey(NUDGE_DISMISSED_KEY, profileId), { level: next.from, games: next.gamesAtLevel });
            setNudge(null);
          }}
        />
      );
  }

  return (
    <>
      {/* A soft fade between screens (parent screens also rise a little; Kid Mode only fades, so its
          fixed layout is never moved). */}
      <div key={screen} className={screen === 'kid' ? 'screen-in' : 'screen-in parent-screen'}>
        {body}
      </div>
      {resting && (
        <Overlay label={t('gamesRestTitle')} onDismiss={() => setResting(null)}>
          <div className="rest-card">
            <span className="rest-moon" aria-hidden="true">🌙</span>
            <h2>{t('gamesRestTitle')}</h2>
            <p>{t('gamesRestBody', { time: new Date(resting.until).toLocaleTimeString(lang === 'ar' ? 'ar-JO-u-nu-latn' : 'en-GB', { hour: 'numeric', minute: '2-digit' }) })}</p>
          </div>
          <div className="pin-footer">
            <button type="button" className="btn ghost" onClick={() => setResting({ ...resting, gate: true })}>
              🔓 {t('gamesRestOpen')}
            </button>
            <button type="button" className="btn primary" onClick={() => setResting(null)}>
              {t('gamesRestOk')}
            </button>
          </div>
        </Overlay>
      )}
      {resting?.gate && (
        <ParentGate
          title={t('gamesRestOpen')}
          onSuccess={() => {
            endRest(profileId);
            setResting(null);
          }}
          onCancel={() => setResting({ ...resting, gate: false })}
        />
      )}
      {askGender && profile && (
        <Overlay label={t('genderTitle')} onDismiss={() => setAskGender(null)}>
          <h2>{t('genderTitle')}</h2>
          <p>{t('genderBody')}</p>
          <div className="gender-pick">
            {(['f', 'm'] as const).map((g) => (
              <button
                type="button"
                key={g}
                className="btn wide big"
                onClick={() => {
                  profiles.edit({ ...profile, arGender: g });
                  pendingGender.current = g;
                  setAskGender(null);
                  begin(askGender);
                }}
              >
                {g === 'f' ? `👧 ${t('girl')}` : `👦 ${t('boy')}`}
              </button>
            ))}
          </div>
          <p className="hint">{t('genderPrivacy')}</p>
        </Overlay>
      )}
    </>
  );
}
