import { useDesign } from '../../design/kit';
import { pic } from '../../design/pics';
import type { CSSProperties } from 'react';
import { characterUrl, type Profile } from '../../settings/profiles';

/** In a complete design an avatar's animal is that design's own picture of it. */
const ANIMAL_WORD: Record<string, string> = { '🦁': 'lion', '🐰': 'rabbit', '🐻': 'bear', '🐱': 'cat', '🐶': 'dog', '🐼': 'panda', '🦊': 'fox', '🐸': 'frog', '🐵': 'monkey', '🐧': 'penguin' };

/** A child's avatar: their animal on their colour. Never a name or photo. */
export function Avatar({ profile, size = 48 }: { profile: Profile; size?: number }) {
  const design = useDesign();
  return (
    <span
      className="avatar"
      aria-hidden="true"
      style={{ '--avatar': profile.color, width: size, height: size, fontSize: size * 0.56 } as CSSProperties}
    >
      {characterUrl(profile) ? <img className="avatar-character" src={characterUrl(profile)} alt="" /> : design && ANIMAL_WORD[profile.animal] ? <img className="avatar-animal" src={pic(`packs/animals/${ANIMAL_WORD[profile.animal]}.jpg`)} alt="" /> : profile.animal}
    </span>
  );
}

/** The children, one tap to choose who's playing. */
export function ProfileRow({
  profiles,
  activeId,
  onSelect,
  label,
}: {
  profiles: readonly Profile[];
  activeId: string;
  onSelect: (id: string) => void;
  label?: string;
}) {
  return (
    <div className="profile-row" role="radiogroup" aria-label={label}>
      {profiles.map((p, i) => (
        <button
          type="button"
          key={p.id}
          role="radio"
          aria-checked={p.id === activeId}
          aria-label={`${p.animal} ${i + 1}`}
          className={p.id === activeId ? 'profile on' : 'profile'}
          style={{ '--avatar': p.color } as CSSProperties}
          onClick={() => onSelect(p.id)}
        >
          <Avatar profile={p} />
        </button>
      ))}
    </div>
  );
}
