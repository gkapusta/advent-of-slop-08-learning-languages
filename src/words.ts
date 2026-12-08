// The vocabulary. `stem` is the form a word takes at the front of a compound:
// grädde -> gräddsås, skinka -> skinkmacka, senap -> senapssill.
export interface Item {
  id: string;
  sv: string;
  en: string;
  stem: string;
}

export const ITEMS: Item[] = [
  { id: 'kott', sv: 'kött', en: 'meat', stem: 'kött' },
  { id: 'lok', sv: 'lök', en: 'onion', stem: 'lök' },
  { id: 'agg', sv: 'ägg', en: 'egg', stem: 'ägg' },
  { id: 'potatis', sv: 'potatis', en: 'potato', stem: 'potatis' },
  { id: 'ansjovis', sv: 'ansjovis', en: 'sprats', stem: 'ansjovis' },
  { id: 'gradde', sv: 'grädde', en: 'cream', stem: 'grädd' },
  { id: 'mjol', sv: 'mjöl', en: 'flour', stem: 'mjöl' },
  { id: 'saffran', sv: 'saffran', en: 'saffron', stem: 'saffrans' },
  { id: 'russin', sv: 'russin', en: 'raisins', stem: 'russin' },
  { id: 'ris', sv: 'ris', en: 'rice', stem: 'ris' },
  { id: 'mjolk', sv: 'mjölk', en: 'milk', stem: 'mjölk' },
  { id: 'kanel', sv: 'kanel', en: 'cinnamon', stem: 'kanel' },
  { id: 'sill', sv: 'sill', en: 'herring', stem: 'sill' },
  { id: 'senap', sv: 'senap', en: 'mustard', stem: 'senaps' },
  { id: 'dill', sv: 'dill', en: 'dill', stem: 'dill' },
  { id: 'smor', sv: 'smör', en: 'butter', stem: 'smör' },
  { id: 'socker', sv: 'socker', en: 'sugar', stem: 'socker' },
  { id: 'skinka', sv: 'skinka', en: 'ham', stem: 'skink' },
  { id: 'lax', sv: 'lax', en: 'salmon', stem: 'lax' },
  { id: 'salt', sv: 'salt', en: 'salt', stem: 'salt' },
  // Never asked for. They are on the counter to be picked by mistake.
  { id: 'glass', sv: 'glass', en: 'ice cream', stem: 'glass' },
  { id: 'banan', sv: 'banan', en: 'banana', stem: 'banan' },
  { id: 'kaffe', sv: 'kaffe', en: 'coffee', stem: 'kaffe' },
  { id: 'ost', sv: 'ost', en: 'cheese', stem: 'ost' },
];

export const EXTRAS = ['glass', 'banan', 'kaffe', 'ost'];

const byId = new Map(ITEMS.map((i) => [i.id, i]));

export function item(id: string): Item {
  const it = byId.get(id);
  if (it === undefined) throw new Error(`Unknown item ${id}`);
  return it;
}

// A dish name is pre + head. What goes in by mistake is glued in front of the head.
export interface Dish {
  id: string;
  pre: string;
  head: string;
  enPre: string;
  enHead: string;
  needs: [string, string, string];
}

export const DISHES: Dish[] = [
  { id: 'kottbullar', pre: '', head: 'köttbullar', enPre: '', enHead: 'meatballs', needs: ['kott', 'lok', 'agg'] },
  {
    id: 'jansson',
    pre: 'Janssons ',
    head: 'frestelse',
    enPre: 'Jansson’s ',
    enHead: 'temptation',
    needs: ['potatis', 'ansjovis', 'gradde'],
  },
  {
    id: 'lussekatter',
    pre: '',
    head: 'lussekatter',
    enPre: '',
    enHead: 'saffron buns',
    needs: ['mjol', 'saffran', 'russin'],
  },
  {
    id: 'risgrynsgrot',
    pre: '',
    head: 'risgrynsgröt',
    enPre: '',
    enHead: 'rice porridge',
    needs: ['ris', 'mjolk', 'kanel'],
  },
  {
    id: 'senapssill',
    pre: '',
    head: 'senapssill',
    enPre: '',
    enHead: 'mustard herring',
    needs: ['sill', 'senap', 'dill'],
  },
  {
    id: 'kanelbullar',
    pre: '',
    head: 'kanelbullar',
    enPre: '',
    enHead: 'cinnamon buns',
    needs: ['smor', 'socker', 'kanel'],
  },
  { id: 'julskinka', pre: '', head: 'julskinka', enPre: '', enHead: 'Christmas ham', needs: ['skinka', 'senap', 'agg'] },
  { id: 'gravadlax', pre: 'gravad ', head: 'lax', enPre: 'cured ', enHead: 'salmon', needs: ['lax', 'salt', 'dill'] },
];

// Swedish never writes three of the same letter in a row: glass + senapssill = glassenapssill.
function glue(parts: string[]): string {
  return parts.join('').replace(/(.)\1\1/g, '$1$1');
}

export function dishName(d: Dish, wrong: string[]): string {
  return d.pre + glue([...wrong.map((id) => item(id).stem), d.head]);
}

export function dishGloss(d: Dish, wrong: string[]): string {
  return d.enPre + [...wrong.map((id) => item(id).en), d.enHead].join(' ');
}

export interface Line {
  sv: string;
  en: string;
}

// `{w}` is the word being asked for. It is left out of the English on purpose.
export const ASK: Line[] = [
  { sv: 'Ge mig {w}!', en: 'Give me …!' },
  { sv: 'Jag behöver {w}!', en: 'I need …!' },
  { sv: '{W}, tack!', en: '…, please!' },
  { sv: 'Har du {w}?', en: 'Do you have …?' },
  { sv: 'Nu vill jag ha {w}!', en: 'Now I want …!' },
];

export const RIGHT: Line[] = [
  { sv: 'Bra!', en: 'Good!' },
  { sv: 'Precis!', en: 'Exactly!' },
  { sv: 'Tack!', en: 'Thanks!' },
  { sv: 'Mums!', en: 'Yum!' },
  { sv: 'Perfekt!', en: 'Perfect!' },
  { sv: 'Jättebra!', en: 'Very good!' },
  { sv: 'Toppen!', en: 'Great!' },
  { sv: 'Just det!', en: 'That’s right!' },
];

export const SHRUG: Line[] = [
  { sv: 'Äsch, det duger.', en: 'Oh well, it will do.' },
  { sv: 'Strunt samma.', en: 'Never mind.' },
  { sv: 'Det blir bra ändå.', en: 'It will be fine anyway.' },
  { sv: 'Ingen fara.', en: 'No worries.' },
  { sv: 'Det går bra.', en: 'That works.' },
];
