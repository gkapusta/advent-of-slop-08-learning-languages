import './style.css';
import { clamp, pick, shuffle } from './draw';
import { drawDish } from './dishes';
import { drawItem } from './items';
import { H, MID, POT, type Mood, type Scene, drawKitchen, splash, stepBits } from './kitchen';
import * as voice from './voice';
import { ASK, DISHES, type Dish, EXTRAS, ITEMS, type Line, RIGHT, SHRUG, dishGloss, dishName, item } from './words';

function el<T extends HTMLElement>(sel: string): T {
  const e = document.querySelector<T>(sel);
  if (e === null) throw new Error(`Missing ${sel}`);
  return e;
}

const stage = el<HTMLElement>('#stage');
const canvas = el<HTMLCanvasElement>('#kitchen');
const bubble = el<HTMLButtonElement>('#bubble');
const svLine = el<HTMLElement>('#sv');
const enLine = el<HTMLElement>('#en');
const counter = el<HTMLElement>('#counter');
const panel = el<HTMLElement>('#panel');
const soundBtn = el<HTMLButtonElement>('#sound');
const ctx = canvas.getContext('2d');
if (ctx === null) throw new Error('No 2d context');
const c = ctx;

const params = new URLSearchParams(location.search);
const speed = clamp(Number(params.get('fast') ?? '1') || 1, 1, 20);
const TOTAL = clamp(Number(params.get('dishes') ?? '6') || 6, 1, DISHES.length);

const scene: Scene = {
  t: 0,
  mood: 'idle',
  talk: 0,
  lookX: 0,
  lookY: 0,
  hop: 0,
  raise: 0,
  card: null,
  plates: [],
  spoiled: 0,
};

type Phase = 'intro' | 'ask' | 'busy' | 'end';

interface Result {
  dish: Dish;
  wrong: string[];
}

interface Target {
  x: number;
  y: number;
  s: number;
}

const game = {
  phase: 'intro' as Phase,
  run: 0,
  menu: [] as Dish[],
  di: 0,
  shelf: [] as (string | null)[],
  left: [] as string[],
  ask: '',
  askedAt: 0,
  slots: [] as { id: string; ok: boolean }[],
  results: [] as Result[],
  // Words asked for in this round, and the ones that went wrong in it.
  asked: new Set<string>(),
  failed: new Set<string>(),
  // False once the current request has had a wrong answer.
  clean: true,
  // Words that went wrong and have not been got right since. Kept between rounds.
  missed: new Set<string>(),
};

const targets: Target[] = [];
let talkUntil = 0;
let hopAt = -10;
let raiseTo = 0;
let spoken = '';
let view = { scale: 1, ox: 0, w: 1, h: 1 };

function after(ms: number, fn: () => void): void {
  const run = game.run;
  window.setTimeout(() => {
    if (run === game.run) fn();
  }, ms / speed);
}

// `sv` may hold <b> around the words that matter, and {w} for the word asked for.
function speak(line: Line, word?: { sv: string }, mood: Mood = 'idle'): void {
  const w = word?.sv ?? '';
  const cap = w.charAt(0).toUpperCase() + w.slice(1);
  const html = line.sv.replace('{w}', `<b>${w}</b>`).replace('{W}', `<b>${cap}</b>`);
  svLine.innerHTML = html;
  enLine.textContent = line.en;
  spoken = html.replace(/<\/?b>/g, '');
  voice.say(spoken);
  talkUntil = scene.t + clamp(spoken.length * 0.055, 0.5, 2.4) / Math.min(speed, 3);
  scene.mood = mood;
}

function hop(): void {
  hopAt = scene.t;
}

// ---- counter ----

function itemCanvas(id: string, px: number): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = px;
  cv.height = px;
  const g = cv.getContext('2d');
  if (g !== null) {
    g.scale(px / 100, px / 100);
    drawItem(g, id);
  }
  return cv;
}

