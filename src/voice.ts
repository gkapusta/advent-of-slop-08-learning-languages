// Älgot's voice (the browser's Swedish voice, when the device has one) and a few kitchen sounds.
let on = true;
let voice: SpeechSynthesisVoice | null = null;
let ac: AudioContext | null = null;

const synth: SpeechSynthesis | null = 'speechSynthesis' in window ? window.speechSynthesis : null;

// A device can have several Swedish voices of very different quality. Take the best one.
function quality(v: SpeechSynthesisVoice): number {
  const n = v.name.toLowerCase();
  let q = 0;
  if (n.includes('premium')) q += 40;
  else if (n.includes('enhanced')) q += 30;
  if (/natural|neural|online|siri|google/.test(n)) q += 20;
  // The robotic novelty voices that macOS and iOS list for every language.
  if (/^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/.test(n)) q -= 30;
  return q;
}

function findVoice(): void {
  if (synth === null) return;
  const swedish = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith('sv'));
  voice = swedish.sort((a, b) => quality(b) - quality(a))[0] ?? null;
}

findVoice();
synth?.addEventListener('voiceschanged', findVoice);

export function setOn(v: boolean): void {
  on = v;
  if (!v) synth?.cancel();
}

// Call from a click, so the browser lets the page make sound.
export function wake(): void {
  if (ac === null) {
    try {
      ac = new AudioContext();
    } catch {
      ac = null;
    }
  }
  void ac?.resume();
}

export function say(text: string): void {
  if (!on || synth === null || voice === null) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.9;
  synth.speak(u);
}

function tone(freq: number, to: number, at: number, len: number, type: OscillatorType, vol: number): void {
  if (!on || ac === null) return;
  const t = ac.currentTime + at;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + len + 0.05);
}

export function plop(): void {
  tone(520, 140, 0, 0.16, 'sine', 0.16);
}

export function ding(): void {
  tone(880, 880, 0, 0.18, 'triangle', 0.09);
  tone(1320, 1320, 0.09, 0.3, 'triangle', 0.09);
}

export function oops(): void {
  tone(300, 150, 0, 0.3, 'sawtooth', 0.05);
}

export function served(good: boolean): void {
  const notes = good ? [523, 659, 784, 1047] : [523, 494, 440, 311];
  notes.forEach((f, i) => tone(f, f, i * 0.11, 0.24, 'triangle', 0.08));
}
