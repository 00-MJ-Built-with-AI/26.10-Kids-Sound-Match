// PROBE="$(cat tools/looks/contrast.js)" node tools/looks/shots.mjs <design> <folder> "p-*": lists text on screen whose contrast with
// the colour behind it is under WCAG AA (4.5, or 3 for large text).
(() => {
  const num = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c) ?? /color\(srgb ([^)]+)\)/.exec(c); if (!m) return [0, 0, 0, 0]; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); if (c.startsWith('color(')) for (let i = 0; i < 3; i++) v[i] *= 255; return [v[0], v[1], v[2], v[3] ?? 1]; };
  const lum = ([r, g, b]) => { const f = (x) => ((x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const behind = (e) => { const stack = []; for (let n = e; n; n = n.parentElement) { const s = getComputedStyle(n), c = num(s.backgroundColor); if (/gradient\(/.test(s.backgroundImage)) { const g = num(s.backgroundImage.slice(s.backgroundImage.indexOf('rgb'))); if (g[3] === 1) { stack.push(g); break; } } if (c[3] > 0) stack.push(c); if (c[3] === 1) break; } return stack.reverse().reduce((b, c) => over(c, b), [255, 255, 255, 1]); };
  const bad = new Map(), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const text = n.data.trim(), e = n.parentElement; if (!text || !/[\p{L}\p{N}]/u.test(text) || !e.getClientRects().length || e.closest(':disabled, [aria-hidden=true], .disabled, option, script, style')) continue;
    const s = getComputedStyle(e), bg = behind(e), fg = over(num(s.color), bg), [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x), k = (a + 0.05) / (b + 0.05), px = parseFloat(s.fontSize), big = px >= 24 || (px >= 18.6 && +s.fontWeight >= 700);
    if (s.visibility === 'hidden' || +s.opacity === 0) continue;
    if (k < (big ? 3 : 4.5)) { const key = `${e.className || e.tagName} ${s.color} on rgb(${bg.slice(0, 3).map(Math.round)}) ${k.toFixed(1)}`; if (!bad.has(key)) bad.set(key, text.slice(0, 24)); }
  }
  return JSON.stringify([...bad].map(([k, t]) => `${k}: ${t}`).slice(0, 12));
})()
