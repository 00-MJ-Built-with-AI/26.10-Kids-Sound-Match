import type { CSSProperties } from 'react';
import type { LocalizedText } from '../../content/types';

const letters = (text: string) => Array.from(text.normalize('NFC').replace(/\p{M}/gu, '')).length;

/**
 * A picture's two names on one label or signpost. The label tells the style sheet how many letters it
 * holds (--n for the longer name, --t for both), so a long name is written smaller, never cut off.
 */
export function NameWords({ name, className }: { name: LocalizedText; className: string }) {
  const ar = letters(name.ar), en = letters(name.en);
  return (
    <span className={`${className}${ar + en > 13 ? ' two' : ''}`} style={{ '--n': Math.max(ar, en, 3), '--t': ar + en + 1 } as CSSProperties}>
      <span lang="ar" dir="rtl" className="ar">
        {name.ar}
      </span>
      <span lang="en" dir="ltr" className="en">
        {name.en}
      </span>
    </span>
  );
}