function layCounter(d: Dish): void {
  const ids: string[] = [...d.needs];
  const add = (pool: string[], n: number): void => {
    for (const id of shuffle(pool)) {
      if (n <= 0 || ids.length >= 8) return;
      if (ids.includes(id)) continue;
      ids.push(id);
      n--;
    }
  };
  add([...game.missed], 2);
  add(EXTRAS, 2);
  add(
    ITEMS.map((i) => i.id),
    8,
  );
  const shelf = shuffle(ids);
  game.shelf = shelf;
  counter.replaceChildren(
    ...shelf.map((id, i) => {
      const it = item(id);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'item';
      b.dataset.id = id;
      b.style.setProperty('--i', String(i));
      b.setAttribute('aria-label', `Ingredient ${i + 1}`);
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.innerHTML = `<b>${it.sv}</b> ${it.en}`;
      b.append(itemCanvas(id, 200), tag);
      b.addEventListener('click', () => onPick(id, b));
      return b;
    }),
  );
  counter.hidden = false;
}

function button(id: string): HTMLButtonElement | null {
  return counter.querySelector<HTMLButtonElement>(`.item[data-id="${id}"]`);
}

function reveal(b: HTMLButtonElement, id: string): void {
  const it = item(id);
  b.classList.add('known');
  b.setAttribute('aria-label', `${it.sv}, ${it.en}`);
}

