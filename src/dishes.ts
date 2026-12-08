import { type C, INK, box, dot, line, oval, paint, poly } from './draw';
import { drawItem } from './items';

// A finished dish on its plate, in a box 120 wide and 90 high. The plate sits at the bottom.
type Draw = (c: C) => void;

function bun(c: C, x: number, y: number, r: number): void {
  oval(c, x, y, r, r * 0.8);
  paint(c, '#c98a3c', 2.5);
  c.beginPath();
  for (let a = 0; a < 10; a += 0.3) {
    const rr = r * 0.085 * a;
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr * 0.8;
    if (a === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  c.strokeStyle = '#7a4a1a';
  c.lineWidth = 2;
  c.stroke();
  for (const [dx, dy] of [
    [-0.4, -0.4],
    [0.3, -0.5],
    [0.5, 0.2],
    [-0.2, 0.4],
  ] as const) {
    dot(c, x + dx * r, y + dy * r * 0.8, 1.8, '#ffffff');
  }
}

const DRAW: Record<string, Draw> = {
  kottbullar(c) {
    for (const [x, y] of [
      [38, 56],
      [60, 58],
      [82, 56],
      [49, 42],
      [71, 42],
      [60, 28],
    ] as const) {
      oval(c, x, y, 13, 12);
      paint(c, '#8a4f26', 2.5);
      dot(c, x - 4, y - 5, 3, 'rgba(255,220,170,0.5)');
    }
    oval(c, 92, 64, 9, 5);
    paint(c, '#c2203a', 2);
  },
  jansson(c) {
    poly(c, [20, 40, 100, 40, 94, 70, 26, 70]);
    paint(c, '#b5533c');
    box(c, 17, 32, 86, 12, 5);
    paint(c, '#f2cf7a');
    for (const [x, w] of [
      [28, 9],
      [48, 12],
      [70, 8],
      [86, 7],
    ] as const) {
      oval(c, x, 38, w, 3);
      c.fillStyle = '#b9762a';
      c.fill();
    }
    line(c, [10, 44, 18, 44], INK, 4);
    line(c, [102, 44, 110, 44], INK, 4);
  },
  lussekatter(c) {
    const s = (x: number, y: number, flip: number): void => {
      c.save();
      c.translate(x, y);
      c.scale(flip, 1);
      c.rotate(-0.3);
      c.beginPath();
      c.moveTo(-6, -14);
      c.bezierCurveTo(22, -26, 22, 4, 2, 2);
      c.bezierCurveTo(-22, -2, -22, 28, 6, 16);
      c.lineCap = 'round';
      c.strokeStyle = INK;
      c.lineWidth = 15;
      c.stroke();
      c.strokeStyle = '#f2c63a';
      c.lineWidth = 10;
      c.stroke();
      dot(c, 4, -10, 2.6, '#4a2238');
      dot(c, -4, 12, 2.6, '#4a2238');
      c.restore();
    };
    s(42, 46, 1);
    s(80, 48, -1);
  },
  risgrynsgrot(c) {
    c.beginPath();
    c.moveTo(22, 40);
    c.bezierCurveTo(24, 76, 96, 76, 98, 40);
    c.closePath();
    paint(c, '#c8443a');
    oval(c, 60, 40, 38, 10);
    paint(c, '#fffdf6', 2.5);
    for (let i = 0; i < 16; i++) {
      dot(c, 40 + ((i * 13) % 40), 37 + ((i * 5) % 7), 1.1, '#9a5a22');
    }
    box(c, 54, 34, 12, 8, 2);
    paint(c, '#f6d55c', 2);
    for (const x of [48, 72]) {
      c.beginPath();
      c.moveTo(x, 24);
      c.bezierCurveTo(x - 6, 18, x + 6, 12, x, 6);
      c.strokeStyle = '#c9c2b8';
      c.lineWidth = 2.5;
      c.stroke();
    }
  },
  senapssill(c) {
    oval(c, 60, 52, 40, 16);
    paint(c, '#e2ad12', 2.5);
    for (const [x, y, r] of [
      [40, 50, 0.2],
      [60, 46, -0.1],
      [80, 52, 0.3],
      [52, 58, 0],
    ] as const) {
      c.save();
      c.translate(x, y);
      c.rotate(r);
      box(c, -9, -5, 18, 10, 3);
      paint(c, '#8fa3b5', 2);
      c.restore();
    }
    line(c, [66, 40, 74, 30], '#4d8a3a', 2.5);
    line(c, [70, 35, 64, 30], '#6bab4c', 2);
    line(c, [70, 35, 78, 36], '#6bab4c', 2);
  },
  kanelbullar(c) {
    bun(c, 42, 50, 19);
    bun(c, 80, 52, 19);
    bun(c, 61, 30, 18);
  },
  julskinka(c) {
    c.beginPath();
    c.moveTo(22, 60);
    c.bezierCurveTo(20, 20, 100, 20, 98, 60);
    c.closePath();
    paint(c, '#d9a23a');
    c.save();
    c.clip();
    c.strokeStyle = '#a86a1e';
    c.lineWidth = 2;
    for (let i = -4; i < 10; i++) {
      c.beginPath();
      c.moveTo(i * 14, 70);
      c.lineTo(i * 14 + 40, 20);
      c.moveTo(i * 14 + 40, 70);
      c.lineTo(i * 14, 20);
      c.stroke();
    }
    c.restore();
    oval(c, 34, 50, 12, 14);
    paint(c, '#f09a9a', 2.5);
  },
  gravadlax(c) {
    for (let i = 0; i < 4; i++) {
      c.save();
      c.translate(32 + i * 18, 52 - (i % 2) * 3);
      c.rotate(-0.4);
      box(c, -10, -17, 22, 34, 9);
      paint(c, '#f58a5c', 2.5);
      line(c, [-3, -10, 1, 10], '#fdd9c4', 2);
      line(c, [5, -10, 8, 8], '#fdd9c4', 2);
      c.restore();
    }
    line(c, [86, 34, 100, 24], '#4d8a3a', 2.5);
    line(c, [92, 30, 88, 22], '#6bab4c', 2);
    line(c, [92, 30, 100, 32], '#6bab4c', 2);
    oval(c, 98, 58, 10, 7);
    paint(c, '#f7e04a', 2);
  },
};

export function drawDish(c: C, id: string, wrong: string[], t = 0): void {
  c.save();
  oval(c, 60, 72, 56, 13);
  paint(c, '#f7f3ea');
  oval(c, 60, 70, 40, 7);
  c.fillStyle = '#e4ded0';
  c.fill();
  DRAW[id]?.(c);
  // Whatever went in by mistake sticks out of the top.
  wrong.forEach((w, i) => {
    c.save();
    const spread = wrong.length === 1 ? 0 : i / (wrong.length - 1) - 0.5;
    c.translate(60 + spread * 56, 26 - (i % 2) * 8);
    c.rotate(spread * 0.9 + (i % 2 === 0 ? -0.2 : 0.25));
    c.scale(0.42, 0.42);
    c.translate(-50, -50);
    drawItem(c, w);
    c.restore();
  });
  if (wrong.length > 0) {
    c.strokeStyle = 'rgba(120,170,60,0.85)';
    c.lineWidth = 2.5;
    c.lineCap = 'round';
    for (const x of [14, 106]) {
      const s = Math.sin(t * 3 + x) * 3;
      c.beginPath();
      c.moveTo(x, 44);
      c.bezierCurveTo(x - 7 + s, 34, x + 7 + s, 26, x + s, 14);
      c.stroke();
    }
  }
  c.restore();
}
