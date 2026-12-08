import { type C, INK, box, dot, ink, line, oval, paint, poly } from './draw';
import { drawDish } from './dishes';
import { drawItem } from './items';

// The kitchen is drawn 440 high. Its width is open: the wall goes on to both sides.
export const H = 440;
export const MID = 475;
export const POT = { x: 645, y: 246 };
const TOP = 310;
const MOOSE = 430;

export type Mood = 'idle' | 'happy' | 'oops';

export interface Slot {
  id: string;
  ok: boolean;
}

export interface Plate {
  dish: string;
  wrong: string[];
  x: number;
  y: number;
  s: number;
}

export interface Scene {
  t: number;
  mood: Mood;
  talk: number;
  lookX: number;
  lookY: number;
  hop: number;
  raise: number;
  card: { n: number; total: number; name: string; gloss: string; slots: Slot[] } | null;
  plates: Plate[];
  spoiled: number;
}

interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  max: number;
  colour: string;
  steam: boolean;
}

const bits: Bit[] = [];
let steamIn = 0;

export function splash(colour: string): void {
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
    const v = 90 + Math.random() * 140;
    bits.push({
      x: POT.x + (Math.random() - 0.5) * 50,
      y: POT.y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      r: 3 + Math.random() * 4,
      life: 0,
      max: 0.7,
      colour,
      steam: false,
    });
  }
}

export function stepBits(dt: number, spoiled: number): void {
  steamIn -= dt;
  if (steamIn <= 0) {
    steamIn = 0.28;
    bits.push({
      x: POT.x + (Math.random() - 0.5) * 70,
      y: POT.y - 4,
      vx: (Math.random() - 0.5) * 12,
      vy: -26 - Math.random() * 16,
      r: 7 + Math.random() * 6,
      life: 0,
      max: 2.6,
      colour: spoiled > 0 ? '170,205,120' : '255,255,255',
      steam: true,
    });
  }
  for (let i = bits.length - 1; i >= 0; i--) {
    const b = bits[i];
    if (b === undefined) continue;
    b.life += dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.steam) b.r += dt * 5;
    else b.vy += 520 * dt;
    if (b.life > b.max) bits.splice(i, 1);
  }
}

function wall(c: C, x0: number, x1: number, t: number): void {
  c.fillStyle = '#9b3324';
  c.fillRect(x0, 0, x1 - x0, TOP);
  c.strokeStyle = 'rgba(60,14,8,0.35)';
  c.lineWidth = 2;
  for (let x = Math.floor(x0 / 38) * 38; x < x1; x += 38) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x, TOP);
    c.stroke();
  }
  c.fillStyle = '#f4ecdc';
  c.fillRect(x0, 0, x1 - x0, 9);

  // Window: a December night, a paper star and a candle arch.
  box(c, 26, 46, 158, 190, 5);
  paint(c, '#f4ecdc');
  c.save();
  box(c, 37, 57, 136, 168, 2);
  c.fillStyle = '#152447';
  c.fill();
  c.clip();
  for (let i = 0; i < 26; i++) {
    const x = 40 + ((i * 53) % 130) + Math.sin(t * 0.8 + i) * 5;
    const y = 57 + ((i * 37 + t * (14 + (i % 5) * 4)) % 168);
    dot(c, x, y, 1.3 + (i % 3) * 0.5, 'rgba(255,255,255,0.8)');
  }
  c.fillStyle = '#e9eef5';
  c.beginPath();
  c.ellipse(105, 232, 90, 22, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
  box(c, 37, 57, 136, 168, 2);
  ink(c, 2.5);
  line(c, [105, 57, 105, 225], '#f4ecdc', 6);
  line(c, [105, 57, 105, 92], INK, 1.5);
  const glow = c.createRadialGradient(105, 116, 4, 105, 116, 58);
  glow.addColorStop(0, 'rgba(255,214,110,0.55)');
  glow.addColorStop(1, 'rgba(255,214,110,0)');
  c.fillStyle = glow;
  c.fillRect(40, 58, 130, 120);
  c.beginPath();
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? 28 : 12;
    const x = 105 + Math.cos(a) * r;
    const y = 116 + Math.sin(a) * r;
    if (i === 0) c.moveTo(x, y);
    else c.lineTo(x, y);
  }
  c.closePath();
  paint(c, '#ffd76a', 2);
  dot(c, 105, 116, 5, '#fff3c4');
  poly(c, [58, 225, 105, 190, 152, 225]);
  paint(c, '#f4ecdc', 2.5);
  for (let i = 0; i < 7; i++) {
    const x = 66 + i * 13;
    const top = 214 - (3 - Math.abs(i - 3)) * 8;
    line(c, [x, top, x, top - 12], '#fffdf6', 4);
    dot(c, x, top - 15, 6, 'rgba(255,214,110,0.3)');
    dot(c, x, top - 15, 2.6, '#ffd76a');
  }

  // Shelf: a Dala horse and a straw goat.
  box(c, 786, 250, 160, 9, 2);
  paint(c, '#7a4a26');
  c.save();
  c.translate(830, 250);
  for (const x of [-18, 12]) {
    box(c, x, -22, 9, 22, 2);
    paint(c, '#d8401f', 2.5);
  }
  c.beginPath();
  c.moveTo(-24, -24);
  c.lineTo(-22, -40);
  c.bezierCurveTo(-6, -46, 4, -42, 10, -58);
  c.lineTo(22, -66);
  c.lineTo(34, -52);
  c.lineTo(28, -44);
  c.lineTo(22, -48);
  c.lineTo(24, -24);
  c.closePath();
  paint(c, '#d8401f', 2.5);
  poly(c, [16, -62, 20, -72, 24, -64]);
  paint(c, '#d8401f', 2);
  line(c, [8, -56, 2, -44, -8, -42], '#f4ecdc', 3);
  box(c, -12, -40, 18, 10, 3);
  paint(c, '#2f6fb0', 1.5);
  dot(c, -3, -35, 2.5, '#ffd76a');
  dot(c, 25, -56, 1.8, INK);
  c.restore();
  c.save();
  c.translate(902, 250);
  for (const x of [-20, -12, 10, 18]) line(c, [x, -22, x - 2, 0], '#d9b24a', 5);
  box(c, -24, -36, 48, 17, 6);
  paint(c, '#e6c35c', 2.5);
  poly(c, [16, -30, 28, -52, 38, -44, 30, -36]);
  paint(c, '#e6c35c', 2.5);
  c.beginPath();
  c.moveTo(27, -52);
  c.bezierCurveTo(22, -72, 4, -70, 2, -58);
  c.strokeStyle = '#b8902c';
  c.lineWidth = 4;
  c.lineCap = 'round';
  c.stroke();
  line(c, [-10, -36, -10, -19], '#c8362f', 4);
  line(c, [8, -36, 8, -19], '#c8362f', 4);
  line(c, [22, -41, 30, -36], '#c8362f', 4);
  line(c, [36, -40, 40, -30], '#d9b24a', 3);
  c.restore();
}

