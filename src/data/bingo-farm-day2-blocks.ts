import type { VlogBodyBlock } from "@/data/vlog-types";

/** Bingo Farm — day 2: designing the meta. Media lives in public/devlogs/bingo-farm/. */
const D = "/devlogs/bingo-farm";

export const bingoFarmDay2Media = {
  cover: `${D}/day2-cover.jpg`,
  empty: `${D}/day2-village-empty.jpg`,
  full: `${D}/day2-village-full.jpg`,
  hours: `${D}/day2-hours.png`,
} as const;

export const bingoFarmDay2Blocks: VlogBodyBlock[] = [
  {
    type: "p",
    text: "Day one gave Bingo Farm a run: a bingo drum, a 5×5 field, crops that turn into critters and crows that raid at night. Day two was about the question every roguelite has to answer — why start the next run?",
  },
  { type: "h2", text: "Who else is out there" },
  {
    type: "p",
    text: "I went through Steam for anything close. Bingo roguelikes are having a moment (Bingo Betty, ORBIT: Bingo Roguelite), and farming roguelites are crowded too — the closest one to my game is Cropdeck, a farming deckbuilder made by a solo dev in Poland. Luck be a Landlord still sits behind the whole slot-roguelike wave. None of them grows its army out of the crops, so that is the part worth keeping loud.",
  },
  {
    type: "p",
    text: "Cropdeck's meta is level progression: clear levels, earn gems, unlock and upgrade cards. It works, but it could sit on top of any game. I wanted something that belongs to a farm.",
  },
  { type: "h2", text: "What successful idle and incremental games do" },
  {
    type: "ol",
    items: [
      "Rusty's Retirement — the farm runs itself at the bottom of your screen; progress means robots taking over chores.",
      "The Farmer Was Replaced — automation is the whole game, and players stay for weeks.",
      "Ball x Pit — an active roguelite where you build a town between runs, and the town is built with the same bouncing-ball mechanic as the runs. It topped the Idle tag in 2025.",
      "Plantera 2 — one big oak in the middle of the farm that you keep growing.",
      "Nodebuster — short sessions plus one huge skill tree; good, but already a template.",
    ],
  },
  {
    type: "p",
    text: "The takeaway: the best metas are not menus. They are a second little game that uses the same verbs as the main one.",
  },
  { type: "h2", text: "The village" },
  {
    type: "p",
    text: "So Bingo Farm gets a village between runs. At the start it is almost empty: a field, a hamster house and a sprout of the drum tree. In a run you only have carrots and hamsters, two waterings, four balls with no choice and no miracles.",
  },
  {
    type: "figure",
    src: bingoFarmDay2Media.empty,
    alt: "Empty village mock-up: field, hamster house and a sprout, the rest of the plots locked",
    caption: "Run #1. Every locked plot shows which Crow King drops its blueprint. (Mock-up — the buildings are placeholder shapes.)",
  },
  {
    type: "p",
    text: "Runs bring back grain, planks from combos and golden seeds from beaten kings. They build houses that unlock the rabbit, mole and hedgehog, a well for extra watering, a ball workshop, a miracle altar, a veterans' hut where surviving fighters retire, and a barracks for bigger squads. The in-run houses from day one are gone — coins inside a run now only buy seeds.",
  },
  {
    type: "figure",
    src: bingoFarmDay2Media.full,
    alt: "Full village mock-up with fifteen buildings, a grown drum tree and veteran critters walking around",
    caption: "The same village after about 36 runs.",
  },
  { type: "h2", text: "Simulating it" },
  {
    type: "p",
    text: "I added unlock flags to the game, had a bot play 60–80 runs at each of seven village stages, and fed the results into an economy model with building costs.",
  },
  {
    type: "figure",
    src: bingoFarmDay2Media.hours,
    alt: "Bar chart of hours of play until each village building is built",
    caption: "About 36 runs and 23–42 hours to finish the village, depending on how long a day takes to play.",
  },
  {
    type: "ol",
    items: [
      "The empty start works: with only hamsters the bot almost always dies in season three.",
      "Most buildings barely change the bot's results. The one that really matters is the barracks: with the full village and a normal squad the bot wins about 1% of runs, with one extra slot 32%, with two 67%.",
      "Runs are too long — 33 to 55 minutes — and the first win comes after roughly 23 hours. For a cosy game that is far too late.",
    ],
  },
  { type: "h2", text: "Next" },
  {
    type: "ol",
    items: [
      "Shorter runs: three seasons of eight days.",
      "An early, easier win within the first few hours.",
      "Spread the real power upgrades across the whole curve instead of saving them for the end.",
      "Give every building its own silhouette instead of the same little house.",
    ],
  },
  {
    type: "p",
    text: "All numbers come from a bot, which plays worse than a person, so real players should get there faster.",
  },
];
