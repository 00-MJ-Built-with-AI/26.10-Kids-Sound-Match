import type { OddConfig } from '../engine/oddOneOut';

export type Lang = 'en' | 'ar';
export const LANGS: readonly Lang[] = ['en', 'ar'];

export interface LocalizedText {
  readonly en: string;
  readonly ar: string;
}

/** One entry in a pack's manifest.json (spec 3.2, plus the optional `images` list). */
export interface ManifestItem {
  item_key: string;
  name: LocalizedText;
  /** A single picture. */
  image?: string;
  /** Several pictures of the same animal; one is picked at random each time it appears. */
  images?: string[];
  /** Optional: things that make no sound (clothes, food, family) are played in "name only" mode. */
  sound?: string;
  name_audio: Record<Lang, string>;
  confusable_with?: string[];
  /**
   * Association packs ("Who eats what?"): the items of the prompt pack this answer belongs to
   * (carrot: rabbit, donkey, horse). The question is about one of them.
   */
  prompts?: string[];
  /** Arabic grammatical gender, when the name doesn't show it (أفعى). Otherwise a final ة means feminine. */
  ar_feminine?: boolean;
  /**
   * "Where's your nose?": the question in English and in Arabic for a girl and a boy (أين أنفُكِ؟ /
   * أين أنفُكَ؟), with the words for the stand-in voice. Body parts only.
   */
  point?: Partial<Record<PointVoice, { text: string; audio: string }>>;
  /**
   * For a photo item: its drawing (the 3D emoji it had before), shown wherever photos would mix
   * with drawings (the Mixed game next to Body parts) and in the drawn scenes and stickers.
   */
  drawing?: string;
}

/** Who a "Where's your…?" line is said to: English, or Arabic for a girl or a boy. */
export type PointVoice = 'en' | 'ar_f' | 'ar_m';
export const POINT_VOICES: readonly PointVoice[] = ['en', 'ar_f', 'ar_m'];

/** Arabic grammar for a child ("your" is كِ for a girl, كَ for a boy). Kept only on this phone. */
export type ArGender = 'f' | 'm';

/** A preset for the parent's animal picker. */
export interface ManifestGroup {
  id: string;
  name: LocalizedText;
  items: string[];
}

export interface ManifestFeedback {
  correct: Record<Lang, string[]>;
  incorrect_tone: string;
  session_end: Record<Lang, string>;
  /** Odd one out: "Which one is different?". */
  odd_question?: Record<Lang, string>;
  /** Peekaboo: "بَخ!" / "Peekaboo!", said as the blanket comes off. */
  peekaboo?: Record<Lang, string>;
  /** The play-time timer: "وقت الراحة" / "Time to rest", when a sitting ends. */
  rest?: Record<Lang, string>;
  /**
   * Other shared lines, by id (see FEEDBACK_LINE_IDS): "What's this?" for Talk time, "Goodnight" for
   * the picture book, "And then" for Our day, "Your turn!" for taking turns.
   */
  lines?: Record<string, Partial<Record<Lang, string>>>;
}

/** The shared lines a manifest's `feedback_audio.lines` may hold. */
export const FEEDBACK_LINE_IDS = [
  'talk',
  // Find the real one: "يلّا دوّري على… طابة".
  'find_real_f',
  'find_real_m',
  // Learn: "هاد… قطة" / "هاي… بطة" when meeting a new word, and "فرجيني…" for Show me.
  'this_is',
  'this_is_f',
  'show_me',
  // Bring me: "Can you bring me the… cup?" (to a girl / a boy in Arabic)
  'bring_f',
  'bring_m',
  // Where did it go?: "Where's teddy?"
  'where_teddy',
  'goodnight',
  'sleep_tight',
  'then',
  'your_turn',
  'my_turn',
  // Animal sounds: "What does it say?" (Arabic follows the animal: شو بيقول؟ / شو بتقول؟)
  'says',
  'says_f',
  // Big and little
  'where_little',
  'where_little_f',
  'where_big',
  'where_big_f',
  // Colour hunt: "Find something…" then the colour (to a girl / a boy in Arabic)
  'find_f',
  'find_m',
  // What's missing?
  'where_gone',
  'where_gone_f',
  'count',
  'tidy',
  // Pop the bubbles: the pop itself (a sound, not words)
  'pop',
  // How do you feel? (to a girl / a boy in Arabic)
  'feel_f',
  'feel_m',
  // Hide and seek: "Where's Bunny?", "Not there!", "There it is!"
  'where_bunny',
  'not_here',
  'found_it',
  // Finger painting and Make music, as they open
  'paint',
  'music',
] as const;
export type FeedbackLineId = (typeof FEEDBACK_LINE_IDS)[number];

/**
 * "match": hear a sound or name, tap its picture. "association": see and hear something from the
 * prompt pack (an animal), tap the picture that goes with it (its food).
 */
export type PackKind = 'match' | 'association';

export interface ManifestAssociation {
  /** The pack the questions are about, e.g. "animals". */
  prompt_pack: string;
  /** Said after the prompt item's name: "What does it eat?". */
  question_audio: Partial<Record<Lang, string>>;
  /** The same question for grammatically feminine prompt items, where the language needs it (ماذا تأكل؟). */
  question_audio_feminine?: Partial<Record<Lang, string>>;
  /** Played after a right answer, before the praise (a happy "yum"). */
  reward_audio?: string;
  /** What a right answer looks like: the answer is eaten (default), or the animal is shown at home. */
  celebration?: AssociationCelebration;
}

export type AssociationCelebration = 'eat' | 'home' | 'baby';