function card(c: C, s: Scene): void {
  const k = s.card;
  if (k === null) return;
  c.save();
  c.translate(280, 142);
  c.rotate(-0.025);
  box(c, -66, -80, 132, 160, 4);
  c.fillStyle = 'rgba(40,10,6,0.3)';
  c.fill();
  box(c, -68, -84, 132, 160, 4);
  paint(c, '#fbf3df', 2.5);
  dot(c, -2, -76, 5, '#c8362f');
  c.textAlign = 'center';
  c.fillStyle = '#8a7660';
  c.font = '600 12px system-ui, sans-serif';
  c.fillText(`${k.n} / ${k.total}`, -2, -54);
  c.fillStyle = INK;
  c.font = '700 18px Georgia, serif';
  const words = k.name.split(' ');
  words.forEach((w, i) => {
    c.fillText(w, -2, -28 + i * 21 - (words.length - 1) * 8);
  });
  // The English name, as large as the card allows.
  c.fillStyle = '#5a4a3c';
  c.font = 'italic 16px Georgia, serif';
  const size = Math.min(16, (16 * 120) / c.measureText(k.gloss).width);
  c.font = `italic ${size}px Georgia, serif`;
  c.fillText(k.gloss, -2, 10 + (words.length - 1) * 8);
  for (let i = 0; i < 3; i++) {
    const x = -2 + (i - 1) * 39;
    const slot = k.slots[i];
    c.setLineDash(slot === undefined ? [4, 4] : []);
    oval(c, x, 46, 16, 16);
    c.fillStyle = slot === undefined ? 'rgba(0,0,0,0.03)' : slot.ok ? '#dcecc8' : '#f6c9bd';
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = slot === undefined ? '#b9a88e' : slot.ok ? '#5d8a3a' : '#c8362f';
    c.stroke();
    c.setLineDash([]);
    if (slot !== undefined) {
      c.save();
      c.translate(x, 46);
      if (!slot.ok) c.rotate(0.3);
      c.scale(0.25, 0.25);
      c.translate(-50, -50);
      drawItem(c, slot.id);
      c.restore();
    }
  }
  c.restore();
}

function sleeve(c: C, pts: number[]): void {
  line(c, pts, INK, 36);
  line(c, pts, '#fbfaf5', 30);
}

function antler(c: C): void {
  poly(
    c,
    [
      28, -262, 50, -286, 60, -324, 72, -300, 82, -342, 93, -306, 105, -346, 111, -306, 128, -334, 125, -296, 140,
      -300, 118, -276, 84, -270, 52, -260, 34, -250,
    ],
  );
  paint(c, '#e2c08c');
}

