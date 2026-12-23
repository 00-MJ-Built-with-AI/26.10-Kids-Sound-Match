// Scenery and small things for the sets of Clay Studio and Cartoon World. Things that hang have their string drawn to the top edge.
import { b, C, cheeks, e, eyes, g, grin, l, p, row } from './kit.mjs';
const string = (x, y) => l(`M${x} 0V${y}`, C.cream, 6);
const star = (x, y, r, c) => p('M' + Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.52 : r; return `${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; }).join('L') + 'Z', c);
const cloud = (y, c = C.white) => [e(150, y + 34, 96, 58, c), e(256, y, 112, 86, c), e(362, y + 30, 104, 62, c), b(70, y + 34, 380, 62, 31, c)];
const flower = (c, mid, x = 256) => [l(`M${x} 250V474`, C.green, 20), e(x - 46, 400, 48, 21, C.leaf, 24), e(x + 48, 370, 48, 21, C.leaf, -24), row(6, (i) => { const a = (i / 6) * Math.PI * 2; return e(x + Math.cos(a) * 66, 178 + Math.sin(a) * 66, 46, 46, c); }), e(x, 178, 44, 44, mid)];
export default {
  'set/cloud1': [string(180, 210), string(340, 210), cloud(260)],
  'set/cloud2': [string(256, 230), e(176, 296, 90, 54, C.white), e(300, 270, 116, 82, C.white), b(92, 290, 330, 62, 31, C.white)],
  'set/sun': [string(256, 90), row(12, (i) => g(`rotate(${i * 30} 256 290)`, b(236, 84, 40, 78, 20, C.amber))), e(256, 290, 134, 134, C.yellow), eyes(256, 276, 46, 13), cheeks(256, 316, 78, 19, C.coral), grin(256, 310, 20, C.ink, 8)],
  'set/moon': [string(300, 80), p('M330 66Q150 74 126 262Q124 452 330 476Q216 402 220 268Q222 142 330 66Z', C.yellow), l('M154 250q18 16 36 0', C.ink, 9), e(160, 300, 20, 14, C.coral), l('M182 322q16 12 28 0', C.ink, 8)],
  'set/star': [string(256, 130), star(256, 300, 176, C.yellow)],
  'set/star2': [string(256, 160), star(256, 300, 140, C.amber)],
  'set/planet': [string(256, 130), e(256, 290, 142, 142, C.coral), e(200, 236, 34, 26, C.red), e(312, 330, 42, 30, C.red), p('M30 344Q20 304 130 288Q60 330 256 330Q460 320 392 250Q492 236 484 272Q470 360 256 376Q60 382 30 344Z', C.lemon)],
  'set/planet2': [string(256, 160), e(256, 300, 132, 132, C.mint), e(300, 244, 38, 28, C.teal), e(208, 330, 46, 32, C.teal), e(300, 366, 22, 17, C.teal)],
  'set/rocket': [p('M196 392L110 474L132 330Z', C.red), p('M316 392L402 474L380 330Z', C.red), p('M212 408Q256 520 300 408Z', C.orange), p('M256 24Q392 140 366 410H146Q120 140 256 24Z', C.white), p('M256 24Q324 80 348 172Q256 200 164 172Q188 80 256 24Z', C.red), e(256, 264, 54, 54, C.blue), e(256, 264, 36, 36, C.ice)],
  'set/tree1': [b(226, 330, 60, 150, 24, C.brown), e(256, 152, 124, 120, C.leaf), e(160, 236, 98, 92, C.leaf), e(352, 236, 98, 92, C.leaf), e(256, 266, 110, 82, C.leaf), e(176, 214, 24, 24, C.red), e(300, 150, 24, 24, C.red), e(334, 262, 24, 24, C.red)],
  'set/tree2': [b(230, 390, 52, 90, 20, C.brown), p('M256 24L392 214H120Z', C.green), p('M256 120L420 316H92Z', C.green), p('M256 226L446 412H66Z', C.green)],
  'set/bush': [e(140, 410, 104, 78, C.leaf), e(270, 372, 128, 112, C.leaf), e(392, 416, 92, 70, C.leaf), e(222, 380, 18, 18, C.yellow), e(306, 332, 18, 18, C.yellow), e(362, 412, 18, 18, C.yellow)],
  'set/flower1': flower(C.coral, C.yellow), 'set/flower2': flower(C.white, C.amber), 'set/flower3': flower(C.violet, C.yellow),
  'set/barn': [p('M84 480V210L138 104Q256 20 374 104L428 210V480Z', C.red), p('M46 220L120 86Q256 -6 392 86L466 220L424 232L374 118Q256 44 138 118L88 232Z', C.white), b(176, 290, 160, 190, 10, C.white), b(192, 306, 128, 174, 8, C.brown), l('M196 312L316 474M316 312L196 474', C.white, 17), e(256, 186, 42, 42, C.yellow)],
  'set/fence': [b(14, 316, 484, 34, 16, C.white), b(14, 404, 484, 34, 16, C.white), row(5, (i) => p(`M${30 + i * 98} 480V276L${60 + i * 98} 236L${90 + i * 98} 276V480Z`, C.white))],
  'set/boat': [b(244, 40, 24, 300, 12, C.brown), p('M282 56Q440 190 420 316H282Z', C.white), p('M232 96Q120 210 116 316H232Z', C.yellow), p('M40 340H472Q444 480 356 480H156Q68 480 40 340Z', C.red), b(40, 330, 432, 38, 19, C.white)],
  'set/city': [b(14, 210, 140, 270, 14, C.coral), b(180, 80, 150, 400, 14, C.yellow), b(356, 170, 142, 310, 14, C.blue), row(3, (i) => row(2, (j) => b(38 + j * 54, 240 + i * 74, 36, 44, 8, C.lemon))), row(4, (i) => row(2, (j) => b(206 + j * 58, 116 + i * 84, 40, 48, 8, C.white))), row(3, (i) => row(2, (j) => b(382 + j * 54, 204 + i * 84, 36, 48, 8, C.lemon)))],
  'set/light': [b(238, 300, 36, 180, 14, C.steel ?? C.silver), b(168, 30, 176, 300, 50, C.ink), e(256, 88, 40, 40, C.red), e(256, 180, 40, 40, C.yellow), e(256, 272, 40, 40, C.leaf)],
  'set/tent': [p('M256 40L470 250H42Z', C.red), p('M256 40L330 250H182Z', C.white), b(66, 240, 380, 240, 12, C.white), row(3, (i) => b(66 + i * 152, 240, 76, 240, 8, C.red)), p('M196 480Q200 320 256 300Q312 320 316 480Z', C.ink), l('M256 46V10', C.brown, 12), p('M258 4L330 26L258 50Z', C.yellow)],
  'set/lamp': [string(256, 130), p('M176 130H336L424 330H88Z', C.coral), b(82, 312, 348, 40, 20, C.red), e(256, 372, 54, 42, C.lemon)],
  'set/window': [b(40, 40, 432, 432, 40, C.white), b(78, 78, 356, 356, 22, C.sky), e(346, 160, 48, 48, C.yellow), e(156, 336, 56, 30, C.white), e(166, 318, 34, 30, C.white), b(240, 60, 32, 392, 12, C.white), b(60, 240, 392, 32, 12, C.white)],
  'set/shelf': [b(20, 392, 472, 44, 18, C.tan), b(60, 260, 78, 134, 24, C.coral), b(60, 246, 78, 30, 12, C.white), b(170, 232, 78, 162, 24, C.mint), b(170, 218, 78, 30, 12, C.white), e(330, 344, 62, 52, C.blue), b(296, 284, 68, 24, 12, C.white), l('M420 392V300', C.leaf, 14), e(420, 270, 36, 36, C.pink)],
  'set/pan': [string(256, 50), b(238, 44, 36, 190, 18, C.brown), e(256, 340, 138, 138, C.ink), e(256, 334, 108, 108, C.slate ?? C.silver)],
  'set/door': [b(96, 20, 320, 460, 26, C.white), b(126, 50, 260, 430, 16, C.coral), b(160, 90, 192, 130, 16, C.red), b(160, 260, 192, 160, 16, C.red), e(356, 256, 19, 19, C.yellow)],
  'set/balloon1': [l('M256 330Q236 400 262 500', C.cream, 7), p('M240 340L256 310L272 340Z', C.red), e(256, 184, 124, 146, C.red), e(212, 126, 22, 34, C.white, 24)],
  'set/balloon2': [l('M256 330Q276 400 250 500', C.cream, 7), p('M240 340L256 310L272 340Z', C.blue), e(256, 184, 124, 146, C.blue), e(212, 126, 22, 34, C.white, 24)],
  'set/balloon3': [l('M256 330Q236 400 262 500', C.cream, 7), p('M240 340L256 310L272 340Z', C.green), e(256, 184, 124, 146, C.green), e(212, 126, 22, 34, C.white, 24)],
  'set/gull': [string(256, 226), p('M24 230Q130 130 256 262Q382 130 488 230Q380 214 292 312Q256 340 220 312Q132 214 24 230Z', C.white), e(256, 300, 60, 40, C.white), p('M246 326L256 366L270 326Z', C.orange)],
  'set/bunting': [l('M-6 40Q256 130 518 40', C.cream, 7), row(9, (i) => { const x = 28 + i * 57, y = 40 + 88 * 0.5 * (1 - ((x - 256) / 262) ** 2); return p(`M${x - 23} ${(y - 2).toFixed(1)}L${x + 23} ${(y - 2).toFixed(1)}L${x} ${(y + 54).toFixed(1)}Z`, [C.coral, C.yellow, C.mint, C.peri, C.white, C.coral, C.yellow, C.mint, C.peri][i]); })],
  'set/lock': [l('M168 230V160Q168 66 256 66Q344 66 344 160V230', C.silver, 44), b(108, 212, 296, 252, 54, C.yellow), e(256, 312, 36, 36, C.ink), p('M240 320H272L286 404H226Z', C.ink)],
};
