import { DESIGNS, READY_DESIGNS, type Design } from '../settings/settings';
import { local } from '../settings/storage';
import { previewDesign } from './kit';

/** The complete designs a parent may choose: the finished ones, and the one being tried with `?design=`. */
export const offeredDesigns = (): Design[] => DESIGNS.filter((d) => READY_DESIGNS.includes(d) || d === previewDesign());
/** A real picture of the design, for choosing it. */
export const designPicture = (d: Design) => `${import.meta.env.BASE_URL}assets/looks/${d}/ui/preview.webp`;

const SEEN_KEY = 'ksm.newLook.v1';
/** Designs the parent has not been told about yet. Home shows one card, once for each time something new arrives. */
export const newDesigns = (): Design[] => offeredDesigns().filter((d) => !(local.get(SEEN_KEY) ?? '').split(',').includes(d));
export const markDesignsSeen = (): void => local.set(SEEN_KEY, offeredDesigns().join(','));
