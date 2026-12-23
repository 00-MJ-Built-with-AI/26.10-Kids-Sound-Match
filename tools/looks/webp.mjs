// Joins still WebP pictures into one moving one (a flip-book), without any other program.
const chunks = (b) => { const o = []; for (let i = 12; i + 8 <= b.length; ) { const n = b.readUInt32LE(i + 4); o.push({ id: b.toString('latin1', i, i + 4), data: b.subarray(i + 8, i + 8 + n) }); i += 8 + n + (n & 1); } return o; };
const chunk = (id, data) => { const h = Buffer.alloc(8); h.write(id, 0, 'latin1'); h.writeUInt32LE(data.length, 4); return Buffer.concat([h, data, Buffer.alloc(data.length & 1)]); };
const u24 = (b, v, at) => { b.writeUInt16LE(v & 0xffff, at); b[at + 2] = v >> 16; };
export function flipBook(stills, ms, w, h) {
  const frames = stills.map((s) => { const head = Buffer.alloc(16); u24(head, w - 1, 6); u24(head, h - 1, 9); u24(head, ms, 12); head[15] = 3; /* replace the last picture, don't blend */ return chunk('ANMF', Buffer.concat([head, ...chunks(s).filter((c) => /^(ALPH|VP8 |VP8L)$/.test(c.id)).map((c) => chunk(c.id, c.data))])); });
  const x = Buffer.alloc(10); x[0] = 0x12; u24(x, w - 1, 4); u24(x, h - 1, 7); const body = Buffer.concat([Buffer.from('WEBP'), chunk('VP8X', x), chunk('ANIM', Buffer.alloc(6)), ...frames]); const r = Buffer.alloc(8); r.write('RIFF'); r.writeUInt32LE(body.length, 4); return Buffer.concat([r, body]);
}

/** The same picture without its colour profile (plain sRGB is what a browser assumes anyway). */
export function plain(b) {
  if (b.toString('latin1', 12, 16) !== 'VP8X') return b;
  const keep = []; for (let i = 12; i < b.length; ) { const n = b.readUInt32LE(i + 4), end = i + 8 + n + (n & 1), id = b.toString('latin1', i, i + 4); if (id !== 'ICCP') keep.push(Buffer.from(b.subarray(i, end))); i = end; }
  keep[0][8] &= ~0x20; const body = Buffer.concat(keep), head = Buffer.from(b.subarray(0, 12)); head.writeUInt32LE(body.length + 4, 4); return Buffer.concat([head, body]);
}
