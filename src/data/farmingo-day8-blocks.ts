import type { VlogBodyBlock } from "@/data/vlog-types";

/** Farmingo — day 8: the story moves in, four ranches, a menu that wakes up, outfits, a robot looking for UI mistakes. Media lives in public/devlogs/bingo-farm/. */
const D = "/devlogs/bingo-farm";

export const farmingoDay8Media = {
  cover: `${D}/day8-cover.jpg`,
  village: `${D}/day8-village.mp4`,
  villagePoster: `${D}/day8-village-poster.jpg`,
  pond: `${D}/day8-pond.jpg`,
  outfits: `${D}/day8-outfits.jpg`,
} as const;

export const farmingoDay8Blocks: VlogBodyBlock[] = [
  {
    type: "p",
    text: "They put up a scarecrow to scare the crows. All of them flew away except one, with a pink bow. Her name is Clara. Her father is the Crow King, and he is the one who comes for the rent. Until now Farmingo was a game about vegetables that move at night. Today it became a game about these two.",
  },
  { type: "h2", text: "The village wakes up" },
  {
    type: "p",
    text: "The level menu used to be a row of cards with padlocks. Now it's one big picture. Everything you haven't reached yet sleeps under sacks and fog. Finish a level and one thing wakes up: a wheelbarrow, a well, a boat. Finish the whole place and the lanterns and garlands come on.",
  },
  {
    type: "video",
    src: farmingoDay8Media.village,
    poster: farmingoDay8Media.villagePoster,
    caption: "The whole village waking up, sped up for the video.",
  },
  {
    type: "p",
    text: "The trick is simple. There are two AI-made pictures of the same village, one awake and one asleep, and they match almost to the pixel. The game puts one on top of the other and lets the light one through, piece by piece. The code is made with AI tools too.",
  },
  { type: "h2", text: "One farm became four" },
  {
    type: "p",
    text: "The King owns a home farm, a greenhouse, a forest and a pond. Each one keeps its own vegetables and its own ground, and the next place opens when the last one is planted. Eleven new residents moved in. These four cause the most trouble:",
  },
  {
    type: "ol",
    items: [
      "The mystery seed. It pays nothing for two days, then it grows into anyone, even somebody rare.",
      "The flytrap. It eats a carrot, a clover or a crow next to it and pays more forever.",
      "The fly agaric. Ten coins a day, but every third evening it kills its two weakest neighbours.",
      "The iris. It pays one coin and protects everybody around it from the other two.",
    ],
  },
  {
    type: "figure",
    src: farmingoDay8Media.pond,
    alt: "Farmingo pond ranch: lotuses, a mystery seed, an iris, a fly agaric and a scarecrow on small islands in the water",
    caption: "The pond. The lotus pays more next to water. (Staged farm, panels hidden.)",
  },
  { type: "h2", text: "The first level was too long" },
  {
    type: "p",
    text: "I wanted one long first level that teaches everything slowly instead of several tiny ones. I made it 22 days, and it was too much. So I looked at how Cat God Ranch splits a level into stages, each with its own goal. Now it's 15 days with three rents, and after each one something opens: more beds, then the whole field, then clothes.",
  },
  {
    type: "p",
    text: "One more thing came from the itch numbers. A player from Japan got to day five without moving a single vegetable. So they never saw the main idea of the game. In the new first level, on day three the collect button simply waits until you move somebody.",
  },
  { type: "h2", text: "He needs something to wear" },
  {
    type: "p",
    text: "The scarecrow starts with nothing. After each level you pick one of three things for him or for Clara, and there are 74 of them now. He stands on a pole, so he only ever needs one shoe.",
  },
  {
    type: "figure",
    src: farmingoDay8Media.outfits,
    alt: "Nine outfits for the scarecrow: plain, pirate, cook, cowboy, bee, wizard, sailor, winter sweater, knight",
    caption: "Which one would you wear to meet the King's daughter?",
  },
  { type: "h2", text: "A robot looks for my mistakes" },
  {
    type: "p",
    text: "With so many new screens things started to overlap. In one place the vegetable's description was hiding under the buttons. So a small robot played the game from start to finish ten times and checked every screen for covered text. It found windows that didn't fit, cakes under a button and cut captions.",
  },
  {
    type: "p",
    text: "But a robot doesn't know when something is unclear. I found that part by playing. In one level you have to find a lost thing, and nothing told me where to look. And an extra move I had bought didn't work in the forest, because every ranch kept its own bonuses. Now there's a task card at the start, and bonuses work everywhere.",
  },
  { type: "h2", text: "Next" },
  {
    type: "p",
    text: "This version isn't on itch yet. There you can still play the old pixel one: fat-snail-games.itch.io/farmingo. The opening scene has to be redrawn first: the scarecrow there still has his old face.",
  },
  {
    type: "p",
    text: "And one sack in the middle of the village stays closed for a long time. Clara won't say what's under it. What do you think it is?",
  },
];