function moose(c: C, s: Scene): void {
  const sway = Math.sin(s.t * 1.3) * 2;
  c.save();
  c.translate(MOOSE, TOP);
  c.scale(0.85, 0.85);

  // The right arm stirs the pot with a ladle.
  const sx = Math.cos(s.t * 3.2) * 12;
  const sy = Math.sin(s.t * 3.2) * 5;
  const hand = { x: 190 + sx, y: -128 + sy };
  line(c, [hand.x - 6, hand.y - 22, 250 + sx * 0.4, -76], INK, 10);
  line(c, [hand.x - 6, hand.y - 22, 250 + sx * 0.4, -76], '#c9965a', 6);
  sleeve(c, [70, -96, 128, -72, hand.x - 12, hand.y + 6]);
  oval(c, hand.x, hand.y, 14, 12);
  paint(c, '#4a2c18');

  // Jacket.
  c.beginPath();
  c.moveTo(-96, 6);
  c.lineTo(-80, -100);
  c.quadraticCurveTo(-60, -128, -28, -130);
  c.lineTo(28, -130);
  c.quadraticCurveTo(60, -128, 80, -100);
  c.lineTo(96, 6);
  c.closePath();
  paint(c, '#fbfaf5');
  line(c, [26, -128, -10, -70, -10, 4], '#c9c4b8', 2.5);
  for (const y of [-72, -44, -16]) {
    dot(c, -26, y, 4, '#b9b2a2');
    dot(c, 8, y, 4, '#b9b2a2');
  }

  // The left arm rests on the counter and goes up when he asks for something.
  const r = s.raise;
  const lx = -100 - 30 * r;
  const ly = -10 - 52 * r;
  sleeve(c, [-70, -96, -116 - 4 * r, -52 - 4 * r, lx + 6, ly + 8]);
  oval(c, lx, ly, 14, 12);
  paint(c, '#4a2c18');

  // Head.
  c.translate(sway, -Math.sin(s.hop * Math.PI) * 14);
  c.rotate(sway * 0.006 + (s.mood === 'oops' ? -0.05 : 0));
  box(c, -24, -166, 48, 44, 8);
  paint(c, '#8a5a34');
  box(c, -34, -140, 68, 18, 7);
  paint(c, '#c8362f');
  poly(c, [22, -126, 40, -104, 24, -100]);
  paint(c, '#c8362f', 2.5);
  antler(c);
  c.save();
  c.scale(-1, 1);
  antler(c);
  c.restore();
  for (const side of [-1, 1]) {
    oval(c, side * 54, -246, 22, 11, side * -0.5);
    paint(c, '#7a4c2a');
    oval(c, side * 54, -246, 12, 5, side * -0.5);
    c.fillStyle = '#d9a08a';
    c.fill();
  }
  oval(c, 0, -232, 46, 42);
  paint(c, '#8a5a34');
  oval(c, 0, -180, 52, 44);
  paint(c, '#a9774a');
  oval(c, -19, -190, 7, 10, 0.3);
  c.fillStyle = '#4a2c18';
  c.fill();
  oval(c, 19, -190, 7, 10, -0.3);
  c.fill();

  // Mouth, mostly under the moustache.
  if (s.talk > 0.05) {
    oval(c, 0, -147, 15, 3 + s.talk * 8);
    paint(c, '#6a1f1f', 2.5);
  } else if (s.mood === 'oops') {
    oval(c, 0, -146, 7, 7);
    paint(c, '#6a1f1f', 2.5);
  } else {
    const d = s.mood === 'happy' ? 8 : 3;
    c.beginPath();
    c.moveTo(-18, -150);
    c.quadraticCurveTo(0, -150 + d * 2, 18, -150);
    ink(c, 3);
  }
  const wig = s.talk > 0.05 ? Math.sin(s.t * 19) * 0.05 : 0;
  for (const side of [-1, 1]) {
    c.save();
    c.translate(0, -172);
    c.scale(side, 1);
    c.rotate(wig);
    c.beginPath();
    c.moveTo(-2, -6);
    c.bezierCurveTo(16, -14, 40, -10, 54, 8);
    c.quadraticCurveTo(50, 24, 40, 15);
    c.quadraticCurveTo(34, 26, 26, 16);
    c.quadraticCurveTo(18, 26, 12, 15);
    c.quadraticCurveTo(4, 22, -2, 10);
    c.closePath();
    paint(c, '#c9782c');
    line(c, [10, -2, 16, 8], '#8f4f17', 2);
    line(c, [24, -1, 30, 9], '#8f4f17', 2);
    line(c, [38, 3, 42, 10], '#8f4f17', 2);
    c.restore();
  }

  // Eyes, under heavy brows. The brows go up when he is surprised or looking for something.
  const lift = s.mood === 'oops' ? 13 : Math.min(1, Math.hypot(s.lookX, s.lookY)) * 9;
  for (const side of [-1, 1]) {
    const ex = side * 22;
    if (s.mood === 'happy') {
      c.beginPath();
      c.arc(ex, -230, 10, Math.PI * 1.1, Math.PI * 1.9);
      ink(c, 3.5);
    } else {
      const big = s.mood === 'oops' ? 13 : 11;
      oval(c, ex, -236, big, big);
      paint(c, '#ffffff', 2.5);
      dot(c, ex + s.lookX * 5, -234 + s.lookY * 4, s.mood === 'oops' ? 3.2 : 5, INK);
    }
    c.save();
    c.translate(ex + side * 2, -247 - lift);
    c.rotate(side * (s.mood === 'oops' ? -0.25 : 0.12));
    c.beginPath();
    c.moveTo(-18, 2);
    c.quadraticCurveTo(-12, -12, 0, -9);
    c.quadraticCurveTo(14, -12, 19, 1);
    c.quadraticCurveTo(13, 10, 7, 5);
    c.quadraticCurveTo(1, 11, -5, 5);
    c.quadraticCurveTo(-12, 10, -18, 2);
    c.closePath();
    paint(c, '#c9782c', 2.5);
    c.restore();
  }

  // Toque.
  c.translate(0, -Math.sin(s.hop * Math.PI) * 12);
  for (const [x, y, rr] of [
    [-22, -306, 19],
    [22, -306, 19],
    [0, -318, 23],
  ] as const) {
    oval(c, x, y, rr, rr);
    paint(c, '#fbfaf5');
  }
  dot(c, 0, -306, 20, '#fbfaf5');
  box(c, -31, -294, 62, 26, 4);
  paint(c, '#fbfaf5');
  c.restore();
}

