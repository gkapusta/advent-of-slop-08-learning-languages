import { type C, INK, box, dot, ink, line, oval, paint, poly } from './draw';

// Every ingredient is drawn in a 100 by 100 box.
type Draw = (c: C) => void;

function fish(c: C, x: number, y: number, len: number, body: string, belly: string): void {
  const h = len * 0.2;
  poly(c, [x + len * 0.36, y, x + len * 0.52, y - h * 0.95, x + len * 0.5, y + h * 0.95]);
  paint(c, body, 2.5);
  oval(c, x, y, len * 0.42, h);
  paint(c, body, 2.5);
  c.save();
  oval(c, x, y, len * 0.42, h);
  c.clip();
  oval(c, x, y + h * 0.9, len * 0.5, h);
  c.fillStyle = belly;
  c.fill();
  c.restore();
  dot(c, x - len * 0.28, y - h * 0.2, len * 0.035, INK);
  line(c, [x - len * 0.17, y - h * 0.55, x - len * 0.14, y, x - len * 0.17, y + h * 0.55], INK, 1.6);
}

function bowl(c: C, colour: string): void {
  c.beginPath();
  c.moveTo(14, 52);
  c.bezierCurveTo(16, 92, 84, 92, 86, 52);
  c.closePath();
  paint(c, colour);
  box(c, 36, 82, 28, 7, 3);
  paint(c, colour, 2.5);
}

