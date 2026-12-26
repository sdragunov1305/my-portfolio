import type { VlogBodyBlock } from "@/data/vlog-types";

/** Farmingo (ex Bingo Farm) — days 3–5: first public playtest. Media lives in public/devlogs/bingo-farm/. */
const D = "/devlogs/bingo-farm";

export const farmingoDay3Media = {
  cover: `${D}/day3-cover.jpg`,
  start: `${D}/day3-start.jpg`,
  gameplay: `${D}/day3-gameplay.mp4`,
  report: `${D}/day3-report.jpg`,
  village: `${D}/day3-village.jpg`,
  ab: `${D}/day3-ab.jpg`,
} as const;

export const farmingoDay3Blocks: VlogBodyBlock[] = [
  {
    type: "p",
    text: "In three days the prototype got a real name, a browser build anyone can open, and its first visitors. On the first evening I could measure, four people pressed Start and none of them reached the second morning. This post is about how I got there and what I'm changing.",
  },
  { type: "h2", text: "Bingo Farm is now Farmingo" },
  {
    type: "p",
    text: "Bingo Farm was a working title that described the game and nothing else. Farmingo is farming plus bingo in one word, and it's the name the game will carry on Steam. The store page is being filled in and isn't public yet.",
  },
  { type: "h2", text: "Getting it ready for strangers" },
  {
    type: "p",
    text: "Until now only I had to understand the screen. For a playtest I went through everything that needed me standing next to it:",
  },
  {
    type: "ol",
    items: [
      "The text log is gone. A panel now lists the combos you can make and how close you are to each one.",
      "Bed signs are twice as big, and the numbers on the balls are readable.",
      "You start with a 3×3 field, carrots and cabbages. Fill it and the whole 5×5 farm opens, with new seeds and critters.",
      "Crows got tougher. They used to be decoration; now they steal crops and peck your fighters.",
      "A season is 12 days and ends with a report: what you grew, what was stolen, who levelled up.",
      "After the report you build your first house in the village, which helps in every later season.",
    ],
  },
  {
    type: "video",
    src: farmingoDay3Media.gameplay,
    poster: farmingoDay3Media.start,
    caption: "18 seconds of Farmingo: a combo, the field opening, and the night raid.",
  },
  {
    type: "figure",
    src: farmingoDay3Media.report,
    alt: "Season report with crops harvested, coins, stolen crops, crows knocked down and the surviving army",
    caption: "The season report. (Staged with sample numbers for the screenshot.)",
  },
  {
    type: "figure",
    src: farmingoDay3Media.village,
    alt: "Village screen with four buildings to choose from and four locked plots",
    caption: "The village from day two of this diary, now playable with four buildings. The houses are still placeholders.",
  },
  { type: "h2", text: "Where the players came from" },
  {
    type: "p",
    text: "The game runs in the browser, so I expected sharing a link to be the easy part. Social posts mostly brought phones: 13 of the first 17 visits I could see on the Russian page were mobile, and this is a mouse game for a wide screen. My post on X had 12 views after almost three hours.",
  },
  {
    type: "p",
    text: "Reddit was different. I posted in r/playmygame and r/godot from a small account, and by midnight half of all counted visits came from there.",
  },
  {
    type: "p",
    text: "One technical trap for anyone shipping a Godot web build: it refuses to start on a plain http address. I opened my own link on a phone and got a red error box instead of a farm. The whole site now forces https.",
  },
  { type: "h2", text: "The numbers" },
  {
    type: "p",
    text: "I added a small counter that records which steps of the game are reached. This is the English build after its first evening and night:",
  },
  {
    type: "ol",
    items: [
      "Opened the game: 9",
      "Finished loading: 8",
      "Pressed Start: 4",
      "Opened the full field: 1",
      "Reached day 2: 0",
    ],
  },
  {
    type: "p",
    text: "It's a tiny sample, and some of those visits may be mine. Still, loading isn't the problem, and neither is anything I built for the end of the season. Everyone the counter saw left during day one.",
  },
  {
    type: "p",
    text: "The survey tells a nicer story. Two people played a full season before the counter could see them, rated the fun 5 and 4 out of 5, and would wishlist the game. But the people who quit early rarely fill in a survey, so I trust the counter more. The one complaint in it was useful: the weather balls are confusing.",
  },
  { type: "h2", text: "A graveyard detour" },
  {
    type: "p",
    text: "Someone suggested turning the farm into a necromancer's graveyard: graves instead of beds, skeletons instead of hamsters. The rules would fit almost unchanged, so I mocked it up under the name Coffingo and asked people to choose.",
  },
  {
    type: "figure",
    src: farmingoDay3Media.ab,
    alt: "Two concept banners: A is Farmingo, a cosy farm; B is Coffingo, a spooky graveyard",
    caption: "A or B? Both are AI-generated concept images with my titles on top, not screenshots of the game.",
  },
  {
    type: "p",
    text: "There aren't enough votes yet to say anything. For now the farm stays.",
  },
  { type: "h2", text: "Next: fix the first day" },
  {
    type: "ol",
    items: [
      "Make the End day button glow once you're out of seeds and water.",
      "Cut the first night from about 30 seconds to about 10.",
      "Replace the opening wall of text with one sentence.",
      "Count the first seed, the first fighter and the first End day click, to see exactly where people stop.",
    ],
  },
  {
    type: "p",
    text: "If you have a PC and 15 minutes, the current build is at fat-snail.com/playtest. If you quit on day one, I'd especially like to know why.",
  },
];