export function drawKitchen(c: C, s: Scene, x0: number, x1: number): void {
  wall(c, x0, x1, s.t);
  card(c, s);

  // The back of the pot.
  const soup = s.spoiled > 0 ? '#9db45a' : '#e0a24c';
  oval(c, POT.x, POT.y, 62, 13);
  paint(c, soup);

  moose(c, s);

  // Counter top, drawn over the bottom of the moose.
  c.fillStyle = '#e3c79a';
  c.fillRect(x0, TOP, x1 - x0, H - TOP);
  c.fillStyle = '#f0dbb4';
  c.fillRect(x0, TOP, x1 - x0, 7);
  c.strokeStyle = 'rgba(150,110,60,0.3)';
  c.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    c.beginPath();
    c.moveTo(x0, TOP + 26 + i * 24);
    c.lineTo(x1, TOP + 22 + i * 24);
    c.stroke();
  }
  line(c, [x0, TOP, x1, TOP], INK, 3);

  box(c, 572, TOP + 16, 146, 10, 4);
  paint(c, '#2c2f36', 2.5);
  line(c, [584, TOP + 21, 706, TOP + 21], '#e4572e', 2.5);

  // Front of the pot.
  for (const side of [-1, 1]) {
    box(c, POT.x + side * 70 - 9, POT.y + 16, 18, 10, 4);
    paint(c, '#22303f', 2.5);
  }
  c.beginPath();
  c.moveTo(POT.x - 62, POT.y);
  c.lineTo(POT.x - 56, TOP + 8);
  c.quadraticCurveTo(POT.x - 54, TOP + 18, POT.x - 44, TOP + 18);
  c.lineTo(POT.x + 44, TOP + 18);
  c.quadraticCurveTo(POT.x + 54, TOP + 18, POT.x + 56, TOP + 8);
  c.lineTo(POT.x + 62, POT.y);
  c.ellipse(POT.x, POT.y, 62, 13, 0, 0, Math.PI);
  c.closePath();
  paint(c, '#35506e');
  line(c, [POT.x - 46, POT.y + 26, POT.x - 42, TOP], 'rgba(255,255,255,0.3)', 5);

  for (const b of bits) {
    const f = b.life / b.max;
    if (b.steam) dot(c, b.x, b.y, b.r, `rgba(${b.colour},${0.32 * (1 - f)})`);
    else dot(c, b.x, b.y, b.r * (1 - f * 0.5), b.colour);
  }

  for (const p of s.plates) {
    c.save();
    c.translate(p.x - 60 * p.s, p.y - 86 * p.s);
    c.scale(p.s, p.s);
    oval(c, 60, 80, 54, 8);
    c.fillStyle = 'rgba(90,60,20,0.25)';
    c.fill();
    drawDish(c, p.dish, p.wrong, s.t);
    c.restore();
  }
}
