import type { Metadata } from "next";
import { withBasePath } from "@/lib/asset";

// Tally form id for the playtest survey (tally.so/r/<id>). Empty = survey not live yet.
const TALLY_FORM_ID = "LD0aNG";

export const metadata: Metadata = {
  title: "Farmingo — Playtest",
  description:
    "Play the Farmingo prototype in your browser and tell us what you think: a cozy roguelite where a bingo drum runs your farm and ripe crops turn into critters that fight crows.",
};

const steps = [
  "By day, buy seeds, plant and water your 5×5 field. Every crop pays a coin each morning.",
  "Three alike side by side (a line or a corner) turn into a critter fighter on their own.",
  "At night the bingo drum drops weather balls and crows land. Survive the Crow King at the end of each season.",
];

export default function PlaytestPage() {
  const game = withBasePath("/playtest/farmingo/index.html");
  const surveyUrl = TALLY_FORM_ID ? `https://tally.so/r/${TALLY_FORM_ID}` : "";

  return (
    <main className="min-h-screen bg-[#1a1230] text-[#fff6e6]">
      <div className="mx-auto flex max-w-5xl flex-col gap-10 px-5 py-10 sm:py-14">
        <a
          href={withBasePath("/")}
          className="w-fit rounded-full border border-white/20 px-4 py-1.5 text-sm text-white/80 hover:bg-white/10"
        >
          ← Back to site
        </a>
        <a href={withBasePath("/playtest/ru/")} className="-mt-8 w-fit text-sm text-white/60 underline hover:text-white">Русская версия</a>

        <header className="flex flex-col gap-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={withBasePath("/playtest/farmingo-capsule.png")}
            alt="Farmingo"
            width={920}
            height={430}
            className="w-full rounded-2xl border border-white/15 shadow-2xl"
          />
          <div className="flex flex-col gap-3">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#ffb35c]">
              Open playtest · early prototype
            </p>
            <h1 className="text-3xl font-bold sm:text-5xl">Help me test Farmingo</h1>
            <p className="max-w-3xl text-lg text-white/80">
              A cozy roguelite where a bingo drum runs your farm. Ripe crops turn into critters
              that defend your beds from crows at night. The art is placeholder — I want to know
              if the game itself is fun. One run takes about 15 minutes.
            </p>
          </div>
        </header>

        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-bold">How to play</h2>
          <ol className="grid gap-3 sm:grid-cols-3">
            {steps.map((s, i) => (
              <li key={i} className="rounded-xl border border-white/15 bg-white/5 p-4 text-white/85">
                <span className="mb-2 block text-2xl font-bold text-[#ffb35c]">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold">Play</h2>
            <a
              href={game}
              target="_blank"
              rel="noopener"
              className="rounded-full bg-[#ff8a2a] px-6 py-3 font-bold text-[#2a1405] shadow-lg hover:bg-[#ffa04d]"
            >
              Open full screen ↗
            </a>
          </div>
          <div className="relative hidden aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-black sm:block">
            <iframe
              src={game}
              title="Farmingo playtest"
              className="absolute inset-0 h-full w-full"
              allow="fullscreen; autoplay"
              loading="lazy"
            />
          </div>
          <p className="text-sm text-white/60">
            Best played on a computer (Chrome or Firefox), no install. Farmingo is a PC game —
            on a phone it runs too, but use “Open full screen” and turn it sideways.
          </p>
        </section>

        <section id="survey" className="flex flex-col gap-4">
          <h2 className="text-2xl font-bold">After you play: 2-minute survey</h2>
          <p className="text-white/80">
            Honest answers help the most — especially where you got bored or confused.
          </p>
          {surveyUrl ? (
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-white">
              <iframe
                src={`https://tally.so/embed/${TALLY_FORM_ID}?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1`}
                title="Farmingo playtest survey"
                className="h-[1100px] w-full"
                loading="lazy"
              />
            </div>
          ) : (
            <p className="rounded-xl border border-white/15 bg-white/5 p-4 text-white/70">
              The survey opens soon.
            </p>
          )}
        </section>

        <footer className="border-t border-white/10 pt-6 text-sm text-white/50">
          Farmingo by Fat Snail Studios · prototype build, things will break.
        </footer>
      </div>
    </main>
  );
}
