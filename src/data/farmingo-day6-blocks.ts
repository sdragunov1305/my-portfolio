import type { VlogBodyBlock } from "@/data/vlog-types";

/** Farmingo — day 6: from night fights to rent, vegetables that walk at night. Media lives in public/devlogs/bingo-farm/. */
const D = "/devlogs/bingo-farm";

export const farmingoDay6Media = {
  cover: `${D}/day6-cover.jpg`,
  night: `${D}/day6-night.mp4`,
  nightPoster: `${D}/day6-night-poster.jpg`,
  drawing: `${D}/day6-drawing.jpg`,
} as const;

export const farmingoDay6Blocks: VlogBodyBlock[] = [
  {
    type: "p",
    text: "Yesterday I started with a battle game and finished with a farm that has no fights at all: just a crow who wants rent, and vegetables that only pretend to be vegetables. Here is the whole day, including the part I threw away.",
  },
  { type: "h2", text: "A battle game that lasted a few hours" },
  {
    type: "p",
    text: "I've been enjoying Peglin, so I built a version where the harvest is your attack and crows walk towards you. It worked, and it was less interesting than what I already had. I dropped it the same day.",
  },
  { type: "h2", text: "Back to the farm: fixing day one" },
  {
    type: "p",
    text: "The last post ended with players leaving on the first day. Then friends sent their notes on the same build: too much at once, unclear cards, and fights that happen somewhere you aren't looking. So I worked through the list:",
  },
  {
    type: "ol",
    items: [
      "The night went from about 30 seconds to under 10.",
      "Click an empty bed and the seeds open right there. No more trips to a shop panel.",
      "Upgrades now belong to the crops, and each crop teaches its critter something: a sharper carrot, a thicker cabbage.",
      "Every bed shows which ball is coming tonight.",
    ],
  },
  {
    type: "p",
    text: "Then I let bots play it, 100 seasons for each playing style. A bot that planted at random was beating the first three Crow Kings every single time. After a balance pass it beats the first one 69 times out of 100 and the third 45 times. These fixes live in my own build and aren't in the public one yet.",
  },
  { type: "h2", text: "The question I had been avoiding" },
  {
    type: "p",
    text: "Is this a game about fighting, or about earning money and making friends? In my build you plant, and then you watch a fight you can't touch. The interesting decisions were all in the field, so I tried removing the fight.",
  },
  {
    type: "p",
    text: "Cat God Ranch helped me see the shape of it. You pick an animal, chance decides where it stands, neighbours pay each other, and the tribute keeps growing. It also taught me what to avoid: after three runs I was still misreading one of its icons. My cards now say in plain words what they pay.",
  },
  { type: "h2", text: "Rent instead of raids" },
  {
    type: "p",
    text: "By the evening there was a small browser prototype with one short loop:",
  },
  {
    type: "ol",
    items: [
      "Your vegetables wake up on random beds of a 5×5 field.",
      "You may move one of them. A carrot wants other carrots nearby, a mushroom wants to be left alone.",
      "You collect coins from the neighbours, plus extra for every full line of five.",
      "In the evening you choose one new vegetable out of three.",
      "Every five days the Crow King comes for the rent, and it's higher each time.",
    ],
  },
  {
    type: "p",
    text: "That single move is what makes it a game. I ran each bot 500 times. One that picks at random and never moves anything pays all seven rents in about 1% of runs. Give the same random bot its daily move and it gets there in 21%. A bot that plans both wins 73%.",
  },
  {
    type: "p",
    text: "The critters stayed, but they don't fight any more. Three carrots in a row and a hamster moves in, and from then on every carrot pays more.",
  },
  { type: "h2", text: "Why would a carrot change beds overnight?" },
  {
    type: "p",
    text: "One thing felt wrong, though. Animals can wander around a ranch, but a carrot is planted. Why is it somewhere else every morning?",
  },
  {
    type: "p",
    text: "Because at night, when nobody is looking, it goes for a walk. The screen gets dark, the vegetables grow eyes and legs, stroll around, and sit down wherever they like. At dawn they freeze and act normal. At first I left the faces on during the day too, but hiding them is much better. Now they have a secret.",
  },
  {
    type: "video",
    src: farmingoDay6Media.night,
    poster: farmingoDay6Media.nightPoster,
    caption: "One move, one night, one innocent morning. The field is staged for the clip.",
  },
  { type: "h2", text: "Small rules that came out of playing" },
  {
    type: "ol",
    items: [
      "Two currencies. Coins only pay the rent, tickets only buy bonuses. You earn tickets for paying rent, for a day with a full line, and for turning newcomers away.",
      "A run starts with one vegetable instead of five, so the rules arrive one at a time.",
      "A weed that eats its weakest neighbour for good. It's how you get rid of a mushroom you regret.",
      "The weed used to eat every evening, and the careful bot dropped from 89 wins to 36. Now it naps for two days after a meal.",
      "The bingo balls are gone from the field. They looked busy and decided nothing.",
    ],
  },
  { type: "h2", text: "Meanwhile, in the public build" },
  {
    type: "p",
    text: "The counter for the old English version now says 11 loads, 6 starts and 1 person who reached day two. Some of those may be me, and it's still far too few. The new prototype isn't public yet. When it is, I'll watch the same number.",
  },
  { type: "h2", text: "Then I took out the pencils" },
  {
    type: "p",
    text: "The day ended on paper. I drew a cocky eggplant, a carrot with crossed arms and a bingo ball between them, all in red shoes. The eyes are separate bits of paper stuck on top.",
  },
  { type: "h2", text: "Where this leaves Farmingo" },
  {
    type: "p",
    text: "For now I'm staying with rent, friends and night walks. One question is still open, and I drew it myself: there's a ball in the picture and none in the game. Maybe he should come back as one of the residents.",
  },
  {
    type: "figure",
    src: farmingoDay6Media.drawing,
    alt: "Coloured pencil drawing of a purple eggplant with a raised fist, a blue bingo ball with the number 7 and a carrot with crossed arms, standing on scribbled soil above the handwritten title Farmingo 1.0",
    caption: "Farmingo 1.0. Coloured pencils on paper.",
  },
];
