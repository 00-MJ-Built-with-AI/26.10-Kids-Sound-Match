import type { LocalizedText } from '../../content/types';
import { NameWords } from '../../design/common/names';
import { useDesign } from '../../design/kit';

/**
 * A picture's names on its card: English in the top left corner, Arabic in the bottom right,
 * sized to the card (big on a big card, still readable with 10 pictures). Settings can turn them off.
 */
export function CardNames({ name }: { name: LocalizedText }) {
  // A complete design puts both names on one label under the picture.
  if (useDesign())
    return (
      <span className="name-tag">
        <NameWords name={name} className="name-words" />
      </span>
    );
  return (
    <>
      <span className="card-name en" lang="en" dir="ltr">
        {name.en}
      </span>
      <span className="card-name ar" lang="ar" dir="rtl">
        {name.ar}
      </span>
    </>
  );
}