const DRAW: Record<string, Draw> = {
  kott(c) {
    c.beginPath();
    c.moveTo(18, 40);
    c.bezierCurveTo(30, 12, 78, 14, 86, 42);
    c.bezierCurveTo(92, 66, 70, 88, 46, 84);
    c.bezierCurveTo(22, 82, 8, 62, 18, 40);
    c.closePath();
    paint(c, '#f3e6d6');
    c.beginPath();
    c.moveTo(27, 43);
    c.bezierCurveTo(36, 24, 72, 24, 78, 44);
    c.bezierCurveTo(82, 62, 66, 78, 47, 75);
    c.bezierCurveTo(30, 73, 20, 58, 27, 43);
    c.closePath();
    paint(c, '#c8362f', 2);
    oval(c, 56, 48, 8, 6);
    paint(c, '#f3e6d6', 2);
    line(c, [36, 56, 44, 64], '#e98a7f', 3);
    line(c, [62, 64, 70, 56], '#e98a7f', 3);
  },
  lok(c) {
    line(c, [50, 26, 46, 10], '#8a9a3a', 4);
    line(c, [52, 26, 58, 12], '#8a9a3a', 4);
    c.beginPath();
    c.moveTo(50, 22);
    c.bezierCurveTo(88, 36, 90, 84, 50, 86);
    c.bezierCurveTo(10, 84, 12, 36, 50, 22);
    c.closePath();
    paint(c, '#d9973a');
    c.beginPath();
    c.moveTo(50, 24);
    c.bezierCurveTo(66, 44, 66, 70, 50, 85);
    c.moveTo(50, 24);
    c.bezierCurveTo(34, 44, 34, 70, 50, 85);
    c.strokeStyle = '#a86a1e';
    c.lineWidth = 2;
    c.stroke();
    line(c, [44, 87, 42, 93], INK, 1.8);
    line(c, [50, 87, 50, 94], INK, 1.8);
    line(c, [56, 87, 58, 93], INK, 1.8);
  },
  agg(c) {
    oval(c, 36, 54, 21, 27, -0.2);
    paint(c, '#fbf4e4');
    oval(c, 66, 60, 19, 25, 0.25);
    paint(c, '#e9c79c');
    oval(c, 28, 44, 5, 8, -0.3);
    c.fillStyle = 'rgba(255,255,255,0.8)';
    c.fill();
  },
  potatis(c) {
    oval(c, 62, 42, 25, 19, 0.3);
    paint(c, '#c79a5b');
    oval(c, 40, 64, 28, 20, -0.15);
    paint(c, '#d6ab6a');
    for (const [x, y] of [
      [30, 60],
      [46, 70],
      [52, 58],
      [66, 38],
      [74, 48],
    ] as const) {
      dot(c, x, y, 2, '#8a6232');
    }
  },
  ansjovis(c) {
    box(c, 10, 34, 80, 50, 14);
    paint(c, '#b9c0c8');
    box(c, 17, 41, 66, 36, 9);
    paint(c, '#e8d28a', 2);
    fish(c, 48, 51, 46, '#8fa3b5', '#dfe7ee');
    fish(c, 50, 66, 46, '#8fa3b5', '#dfe7ee');
    // The rolled-back lid and its key.
    oval(c, 78, 26, 12, 7, -0.4);
    paint(c, '#d2d8de', 2.5);
    line(c, [86, 20, 94, 12], INK, 3);
    oval(c, 94, 11, 3.5, 3.5);
    ink(c, 2);
  },
  gradde(c) {
    c.beginPath();
    c.moveTo(18, 56);
    c.bezierCurveTo(8, 40, 26, 30, 34, 38);
    c.bezierCurveTo(34, 20, 50, 22, 52, 10);
    c.bezierCurveTo(62, 20, 66, 30, 62, 36);
    c.bezierCurveTo(78, 28, 92, 44, 82, 56);
    c.closePath();
    paint(c, '#fffdf6');
    line(c, [40, 44, 50, 34, 58, 44], '#d9d2c2', 2);
    bowl(c, '#5d8fc4');
    line(c, [24, 62, 76, 62], '#bcd6ee', 3);
  },
  mjol(c) {
    poly(c, [22, 30, 78, 30, 84, 90, 16, 90]);
    paint(c, '#ead9b8');
    poly(c, [22, 30, 78, 30, 72, 14, 28, 14]);
    paint(c, '#dcc79e');
    line(c, [26, 22, 74, 22], INK, 2);
    // An ear of wheat on the bag.
    line(c, [50, 82, 50, 44], '#b9862c', 2.5);
    for (let i = 0; i < 4; i++) {
      const y = 50 + i * 8;
      oval(c, 44, y, 6, 3.2, 0.7);
      c.fillStyle = '#d9a63c';
      c.fill();
      oval(c, 56, y, 6, 3.2, -0.7);
      c.fill();
    }
    oval(c, 50, 42, 3.2, 6);
    c.fill();
    dot(c, 12, 92, 5, '#fffdf6');
    dot(c, 88, 93, 4, '#fffdf6');
  },
  saffran(c) {
    // A crocus, and a small jar of its threads.
    line(c, [26, 92, 28, 60], '#5f8a3a', 3.5);
    for (const a of [-0.5, 0.5, 0]) {
      c.save();
      c.translate(28, 60);
      c.rotate(a);
      oval(c, 0, -17, 9, 19);
      paint(c, a === 0 ? '#a279d8' : '#8a5fc7', 2.5);
      c.restore();
    }
    line(c, [28, 48, 28, 36], '#e4572e', 2.5);
    box(c, 50, 42, 38, 48, 8);
    paint(c, 'rgba(214,236,244,0.85)');
    box(c, 55, 30, 28, 14, 3);
    paint(c, '#b98a55');
    for (const [x1, y1, x2, y2] of [
      [58, 82, 66, 62],
      [64, 84, 76, 66],
      [72, 84, 68, 58],
      [80, 82, 74, 60],
      [60, 70, 80, 74],
    ] as const) {
      line(c, [x1, y1, x2, y2], '#d8401f', 2.5);
    }
  },
  russin(c) {
    const at = [
      [30, 76, 0.3],
      [50, 80, -0.2],
      [70, 76, 0.5],
      [40, 62, -0.4],
      [60, 62, 0.2],
      [50, 46, 0.1],
      [22, 88, 0],
      [80, 88, 0.6],
    ] as const;
    for (const [x, y, r] of at) {
      oval(c, x, y, 12, 9, r);
      paint(c, '#5a2f45', 2.5);
      c.save();
      c.translate(x, y);
      c.rotate(r);
      line(c, [-6, -1, 0, 2, 6, -2], '#8a5672', 1.6);
      dot(c, -4, -4, 1.8, 'rgba(255,255,255,0.55)');
      c.restore();
    }
  },
  ris(c) {
    c.beginPath();
    c.moveTo(16, 54);
    c.bezierCurveTo(22, 24, 78, 24, 84, 54);
    c.closePath();
    paint(c, '#fffdf6');
    c.strokeStyle = '#b9b2a2';
    c.lineWidth = 1.4;
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4;
      const x = 50 + Math.cos(a) * (8 + ((i * 7) % 22));
      const y = 44 + Math.sin(a * 1.7) * 7 - (i % 3) * 2;
      oval(c, x, y, 4.2, 1.9, a);
      c.stroke();
    }
    bowl(c, '#c8443a');
    line(c, [24, 62, 76, 62], '#f2b0a6', 3);
  },
  mjolk(c) {
    c.beginPath();
    c.moveTo(40, 18);
    c.lineTo(40, 32);
    c.bezierCurveTo(26, 40, 26, 46, 26, 54);
    c.lineTo(26, 86);
    c.quadraticCurveTo(26, 92, 32, 92);
    c.lineTo(68, 92);
    c.quadraticCurveTo(74, 92, 74, 86);
    c.lineTo(74, 54);
    c.bezierCurveTo(74, 46, 74, 40, 60, 32);
    c.lineTo(60, 18);
    c.closePath();
    paint(c, '#fffdf8');
    box(c, 37, 10, 26, 10, 3);
    paint(c, '#3f7fc4');
    box(c, 26, 56, 48, 18, 0);
    paint(c, '#3f7fc4', 2);
    line(c, [33, 44, 33, 84], 'rgba(120,150,180,0.35)', 3);
  },
  kanel(c) {
    c.save();
    c.translate(50, 54);
    c.rotate(-0.35);
    for (const y of [-14, 0, 14]) {
      box(c, -40, y - 7, 80, 14, 6);
      paint(c, y === 0 ? '#a8622c' : '#b8743a');
      c.beginPath();
      c.arc(37, y, 4, 0.4, Math.PI * 1.9);
      c.strokeStyle = '#6a3a16';
      c.lineWidth = 2;
      c.stroke();
      line(c, [-30, y - 3, 22, y - 3], '#d19a62', 1.5);
    }
    box(c, -5, -24, 10, 48, 2);
    paint(c, '#f1e7cf', 2);
    c.restore();
  },
  sill(c) {
    c.save();
    c.translate(50, 52);
    c.rotate(-0.12);
    fish(c, -4, 0, 96, '#7f97ad', '#e4ebf1');
    line(c, [-10, -19, 8, -27, 20, -19], INK, 2.5);
    c.restore();
  },
  senap(c) {
    c.save();
    c.translate(46, 54);
    c.rotate(0.5);
    c.beginPath();
    c.moveTo(-14, -36);
    c.lineTo(14, -36);
    c.lineTo(20, 34);
    c.lineTo(-20, 34);
    c.closePath();
    paint(c, '#e9bb1f');
    box(c, -22, 32, 44, 8, 2);
    paint(c, '#c9d0d6', 2.5);
    box(c, -9, -48, 18, 13, 3);
    paint(c, '#c8362f');
    box(c, -13, -14, 26, 22, 3);
    paint(c, '#fff6cf', 2);
    c.restore();
    // A squiggle of what is inside.
    c.beginPath();
    c.moveTo(72, 14);
    c.bezierCurveTo(88, 20, 64, 30, 80, 36);
    c.bezierCurveTo(94, 42, 72, 48, 84, 56);
    c.strokeStyle = INK;
    c.lineWidth = 9;
    c.lineCap = 'round';
    c.stroke();
    c.strokeStyle = '#e2ad12';
    c.lineWidth = 5;
    c.stroke();
  },
  dill(c) {
    const twig = (x: number, y: number, a: number, len: number, depth: number): void => {
      const x2 = x + Math.cos(a) * len;
      const y2 = y + Math.sin(a) * len;
      line(c, [x, y, x2, y2], depth > 1 ? '#4d8a3a' : '#6bab4c', depth > 1 ? 3 : 1.7);
      if (depth === 0) return;
      const n = depth > 1 ? 4 : 5;
      for (let i = 1; i <= n; i++) {
        const f = i / n;
        const bx = x + (x2 - x) * f;
        const by = y + (y2 - y) * f;
        const l = len * (depth > 1 ? 0.5 : 0.32) * (1.15 - f * 0.5);
        twig(bx, by, a - 0.7, l, depth - 1);
        twig(bx, by, a + 0.7, l, depth - 1);
      }
    };
    twig(46, 96, -1.42, 62, 2);
  },
  smor(c) {
    oval(c, 50, 78, 44, 12);
    paint(c, '#e9eef2');
    poly(c, [18, 46, 66, 46, 82, 56, 82, 76, 34, 76, 18, 66]);
    paint(c, '#f6d55c');
    poly(c, [18, 46, 66, 46, 82, 56, 34, 56]);
    paint(c, '#fbe58a', 2.5);
    line(c, [34, 56, 34, 76], INK, 2.5);
    line(c, [54, 56, 54, 76], '#c9a52e', 2);
    // A knife.
    poly(c, [58, 30, 92, 22, 94, 28, 62, 38]);
    paint(c, '#d2d8de', 2.5);
    poly(c, [44, 36, 60, 30, 63, 38, 47, 43]);
    paint(c, '#8a5a34', 2.5);
  },
  socker(c) {
    const cube = (x: number, y: number, s: number): void => {
      poly(c, [x, y, x + s, y - s * 0.45, x + s * 2, y, x + s, y + s * 0.45]);
      paint(c, '#ffffff', 2.5);
      poly(c, [x, y, x + s, y + s * 0.45, x + s, y + s * 1.5, x, y + s * 1.05]);
      paint(c, '#e9eef5', 2.5);
      poly(c, [x + s * 2, y, x + s, y + s * 0.45, x + s, y + s * 1.5, x + s * 2, y + s * 1.05]);
      paint(c, '#cfd8e4', 2.5);
      dot(c, x + s * 0.7, y - s * 0.05, 1.2, '#c3ccd8');
      dot(c, x + s * 1.2, y + s * 0.1, 1.2, '#c3ccd8');
    };
    cube(8, 60, 21);
    cube(50, 62, 21);
    cube(29, 30, 21);
  },
  skinka(c) {
    // The bone end.
    box(c, 70, 22, 22, 9, 4);
    paint(c, '#fbf4e4', 2.5);
    dot(c, 93, 22, 5, '#fbf4e4');
    oval(c, 93, 22, 5, 5);
    ink(c, 2.5);
    oval(c, 93, 31, 5, 5);
    paint(c, '#fbf4e4', 2.5);
    c.beginPath();
    c.moveTo(12, 62);
    c.bezierCurveTo(10, 30, 50, 14, 76, 28);
    c.bezierCurveTo(92, 40, 90, 74, 66, 86);
    c.bezierCurveTo(40, 96, 14, 88, 12, 62);
    c.closePath();
    paint(c, '#c9832f');
    oval(c, 40, 62, 24, 23);
    paint(c, '#f09a9a', 2.5);
    oval(c, 40, 62, 6, 6);
    paint(c, '#fbf4e4', 2);
    line(c, [58, 32, 78, 46], '#8a531a', 2);
    line(c, [70, 30, 84, 58], '#8a531a', 2);
    line(c, [66, 50, 80, 70], '#8a531a', 2);
  },
  lax(c) {
    c.beginPath();
    c.moveTo(10, 62);
    c.bezierCurveTo(16, 30, 60, 22, 92, 34);
    c.lineTo(88, 66);
    c.bezierCurveTo(60, 82, 30, 82, 10, 62);
    c.closePath();
    paint(c, '#f58a5c');
    c.save();
    c.clip();
    c.strokeStyle = '#fdd9c4';
    c.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const x = 22 + i * 13;
      c.beginPath();
      c.moveTo(x, 24);
      c.quadraticCurveTo(x + 12, 52, x, 84);
      c.stroke();
    }
    c.restore();
    c.beginPath();
    c.moveTo(10, 62);
    c.bezierCurveTo(30, 82, 60, 82, 88, 66);
    c.strokeStyle = '#8fa3b5';
    c.lineWidth = 6;
    c.stroke();
    c.beginPath();
    c.moveTo(10, 62);
    c.bezierCurveTo(16, 30, 60, 22, 92, 34);
    c.lineTo(88, 66);
    c.bezierCurveTo(60, 82, 30, 82, 10, 62);
    c.closePath();
    ink(c);
  },
  salt(c) {
    poly(c, [32, 36, 68, 36, 74, 90, 26, 90]);
    paint(c, 'rgba(214,236,244,0.9)');
    poly(c, [29, 62, 71, 62, 74, 90, 26, 90]);
    paint(c, '#ffffff', 2);
    c.beginPath();
    c.moveTo(30, 38);
    c.bezierCurveTo(30, 10, 70, 10, 70, 38);
    c.closePath();
    paint(c, '#b9c0c8');
    dot(c, 44, 24, 2, INK);
    dot(c, 56, 24, 2, INK);
    dot(c, 50, 17, 2, INK);
    dot(c, 84, 84, 2, '#ffffff');
    dot(c, 90, 90, 2, '#ffffff');
    dot(c, 82, 93, 2, '#ffffff');
  },
  glass(c) {
    poly(c, [30, 52, 70, 52, 50, 96]);
    paint(c, '#e0a85a');
    line(c, [38, 58, 56, 82], '#b97c2e', 1.8);
    line(c, [62, 58, 44, 82], '#b97c2e', 1.8);
    line(c, [48, 54, 60, 70], '#b97c2e', 1.8);
    line(c, [52, 54, 40, 70], '#b97c2e', 1.8);
    oval(c, 38, 42, 17, 15);
    paint(c, '#f7a6c0');
    oval(c, 62, 42, 17, 15);
    paint(c, '#fff3d6');
    oval(c, 50, 24, 17, 15);
    paint(c, '#a8dcc0');
    dot(c, 50, 8, 5, '#d8263a');
    oval(c, 50, 8, 5, 5);
    ink(c, 2);
  },
  banan(c) {
    c.beginPath();
    c.moveTo(14, 30);
    c.bezierCurveTo(18, 72, 60, 92, 90, 68);
    c.bezierCurveTo(64, 74, 36, 58, 26, 26);
    c.closePath();
    paint(c, '#f7d53a');
    line(c, [22, 34, 40, 64, 74, 76], '#d9b21e', 2);
    poly(c, [14, 30, 26, 26, 22, 16, 14, 18]);
    paint(c, '#7a5a2a', 2.5);
    dot(c, 89, 68, 3, INK);
  },
  kaffe(c) {
    for (const x of [38, 54]) {
      c.beginPath();
      c.moveTo(x, 32);
      c.bezierCurveTo(x - 8, 24, x + 8, 18, x, 8);
      c.strokeStyle = '#a8a29a';
      c.lineWidth = 3;
      c.lineCap = 'round';
      c.stroke();
    }
    oval(c, 46, 86, 40, 8);
    paint(c, '#f4f0e8');
    c.beginPath();
    c.arc(76, 58, 12, -1.3, 1.3);
    ink(c, 6);
    c.strokeStyle = '#f4f0e8';
    c.lineWidth = 2.5;
    c.stroke();
    c.beginPath();
    c.moveTo(18, 40);
    c.lineTo(74, 40);
    c.bezierCurveTo(74, 70, 64, 84, 46, 84);
    c.bezierCurveTo(28, 84, 18, 70, 18, 40);
    c.closePath();
    paint(c, '#f4f0e8');
    oval(c, 46, 40, 28, 7);
    paint(c, '#4a2c18', 2.5);
  },
  ost(c) {
    poly(c, [10, 60, 78, 28, 92, 52, 92, 82, 10, 82]);
    paint(c, '#f2c230');
    poly(c, [10, 60, 78, 28, 92, 52]);
    paint(c, '#f9dc6a', 2.5);
    oval(c, 34, 72, 7, 5);
    paint(c, '#d9a51c', 2);
    oval(c, 62, 68, 9, 7);
    paint(c, '#d9a51c', 2);
    oval(c, 80, 74, 4, 4);
    paint(c, '#d9a51c', 2);
    oval(c, 60, 48, 6, 3);
    paint(c, '#e6bf3a', 1.5);
  },
};

export function drawItem(c: C, id: string): void {
  const f = DRAW[id];
  if (f === undefined) return;
  c.save();
  f(c);
  c.restore();
}
