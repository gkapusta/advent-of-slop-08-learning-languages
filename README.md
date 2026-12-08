# Ge mig sill!

Day 8 of [Advent of AI Slop](https://advent-of-slop.quesma.com): "Learning languages".

Live: https://gkapusta.github.io/advent-of-slop-08-learning-languages/

![Älgot the moose has made ice cream meatballs](public/preview.png)

Swedish kitchen words, taught by Älgot, a moose who cooks the julbord (the Christmas table). The title means "Give
me herring!".

Älgot asks for an ingredient in Swedish. Eight things are on the counter, with no names on them. Hand him one.

- Right: it goes in the pot, and its name and meaning appear on the counter.
- Wrong: he tells you what you handed him ("Nej, det är glass!"), shows which one he meant, and cooks it anyway.

Swedish glues words together, so every mistake has a proper name. Meatballs with ice cream in them are
`glassköttbullar`. Jansson's temptation with a banana is `Janssons bananfrestelse`. After six dishes the table is
served and the page lists the words that went right and the ones to practise. The next round starts with dishes
that need those words.

Small things: if you wait, Älgot looks at what he wants, and a bit later it wobbles. Click the speech bubble to
hear the line again. Click a word at the end to hear it.

## What it teaches

24 food words, 8 dish names, and about 20 short phrases of kitchen Swedish ("Ge mig …!", "Jag behöver …!",
"Bra!", "Äsch, det duger."). It also shows how compounds are built: the linking forms (`saffran` becomes
`saffrans-`, `skinka` becomes `skink-`, `grädde` becomes `grädd-`) and the rule that three of the same letter are
never written in a row (`glass` + `senapssill` = `glassenapssill`).

## Sources

No external data, pictures, sounds or fonts. The drawings are code on a canvas. The voice is the Swedish
text-to-speech voice of the browser, if the device has one. If it has several, the page takes the best one
(Premium or Enhanced before the standard one), so the accent is as good as the voices installed on the device.
Without a Swedish voice the page is silent apart from a few synthesised kitchen sounds.

The Swedish words and phrases were written by the model. No Swedish speaker has checked them.

## How it was made

- Model: Claude Fable 5.2.
- Agent: Claude Code.
- Tokens used: not recorded.

The task of the day asked for a playful app for teaching a language. The agent proposed the cook, the "he cooks
it anyway" rule and the compound names, wrote the vocabulary, the drawings and the code in one session, and tested
full rounds in headless Chrome at desktop and phone sizes.

## Development

Vite and TypeScript, no runtime dependencies.

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build
```

For testing: `?fast=6` speeds up the pauses, `?dishes=2` shortens a round.

The words are in `src/words.ts`, the ingredient drawings in `src/items.ts`, the dishes in `src/dishes.ts`, the
kitchen and the moose in `src/kitchen.ts`, the round in `src/main.ts`. Every push to `main` publishes the page on
GitHub Pages. Details for agents: [AGENTS.md](AGENTS.md).
