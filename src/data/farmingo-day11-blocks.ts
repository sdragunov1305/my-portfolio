import type { VlogBodyBlock } from "@/data/vlog-types";

/** Farmingo — day 11: free web demo, flytrap eats flies, hidden daily total, fewer tickets, honest loss screen. Media lives in public/devlogs/bingo-farm/. */
const D = "/devlogs/bingo-farm";

export const farmingoDay11Media = {
  cover: `${D}/day11-cover.jpg`,
  prices: `${D}/day11-prices.jpg`,
  loss: `${D}/day11-loss.jpg`,
} as const;

export const farmingoDay11Blocks: VlogBodyBlock[] = [
  { type: "p", text: "There is a free demo in your browser now: five levels, two places, nothing to install. I played the game on my phone and wrote down everything that annoyed me. It was a long list." },
  { type: "h2", text: "The flytrap eats flies" },
  { type: "p", text: "It used to eat the vegetable next to it. I looked at my own game and couldn't tell what that had to do with a flytrap. Now a sweet neighbour, like a strawberry or a pumpkin, attracts a fly. The flytrap catches it and pays 3 coins more for good. The Hungry Weed still eats its neighbours. Somebody has to." },
  {
    type: "figure",
    src: farmingoDay11Media.cover,
    alt: "A flytrap with a counter of two caught flies, next to a strawberry with a fly sitting on it",
    caption: "A fly has found the strawberry. The flytrap has already caught two. (Staged farm, panels hidden.)",
  },
  { type: "h2", text: "I hid the answer" },
  { type: "p", text: "The Collect button used to show how much you would get. So you moved a carrot, looked at the number and moved it back. That isn't farming, that's a calculator. Now you press first. The prices jump out above everyone's heads and the coins fly to your purse." },
  {
    type: "figure",
    src: farmingoDay11Media.prices,
    alt: "The farm during collecting: price tags float above the vegetables and coins fly towards the counter on the left",
    caption: "First you press, then you find out. (Staged farm.)",
  },
  { type: "h2", text: "Too rich for the badger" },
  { type: "p", text: "I always had enough tickets to buy whatever I wanted in the badger's shop. Now there are fewer, and you have to choose." },
  { type: "h2", text: "The crow stopped being polite" },
  { type: "p", text: "When you lost, the game told you it was only a rehearsal. Now it says you lost the rent. Clara still gives you a second chance." },
  {
    type: "figure",
    src: farmingoDay11Media.loss,
    alt: "The Crow King next to a card that says You lost the rent, with Clara's second chance below",
    caption: "Forty-five coins short. He is not sorry. (Staged.)",
  },
  { type: "h2", text: "Small but important" },
  { type: "p", text: "Vegetables who sleep in the house now stay there at night. Before, they ran outside with everyone else." },
  { type: "p", text: "Pictures and code are still made with AI tools." },
  { type: "p", text: "Play it here: fat-snail.com/playtest. Then tell me who ate whom." },
];
