import type { VlogBodyBlock } from "@/data/vlog-types";

/** Farmingo — day 7: the game goes live on itch, first feedback, a tutorial made in an hour. Media lives in public/devlogs/bingo-farm/. */
const D = "/devlogs/bingo-farm";

export const farmingoDay7Media = {
  cover: `${D}/day7-cover.jpg`,
  house: `${D}/day7-house.jpg`,
  beforeAfter: `${D}/day7-before-after.mp4`,
  beforeAfterPoster: `${D}/day7-before-after-poster.jpg`,
  comic: `${D}/day7-comic.mp4`,
  comicPoster: `${D}/day7-comic-poster.jpg`,
} as const;

export const farmingoDay7Blocks: VlogBodyBlock[] = [
  {
    type: "p",
    text: "Farmingo is on itch now. It's free, it runs in the browser, and you can find it at fat-snail-games.itch.io/farmingo. I put it online in the afternoon, and by six o'clock the beginning was already different, because somebody told me the truth about it.",
  },
  { type: "h2", text: "What went online" },
  {
    type: "p",
    text: "It's the rent game from the last post, now with pixel graphics. By day they are normal vegetables. At night they walk around and wake up in the wrong beds. You take one new vegetable every evening and pay the Crow King every five days. The pixel pictures and the code are made with AI tools for now. The page says so too.",
  },
  { type: "h2", text: "\"I came to play, not to read\"" },
  {
    type: "p",
    text: "I shared the link in my Telegram channel. One of the first replies said that without a tutorial nothing makes sense. I answered: switch it to Russian and read. He did. He still had no idea what to do, and he added that he came to play, not to read.",
  },
  {
    type: "p",
    text: "I had already started typing \"give the game a small chance\". But he had given it a chance, and the game wasted it on two boxes of rules and a question: who moves in first? How would he know? He hadn't seen a single coin yet.",
  },
  { type: "h2", text: "The first minute, again" },
  {
    type: "p",
    text: "So I set one rule: no questions before the first night. That message came at 16:59, and at 17:58 the new version was on itch.",
  },
  {
    type: "video",
    src: farmingoDay7Media.beforeAfter,
    poster: farmingoDay7Media.beforeAfterPoster,
    caption: "First the old start: rules, then a question. Then the new one.",
  },
  {
    type: "ol",
    items: [
      "A carrot is already growing. The only thing to do is collect its coin.",
      "The coin lands in the rent bar, and one line says how much to save and by when.",
      "Night comes, a second carrot arrives, and both go for a walk.",
      "In the morning they stand side by side and give four coins instead of one. Nobody explains neighbours. You just see it.",
      "Only then comes the first choice: who moves in next.",
    ],
  },
  {
    type: "p",
    text: "Moving vegetables waits until day three. The hint shows up only when a move really pays, and it says how much. Until then the extra buttons are hidden.",
  },
  { type: "h2", text: "Where does number 26 live?" },
  {
    type: "p",
    text: "There are 25 beds and a new vegetable every evening. Late in a long run I noticed that the field was full and somebody was simply missing. Now those who don't get a bed live in the house. Drag one onto a bed and they swap places.",
  },
  {
    type: "figure",
    src: farmingoDay7Media.house,
    alt: "Farmingo field with all 25 beds taken and three more vegetables, a mushroom, a clover and rice, waiting in the house on the right",
    caption: "A full farm. The mushroom likes it in the house: it's quiet there, so it pays five coins. (Staged for the screenshot.)",
  },
  { type: "h2", text: "Smaller things" },
  {
    type: "ol",
    items: [
      "Three alike in a row now shout BINGO letter by letter before the new friend appears.",
      "At night everybody was walking half a bed too far up and to the left, then jumping into place at dawn. Fixed.",
    ],
  },
  { type: "h2", text: "A second face" },
  {
    type: "p",
    text: "In between I tried the same game in a comic style. The rules are identical, but now you can see the joke: by day the vegetables sleep in their beds with their eyes closed. At night they wake up one by one, pull their arms out of the soil, push themselves up and walk off.",
  },
  {
    type: "video",
    src: farmingoDay7Media.comic,
    poster: farmingoDay7Media.comicPoster,
    caption: "The comic build: one evening, one night, one morning. (Staged farm.)",
  },
  {
    type: "p",
    text: "The bodies are AI-made pictures. The walking isn't: arms, legs and red shoes move like a paper puppet, so a carrot stays the same carrot in every frame. This version isn't public. The pixel one stays on itch for now, because if I swap the graphics today, I won't know what changed the numbers. Which one would you rather play?",
  },
  { type: "h2", text: "The numbers so far" },
  {
    type: "p",
    text: "This is the counter at four in the afternoon, before the social posts and before the tutorial. Some of these visits may be mine.",
  },
  {
    type: "ol",
    items: ["Loaded the game: 7", "Started a run: 5", "Reached day 2: 5", "Moved a vegetable: 3", "Reached day 3: 3", "Won: 1"],
  },
  {
    type: "p",
    text: "It's too few people to prove anything. But two out of five never moved a vegetable, which fits what I was told in the chat. From now on I'm watching one number: how many people who start get to day three.",
  },
  { type: "h2", text: "Next" },
  {
    type: "p",
    text: "I'm leaving the rules alone until more people have played, otherwise I won't know what changed the numbers. If you try it, tell me the day you got bored and the vegetable that drives you mad. For me it's still the mushroom.",
  },
];
