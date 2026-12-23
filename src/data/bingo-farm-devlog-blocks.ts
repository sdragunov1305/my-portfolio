import type { VlogBodyBlock } from "@/data/vlog-types";

/** Bingo Farm — one-day prototype devlog. Media lives in public/devlogs/bingo-farm/. */
const D = "/devlogs/bingo-farm";

export const bingoFarmMedia = {
  cover: `${D}/cover.jpg`,
  evolution: `${D}/evolution.gif`,
  combo: `${D}/combo.gif`,
  night: `${D}/night.gif`,
  morning: `${D}/morning.gif`,
  houses: `${D}/houses.gif`,
} as const;

export const bingoFarmDevlogBlocks: VlogBodyBlock[] = [
  {
    type: "p",
    text: "One day, 14 versions. Between 10 am and midnight a Godot prototype went from a table of text to a farm where crops turn into fighters, crows steal the harvest at night and odd little miracles keep happening on the field.",
  },
  {
    type: "figure",
    src: bingoFarmMedia.evolution,
    alt: "Slideshow of the prototype from v1 to v14",
    caption: "v1 at 10:19 → v14 at 23:24.",
  },
  { type: "h2", text: "Where the game is now (v14)" },
  {
    type: "p",
    text: "A bingo drum drops weather balls on a 5×5 field every night. Three ripe crops of one kind side by side — in a line or a corner — morph into a critter that runs to the battle lane. Four or five make a stronger one.",
  },
  {
    type: "figure",
    src: bingoFarmMedia.combo,
    alt: "Watering closes a corner of carrots and a hamster appears; the Magician Rabbit swaps beds and a rabbit appears",
    caption: "Water the carrot — the corner of three morphs into a hamster. Then the “Magician Rabbit” miracle swaps two beds and completes a cabbage combo.",
  },
  {
    type: "figure",
    src: bingoFarmMedia.night,
    alt: "Night: weather balls fall, miracles trigger, crows land on beds and fight the critters",
    caption: "Night: weather balls, miracles in between, then crows land on the marked beds and fight.",
  },
  {
    type: "figure",
    src: bingoFarmMedia.morning,
    alt: "Morning: coins fly out of the beds, Treasure miracle",
    caption: "Every morning each growing plant pays one coin. Plus one morning miracle — here, “Treasure”.",
  },
  {
    type: "figure",
    src: bingoFarmMedia.houses,
    alt: "Building a house part by part and painting it for the hamster",
    caption: "Coins build houses part by part — foundation, walls, roof, flag. The paint colour picks which critter gets the bonus.",
  },
  { type: "h2", text: "How it got here" },
  {
    type: "ol",
    items: [
      "v1–v4 — text-only prototype: bingo lines pay coins, then rent, a seed shop and seed packs.",
      "v5–v6 — lines summon an army; enemies are geometric shapes; first art generated with FLUX in ComfyUI.",
      "v7 — one screen instead of several, with a separate morning for seed packs; crows replace shapes; visible hits; first phone build.",
      "v8 — fighting boredom: run-long quirks, pick 4 of 6 balls, bingo celebration, day and night art.",
      "v9–v10 — no fights; triples summon helpers; a fair with customers ordering crops.",
      "v11 — fights are back: crows pick beds in the morning, land on them at night, critters can die. Triples morph on their own.",
      "v12 — calm start, 3-seed packs and a joker. First-season losses fell from 48% to 12% in bot tests.",
      "v13 — packs gone: buy seeds, earn coins from planted crops, spend them on houses.",
      "v14 — corner combos, bigger combos, eight miracles morning and night.",
    ],
  },
  {
    type: "figure",
    src: `${D}/v10.jpg`,
    alt: "Customers with order bubbles from v10",
    caption: "Cut: customers with order bubbles (v10) — one system too many on top of the beds.",
  },
  { type: "h2", text: "What got cut and why" },
  {
    type: "ol",
    items: [
      "Several screens (like Sticky Business) — one screen plus a separate morning reads better.",
      "A version without fights (v9) — the roguelike stayed, the tension left.",
      "Customers (v10) — too complex.",
      "Seed packs (v4–v12) — unclear what is inside or why to choose. Replaced by buying seeds with coins.",
    ],
  },
  { type: "h2", text: "Open questions" },
  {
    type: "ol",
    items: [
      "Coins have nowhere to go: the test bot ends a run with about 840 unspent.",
      "Miracles are only good ones. Without bad ones (a bug that eats a row) surprise becomes a free gift.",
      "Season one is too easy now that corners and miracles give a fighter in the first days.",
      "Everything above was checked by a bot over 100–120 runs, not by people yet.",
    ],
  },
];