function fly(b: HTMLButtonElement, id: string, good: boolean): void {
  const src = b.querySelector('canvas');
  if (src === null) return;
  const from = src.getBoundingClientRect();
  const st = canvas.getBoundingClientRect();
  const tx = st.left + view.ox + POT.x * view.scale;
  const ty = st.top + (POT.y - 8) * view.scale;
  const ghost = itemCanvas(id, 200);
  ghost.className = 'fly';
  ghost.style.left = `${from.left}px`;
  ghost.style.top = `${from.top}px`;
  ghost.style.width = `${from.width}px`;
  ghost.style.height = `${from.height}px`;
  document.body.append(ghost);
  const dx = tx - (from.left + from.width / 2);
  const dy = ty - (from.top + from.height / 2);
  const anim = ghost.animate(
    [
      { transform: 'translate(0, 0) scale(1) rotate(0deg)' },
      { transform: `translate(${dx * 0.55}px, ${dy - 90}px) scale(0.8) rotate(200deg)`, offset: 0.6 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.35) rotate(380deg)` },
    ],
    { duration: 520 / speed, easing: 'ease-in' },
  );
  anim.addEventListener('finish', () => {
    ghost.remove();
    splash(good ? '#f2c66a' : '#9db45a');
    voice.plop();
  });
  anim.addEventListener('cancel', () => ghost.remove());
}

// ---- the round ----

function startGame(): void {
  game.run++;
  voice.wake();
  const [first, ...others] = DISHES;
  if (first === undefined) return;
  if (game.missed.size === 0) {
    game.menu = [first, ...shuffle(others)].slice(0, TOTAL);
  } else {
    // Dishes with words that went wrong last time come first.
    const misses = (d: Dish): number => d.needs.filter((n) => game.missed.has(n)).length;
    game.menu = shuffle(
      shuffle(DISHES)
        .sort((a, b) => misses(b) - misses(a))
        .slice(0, TOTAL),
    );
  }
  game.di = 0;
  game.results = [];
  game.asked = new Set();
  game.failed = new Set();
  scene.plates = [];
  targets.length = 0;
  panel.hidden = true;
  startDish();
}

function startDish(): void {
  const d = game.menu[game.di];
  if (d === undefined) {
    finish();
    return;
  }
  game.phase = 'busy';
  game.slots = [];
  game.left = shuffle([...d.needs]);
  scene.spoiled = 0;
  scene.card = { n: game.di + 1, total: game.menu.length, name: dishName(d, []), gloss: dishGloss(d, []), slots: [] };
  layCounter(d);
  speak({ sv: `Nu lagar vi <b>${dishName(d, [])}</b>!`, en: `Now we make ${dishGloss(d, [])}!` });
  raiseTo = 1;
  after(2000, () => askNext());
}

function askNext(retry = false): void {
  const next = game.left[0];
  if (game.slots.length >= 3 || next === undefined) {
    serve();
    return;
  }
  game.ask = next;
  game.asked.add(next);
  game.clean = !retry;
  game.phase = 'ask';
  game.askedAt = scene.t;
  raiseTo = 1;
  counter.querySelectorAll('.nudge').forEach((b) => b.classList.remove('nudge'));
  speak(pick(ASK), item(next));
}

function onPick(id: string, b: HTMLButtonElement): void {
  if (game.phase !== 'ask') return;
  voice.wake();
  game.phase = 'busy';
  raiseTo = 0;
  const asked = game.ask;
  const it = item(id);
  const idx = game.shelf.indexOf(id);
  if (idx >= 0) game.shelf[idx] = null;
  b.disabled = true;
  b.classList.remove('nudge');
  b.classList.add('gone');
  reveal(b, id);
  hop();
  const put = (ok: boolean): void => {
    game.slots.push({ id, ok });
    if (scene.card !== null) scene.card.slots = game.slots;
    if (!ok) scene.spoiled++;
  };

  if (id === asked) {
    if (game.clean) game.missed.delete(asked);
    fly(b, id, true);
    put(true);
    game.left.shift();
    const line = pick(RIGHT);
    speak({ sv: line.sv, en: `${line.en} ${it.sv} = ${it.en}` }, undefined, 'happy');
    after(350, voice.ding);
    after(1300, () => askNext());
    return;
  }

  game.failed.add(asked);
  game.missed.add(asked);

  if (game.left.includes(id)) {
    // Not what he asked for, but the dish needs it. It goes in, and he asks again.
    fly(b, id, true);
    put(true);
    game.left = game.left.filter((x) => x !== id);
    speak({ sv: 'Det är {w}. Det behöver jag också!', en: `That is ${it.en}. I need that too!` }, it);
    after(2400, () => askNext(true));
    return;
  }

  fly(b, id, false);
  put(false);
  game.left.shift();
  const right = button(asked);
  if (right !== null) {
    reveal(right, asked);
    right.classList.add('was');
  }
  speak({ sv: 'Nej, det är {w}!', en: `No, that is ${it.en}!` }, it, 'oops');
  after(300, voice.oops);
  after(1900, () => {
    speak(pick(SHRUG));
    after(1500, () => askNext());
  });
}

function serve(): void {
  const d = game.menu[game.di];
  if (d === undefined) return;
  game.phase = 'busy';
  raiseTo = 0;
  const wrong = game.slots.filter((s) => !s.ok).map((s) => s.id);
  const good = wrong.length === 0;
  game.results.push({ dish: d, wrong });
  const name = dishName(d, wrong);
  const gloss = dishGloss(d, wrong);
  counter.querySelectorAll<HTMLButtonElement>('.item').forEach((b) => {
    b.disabled = true;
  });
  hop();
  voice.served(good);
  splash(good ? '#fff3c4' : '#9db45a');
  if (good) speak({ sv: `Varsågod: <b>${name}</b>!`, en: `Here you go: ${gloss}!` }, undefined, 'happy');
  else speak({ sv: `Hoppsan. Det blev <b>${name}</b>.`, en: `Oops. It turned into ${gloss}.` }, undefined, 'oops');
  const i = scene.plates.length;
  scene.plates.push({ dish: d.id, wrong, x: POT.x, y: POT.y - 30, s: 0.3 });
  targets.push({ x: POT.x, y: POT.y + 26, s: 1.15 });
  after(2600, () => {
    targets[i] = { x: 252 + i * 88, y: 432, s: 0.72 };
    scene.card = null;
  });
  after(3500, () => {
    game.di++;
    startDish();
  });
}

function pair(tag: string, cls: string, sv: string, en: string): HTMLElement {
  const p = document.createElement(tag);
  p.className = cls;
  const b = document.createElement('b');
  b.textContent = sv;
  const s = document.createElement('span');
  s.textContent = en;
  p.append(b, s);
  return p;
}

function finish(): void {
  game.phase = 'end';
  counter.hidden = true;
  scene.card = null;
  scene.spoiled = 0;
  speak(
    { sv: 'Julbordet är klart. <b>God jul!</b>', en: 'The Christmas table is ready. Merry Christmas!' },
    undefined,
    'happy',
  );
  hop();

  const asked = [...game.asked].sort((a, b) => Number(game.failed.has(b)) - Number(game.failed.has(a)));
  const ok = asked.length - game.failed.size;
  const worst = game.results.find((r) => r.wrong.length > 0);
  const porridge = game.results.find((r) => r.dish.id === 'risgrynsgrot');
  const herring = game.results.some((r) => r.dish.id === 'senapssill');

  const guests: Line[] = [];
  guests.push(
    worst !== undefined
      ? {
          sv: `Babcia smakar på ${dishName(worst.dish, worst.wrong)}: ”Za mało koperku.”`,
          en: `Babcia tastes ${dishGloss(worst.dish, worst.wrong)}.`,
        }
      : { sv: 'Babcia tar om av allt: ”Za mało koperku.”', en: 'Babcia has seconds of everything.' },
  );
  if (porridge !== undefined) {
    guests.push(
      porridge.wrong.length > 0
        ? {
            sv: `Tomten fick ${dishName(porridge.dish, porridge.wrong)}. Tomten är arg.`,
            en: `The tomte got ${dishGloss(porridge.dish, porridge.wrong)}. The tomte is angry.`,
          }
        : { sv: 'Tomten fick sin gröt. Tomten är nöjd.', en: 'The tomte got his porridge. The tomte is pleased.' },
    );
  }
  guests.push(
    herring
      ? { sv: 'Pelikanen åt upp all sill.', en: 'The pelican ate all the herring.' }
      : { sv: 'Pelikanen frågar: var är sillen?', en: 'The pelican asks: where is the herring?' },
  );

  const table = document.createElement('div');
  table.className = 'table';
  for (const r of game.results) {
    const row = document.createElement('div');
    row.className = r.wrong.length > 0 ? 'dish bad' : 'dish';
    const cv = document.createElement('canvas');
    cv.width = 240;
    cv.height = 180;
    const g = cv.getContext('2d');
    if (g !== null) {
      g.scale(2, 2);
      drawDish(g, r.dish.id, r.wrong);
    }
    row.append(cv, pair('p', '', dishName(r.dish, r.wrong), dishGloss(r.dish, r.wrong)));
    table.append(row);
  }

  const notes = document.createElement('div');
  notes.className = 'guests';
  for (const g of guests) notes.append(pair('p', '', g.sv, g.en));

  const words = document.createElement('div');
  words.className = 'words';
  words.append(pair('p', 'score', `${ok} av ${asked.length} rätt`, `${ok} of ${asked.length} right`));
  const chips = document.createElement('div');
  chips.className = 'chips';
  for (const id of asked) {
    const it = item(id);
    const chip = pair('button', game.failed.has(id) ? 'chip miss' : 'chip', it.sv, it.en) as HTMLButtonElement;
    chip.type = 'button';
    chip.addEventListener('click', () => voice.say(it.sv));
    chips.append(chip);
  }
  words.append(chips);

  const again = pair('button', 'go', 'En gång till', 'Once more') as HTMLButtonElement;
  again.type = 'button';
  again.id = 'again';
  again.addEventListener('click', startGame);

  panel.replaceChildren(table, notes, words, again);
  panel.className = 'end';
  panel.hidden = false;
}

// ---- drawing ----

function resize(): void {
  const w = stage.clientWidth;
  const h = Math.round(clamp(Math.min(window.innerHeight * 0.54, (w * H) / 540, 480), 190, 480));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.style.height = `${h}px`;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const scale = h / H;
  view = { scale, ox: w / 2 - MID * scale, w, h };
  const wide = w >= 720;
  stage.classList.toggle('wide', wide);
  if (wide) {
    const left = view.ox + 570 * scale;
    bubble.style.left = `${left}px`;
    bubble.style.width = `${Math.min(350, w - left - 12)}px`;
  } else {
    bubble.style.left = '';
    bubble.style.width = '';
  }
}

// After a while he looks at the thing he wants. A while later it wobbles.
function hint(): void {
  const b = game.phase === 'ask' ? button(game.ask) : null;
  const waited = (scene.t - game.askedAt) * Math.min(speed, 3);
  if (b === null || waited < 6) {
    scene.lookX *= 0.9;
    scene.lookY *= 0.9;
    return;
  }
  const r = b.getBoundingClientRect();
  const st = canvas.getBoundingClientRect();
  const dx = r.left + r.width / 2 - (st.left + view.ox + 430 * view.scale);
  const dy = r.top + r.height / 2 - (st.top + 110 * view.scale);
  const d = Math.hypot(dx, dy) || 1;
  scene.lookX += (dx / d - scene.lookX) * 0.1;
  scene.lookY += (dy / d - scene.lookY) * 0.1;
  if (waited > 12) b.classList.add('nudge');
}

let last = performance.now();

function frame(now: number): void {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  scene.t += dt;
  scene.talk = scene.t < talkUntil ? 0.5 + 0.5 * Math.sin(scene.t * 19) : 0;
  const h = (scene.t - hopAt) / 0.4;
  scene.hop = h < 1 ? h : 0;
  scene.raise += (raiseTo - scene.raise) * Math.min(1, dt * 8);
  hint();
  stepBits(dt, scene.spoiled);
  scene.plates.forEach((p, i) => {
    const to = targets[i];
    if (to === undefined) return;
    const k = Math.min(1, dt * 7 * Math.min(speed, 3));
    p.x += (to.x - p.x) * k;
    p.y += (to.y - p.y) * k;
    p.s += (to.s - p.s) * k;
  });

  const dpr = canvas.width / view.w;
  c.setTransform(dpr * view.scale, 0, 0, dpr * view.scale, dpr * view.ox, 0);
  const x0 = -view.ox / view.scale;
  drawKitchen(c, scene, x0 - 2, x0 + view.w / view.scale + 2);
  requestAnimationFrame(frame);
}

// ---- start ----

function intro(): void {
  counter.hidden = true;
  speak({
    sv: 'Hej! Jag heter <b>Älgot</b>. Nu lagar vi julbord!',
    en: 'Hi! My name is Älgot. Now we cook a Christmas table!',
  });
  const p = document.createElement('p');
  p.textContent = 'Älgot asks in Swedish. Hand him what he asks for.';
  const go = pair('button', 'go', 'Börja', 'Start') as HTMLButtonElement;
  go.type = 'button';
  go.id = 'start';
  go.addEventListener('click', startGame);
  panel.replaceChildren(p, go);
  panel.className = 'start';
  panel.hidden = false;
}

bubble.addEventListener('click', () => {
  voice.wake();
  voice.say(spoken);
});

let soundOn = true;
soundBtn.addEventListener('click', () => {
  soundOn = !soundOn;
  voice.setOn(soundOn);
  if (soundOn) voice.wake();
  soundBtn.textContent = soundOn ? 'Sound: on' : 'Sound: off';
  soundBtn.setAttribute('aria-pressed', String(soundOn));
});

window.addEventListener('resize', resize);
resize();
intro();
requestAnimationFrame(frame);

// For tests: what he is asking for, and where the round stands.
(window as unknown as { __kok: unknown }).__kok = {
  state: () => ({
    phase: game.phase,
    dish: game.menu[game.di]?.id ?? null,
    ask: game.ask,
    left: game.left,
    shelf: game.shelf,
    slots: game.slots,
    done: game.results.map((r) => dishName(r.dish, r.wrong)),
    missed: [...game.missed],
  }),
};
