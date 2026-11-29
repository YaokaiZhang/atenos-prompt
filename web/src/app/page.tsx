import Link from "next/link";
import { Wordmark } from "@/components/ui/Wordmark";
import { HeroRipple } from "@/components/home/HeroRipple";
import { Reveal } from "@/components/ui/Reveal";
import { PillarBands, PillarStrip } from "@/components/home/Pillars";
import { HERO } from "@/lib/pitch";

export default function Home() {
  return (
    <main className="overflow-x-clip">
      <nav className="mx-auto flex max-w-[1500px] items-center justify-between px-4 py-5 md:px-10">
        <Wordmark />
        <div className="flex items-center gap-6">
          <a href="#learned" className="hidden text-lg text-ash-700 underline-offset-4 hover:underline sm:inline">How it works</a>
          <Link href="/demo" className="bg-ink px-4 py-2.5 text-base font-semibold text-paper transition-colors hover:bg-inside">Open the demo →</Link>
        </div>
      </nav>

      <header className="reveal mx-auto grid max-w-[1500px] gap-x-10 gap-y-4 px-4 pt-2 pb-12 md:px-10 lg:min-h-[calc(100svh-13rem)] lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:grid-rows-[auto_auto] lg:content-center lg:pb-8" data-shown="">
        <div className="relative z-10 lg:row-start-1 lg:self-end">
          <p className="label text-ash-700 animate-rise">{HERO.kicker}</p>
          <h1 className="display mt-4 text-[clamp(3.6rem,7.4vw,8.4rem)]">
            {HERO.lines.map((l, i) => (
              <span key={l} className={`block animate-rise ${i === HERO.lines.length - 1 ? "text-inside" : ""}`} style={{ animationDelay: `${80 + i * 120}ms` }}>{l}</span>
            ))}
          </h1>
        </div>
        <HeroRipple className="-mx-2 aspect-square w-[calc(100%+1rem)] max-w-[720px] sm:mx-auto sm:w-full lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center" />
        <div className="relative z-10 lg:row-start-2 lg:self-start">
          <p className="max-w-[34ch] text-xl leading-snug text-ash-700 animate-rise [animation-delay:480ms] md:text-2xl">
            {HERO.sub[0]}<span className="font-semibold text-inside">{HERO.sub[1]}</span>{HERO.sub[2]}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4 animate-rise [animation-delay:620ms]">
            <Link href="/demo" className="bg-ink px-6 py-4 text-lg font-semibold text-paper transition-colors hover:bg-inside">{HERO.cta}</Link>
          </div>
        </div>
      </header>

      <PillarStrip />
      <PillarBands />

      <Reveal className="border-t border-ink bg-ink text-paper" label="Open the demo">
        <Link href="/demo" className="group block">
          <div className="mx-auto max-w-[1500px] px-4 py-14 md:px-10 md:py-24">
            <p className="display text-[clamp(3.4rem,10vw,10rem)] [overflow-y:clip]">
              <span className="reveal-rise block transition-transform duration-500 group-hover:translate-x-4">Play the</span>
              <span className="reveal-rise block transition-transform duration-500 [--d:100ms] group-hover:translate-x-8">Vireon case →</span>
            </p>
            <p className="reveal-fade mt-8 max-w-[34ch] text-xl text-paper/75 [--d:300ms] md:text-2xl">
              A pump maker, a bet on Southeast Asia, and a pay plan that pulls the other way.
            </p>
          </div>
        </Link>
      </Reveal>

      <footer className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 px-4 py-8 text-base text-ash-500 md:px-10">
        <Wordmark />
      </footer>
    </main>
  );
}
