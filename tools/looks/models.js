// What each word is drawn from, for the two designs without photos: the new drawing when there is one, else the app's own.
import { piecesOf, placed } from './svg-pieces.js';
const NEW = new Set(await (await fetch('/tools/looks/drawings/list.json')).json());
export const isNew = (id) => NEW.has(id);
/** `from` as files.mjs lists it: packs/animals/cat.jpg, tiles/cups.svg, ../avatars/b1.svg, ../backgrounds/farm.svg. */
export function source(from) { const id = from.replace(/^packs\//, '').replace(/\.\w+$/, ''); return NEW.has(id) ? `/tools/looks/drawings/${id}.svg` : from.startsWith('../') ? '/public/' + from.slice(3) : '/public/assets/' + from; }
export const LETTERS = { alif: ['أ', 'animals/rabbit'], ba: ['ب', 'animals/duck'], ta: ['ت', 'food/apple'], tha: ['ث', 'animals/fox'], jim: ['ج', 'animals/camel'], ha: ['ح', 'animals/horse'], kha: ['خ', 'animals/sheep'], dal: ['د', 'animals/bear'], dhal: ['ذ', 'who-eats-what/corn'], ra: ['ر', 'extra/pomegranate'], zay: ['ز', 'animals/giraffe'], sin: ['س', 'animals/fish'], shin: ['ش', 'weather/sun'], sad: ['ص', 'animals/chick'], dad: ['ض', 'animals/frog'], taa: ['ط', 'first-words/ball'], zaa: ['ظ', 'extra/envelope'], ain: ['ع', 'animals/bird'], ghain: ['غ', 'weather/cloud'], fa: ['ف', 'animals/elephant'], qaf: ['ق', 'animals/cat'], kaf: ['ك', 'animals/dog'], lam: ['ل', 'extra/lemon'], mim: ['م', 'food/banana'], nun: ['ن', 'animals/bee'], haa: ['هـ', 'eid/gift'], waw: ['و', 'weather/flower'], ya: ['ي', 'extra/hand'] };
const INKS = ['#F0523D', '#4F6BEB', '#8A5BD0', '#3FA97C', '#E2588F', '#2F9C95', '#FF9A3D'];
/** The pieces of a word's drawing; a letter comes with its word standing beside it. font: the letter's lettering. */
export async function wordPieces(from, { smooth = true, font = '800 330px Bhaijaan' } = {}) {
  const key = /letters\/letter_(\w+)\./.exec(from)?.[1]; if (!key) return piecesOf(source(from), { smooth });
  const [glyph, word] = LETTERS[key], w = await piecesOf(source(`packs/${word}.svg`), { smooth }), hue = INKS[Object.keys(LETTERS).indexOf(key) % INKS.length], g = new OffscreenCanvas(8, 8).getContext('2d'); g.font = font; g.direction = 'rtl'; g.textAlign = 'left';
  const m = g.measureText(glyph), left = m.actualBoundingBoxLeft, W = left + m.actualBoundingBoxRight, H = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, k = Math.min(1.15, 330 / W, 330 / H), box = w.pieces.reduce((a, q) => (q.subs ? { x: Math.min(a.x, q.box.x), r: Math.max(a.r, q.box.x + q.box.w), b: Math.max(a.b, q.box.y + q.box.h), y: Math.min(a.y, q.box.y) } : a), { x: 1e9, r: -1e9, b: -1e9, y: 1e9 }), s = 215 / Math.max(box.r - box.x, box.b - box.y);
  const letter = { glyph, font: font.replace(/(\d+)px/, (_, n) => `${n * k}px`), at: [16 + left * k, 40 + m.actualBoundingBoxAscent * k], fill: [1, 3, 5].map((i) => parseInt(hue.slice(i, i + 2), 16)).concat(1), frame: null };
  return { ...w, frames: 1, sec: 0, tile: null, pieces: [letter, ...placed(w.pieces.filter((q) => !q.frame), s, 500 - box.r * s, 490 - box.b * s)] };
}