export interface PackManifest {
  pack_id: string;
  pack_version: number;
  schema_version: number;
  /** Position in the parent's pack list (lowest first). */
  order?: number;
  /** False keeps the pack out of the Mixed game (Counting: "three" beside a cat teaches nothing). */
  in_mix?: boolean;
  /**
   * In the Mixed game, its questions only show its own pictures: "Where is yellow?" must not show
   * a banana, and "Where is happy?" must not show a smiling Mama.
   */
  mix_alone?: boolean;
  /**
   * Only played in its own game ("Do it with me"): left out of the pack list, the Mixed game, Odd
   * one out and the end screen's picker.
   */
  own_game?: boolean;
  kind?: PackKind;
  association?: ManifestAssociation;
  name: LocalizedText;
  /** Present in the V1 manifest but unused: item paths already include the pack folder. */
  asset_root?: string;
  items: ManifestItem[];
  groups?: ManifestGroup[];
  feedback_audio?: ManifestFeedback;
}

/** A content file resolved to a URL. `real` is false for development placeholders. */
export interface ResolvedAsset {
  /** Path under /assets, e.g. "packs/animals/cat_sound.mp3". */
  readonly path: string;
  readonly url: string;
  readonly real: boolean;
  /** A photo (a parent's own, or a photo in a My packs item), as opposed to a drawing. */
  readonly photo?: boolean;
  /** A built-in photo redrawn for the looks that have their own pictures (Settings > Look). */
  readonly art?: { readonly sticker?: string; readonly puffy?: string; readonly paper?: string; readonly clay?: string; readonly cartoon?: string };
  /** The square photo behind a cut-out sticker: the jigsaw needs a square picture. */
  readonly square?: string;
}

export interface LoadedItem {
  readonly key: string;
  readonly name: LocalizedText;
  /** Real pictures if the item has any; otherwise its development placeholder. */
  readonly images: readonly ResolvedAsset[];
  /**
   * The development placeholder (emoji) picture, kept even when real photos exist, so a question
   * can show all-emoji instead of mixing photos and emoji. Null in release builds.
   */
  readonly placeholderImage: ResolvedAsset | null;
  /** Null for things without a sound; those only appear in "name only" mode. */
  readonly sound: ResolvedAsset | null;
  readonly nameAudio: Readonly<Record<Lang, ResolvedAsset>>;
  readonly confusableWith: readonly string[];
  /** The manifest path of its main picture ("packs/family/mama.webp"): the key for a parent's own photo. */
  readonly picturePath?: string;
  /** Association packs: the prompt items this answer belongs to (the animals that eat it). */
  readonly prompts?: readonly LoadedItem[];
  /** Arabic grammatical gender, for "ماذا يأكل؟" / "ماذا تأكل؟". */
  readonly arFeminine?: boolean;
  /** The pack's own drawings, kept when a parent's photo replaces them (see choosePictures). */
  readonly drawings?: readonly ResolvedAsset[];
  /** "Where's your nose?" lines that can be played (a recording, or a stand-in in development). */
  readonly point?: Readonly<Partial<Record<PointVoice, PointLine>>>;
}

export interface PointLine {
  readonly text: string;
  readonly audio: ResolvedAsset;
}

export interface LoadedFeedback {
  readonly correct: Readonly<Record<Lang, readonly ResolvedAsset[]>>;
  readonly incorrectTone: ResolvedAsset | null;
  readonly sessionEnd: Readonly<Record<Lang, ResolvedAsset | null>>;
  /** Odd one out: "Which one is different?". Missing in packs without it. */
  readonly oddQuestion?: Readonly<Record<Lang, ResolvedAsset | null>>;
  /** Peekaboo: "بَخ!" / "Peekaboo!". Missing in packs without it. */
  readonly peekaboo?: Readonly<Record<Lang, ResolvedAsset | null>>;
  /** The play-time timer: "Time to rest". Missing in packs without it. */
  readonly rest?: Readonly<Record<Lang, ResolvedAsset | null>>;
  /** Other shared lines, by id (see ManifestFeedback.lines). */
  readonly lines?: Readonly<Partial<Record<FeedbackLineId, Readonly<Record<Lang, ResolvedAsset | null>>>>>;
}

export interface LoadedAssociation {
  readonly promptPackId: string;
  readonly question: Readonly<Record<Lang, ResolvedAsset | null>>;
  readonly questionFeminine: Readonly<Record<Lang, ResolvedAsset | null>>;
  readonly reward: ResolvedAsset | null;
  /** Missing means 'eat'. */
  readonly celebration?: AssociationCelebration;
}

export interface LoadedPack {
  readonly id: string;
  readonly version: number;
  readonly name: LocalizedText;
  readonly kind: PackKind;
  /** Lowest first. */
  readonly order: number;
  /** Association packs only. */
  readonly association?: LoadedAssociation;
  /** The Mixed game: the packs its items come from. */
  readonly parts?: readonly LoadedPack[];
  /** See PackManifest.in_mix; missing means true. */
  readonly inMix?: boolean;
  /** See PackManifest.mix_alone. */
  readonly mixAlone?: boolean;
  /** See PackManifest.own_game. */
  readonly ownGame?: boolean;
  /** Odd one out: the pools of pictures for an easy and a harder game. */
  readonly odd?: { readonly easy: OddConfig; readonly hard: OddConfig };
  /** Only items whose every asset resolved. */
  readonly items: readonly LoadedItem[];
  readonly groups: readonly ManifestGroup[];
  readonly feedback: LoadedFeedback;
}

export interface ContentIssue {
  readonly packId: string;
  readonly itemKey?: string;
  readonly message: string;
  /** Errors fail loudly in development; in release the affected item is skipped. */
  readonly level: 'error' | 'warning';
}

export interface LoadedContent {
  readonly packs: readonly LoadedPack[];
  readonly issues: readonly ContentIssue[];
}
