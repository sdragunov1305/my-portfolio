import type { Metadata } from "next";
import { withBasePath } from "@/lib/asset";

// Tally form id for the playtest survey (tally.so/r/<id>). Empty = survey not live yet.
const TALLY_FORM_ID = "M15Vkp";

export const metadata: Metadata = {
  title: "Farmingo — плейтест",
  description:
    "Поиграйте в прототип Farmingo прямо в браузере и расскажите, как вам: уютный рогалик, где бинго-барабан управляет фермой, а спелые овощи превращаются в зверьков, которые бьются с воронами.",
};

const steps = [
  "Днём покупайте семена, сажайте и поливайте. Каждое растение приносит монету по утрам. Начинаете с поля 3×3 — засадите его целиком, и откроется вся ферма.",
  "Три одинаковых спелых рядом (линией или уголком) сами превращаются в зверька-бойца.",
  "Ночью бинго-барабан сбрасывает шары погоды, а вороны воруют урожай. На 12-й день прилетит Вороний король.",
];

export default function PlaytestPageRu() {
  const game = withBasePath("/playtest/farmingo-ru/index.html");
  const surveyUrl = TALLY_FORM_ID ? `https://tally.so/r/${TALLY_FORM_ID}` : "";

  return (
    <main className="min-h-screen bg-[#1a1230] text-[#fff6e6]">
      <div className="mx-auto flex max-w-5xl flex-col gap-10 px-5 py-10 sm:py-14">
        <a
          href={withBasePath("/")}
          className="w-fit rounded-full border border-white/20 px-4 py-1.5 text-sm text-white/80 hover:bg-white/10"
        >
          ← На сайт
        </a>
        <a href={withBasePath("/playtest/")} className="-mt-8 w-fit text-sm text-white/60 underline hover:text-white">English version</a>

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
              Открытый плейтест · ранний прототип
            </p>
            <h1 className="text-3xl font-bold sm:text-5xl">Помогите протестировать Farmingo</h1>
            <p className="max-w-3xl text-lg text-white/80">
              Уютный рогалик, где фермой управляет бинго-барабан. Спелые овощи превращаются в
              зверьков, которые ночью защищают грядки от ворон. Графика пока временная — мне важно
              понять, интересна ли сама игра. Один сезон занимает около 15 минут.
            </p>
          </div>
        </header>

        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-bold">Как играть</h2>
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
            <h2 className="text-2xl font-bold">Играть</h2>
            <a
              href={game}
              target="_blank"
              rel="noopener"
              className="rounded-full bg-[#ff8a2a] px-6 py-3 font-bold text-[#2a1405] shadow-lg hover:bg-[#ffa04d]"
            >
              Открыть на весь экран ↗
            </a>
          </div>
          <div className="relative hidden aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-black sm:block">
            <iframe
              src={game}
              title="Farmingo — плейтест"
              className="absolute inset-0 h-full w-full"
              allow="fullscreen; autoplay"
              loading="lazy"
            />
          </div>
          <p className="text-sm text-white/60">
            Лучше играть на компьютере (Chrome или Firefox), ничего устанавливать не нужно.
            Farmingo — игра для ПК; на телефоне тоже работает: нажмите «Открыть на весь экран»
            и поверните телефон горизонтально.
          </p>
        </section>

        <section id="survey" className="flex flex-col gap-4">
          <h2 className="text-2xl font-bold">После игры: опрос на 2 минуты</h2>
          <p className="text-white/80">
            Честные ответы помогают больше всего — особенно о том, где было скучно или непонятно.
          </p>
          {surveyUrl ? (
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-white">
              <iframe
                src={`https://tally.so/embed/${TALLY_FORM_ID}?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1`}
                title="Farmingo — опрос"
                className="h-[1100px] w-full"
                loading="lazy"
              />
            </div>
          ) : (
            <p className="rounded-xl border border-white/15 bg-white/5 p-4 text-white/70">
              Опрос скоро откроется.
            </p>
          )}
        </section>

        <footer className="border-t border-white/10 pt-6 text-sm text-white/50">
          Farmingo от Fat Snail Studios · прототип, что-то может сломаться.
        </footer>
      </div>
    </main>
  );
}
