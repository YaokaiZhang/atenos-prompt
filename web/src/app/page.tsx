import Link from "next/link";
import { Wordmark } from "@/components/ui/Wordmark";
import { HeroRipple } from "@/components/home/HeroRipple";
import { Story } from "@/components/story/Story";
import { Reveal } from "@/components/ui/Reveal";
import { RecordsFlow } from "@/components/home/RecordsFlow";
import { Backtest } from "@/components/home/Backtest";
import { LearnLoop } from "@/components/home/LearnLoop";

export default function Home() {
  return (
    <main className="overflow-x-clip">
      <nav className="mx-auto flex max-w-[1500px] items-center justify-between px-4 py-5 md:px-10">
        <Wordmark />
        <div className="flex items-center gap-6">
          <a href="#problem" className="hidden text-lg text-ash-700 underline-offset-4 hover:underline sm:inline">How it works</a>
          <Link href="/demo" className="bg-ink px-4 py-2.5 text-base font-semibold text-paper transition-colors hover:bg-inside">Open the demo →</Link>
        </div>
      </nav>

      <header className="reveal mx-auto grid max-w-[1500px] gap-x-10 gap-y-4 px-4 pt-2 pb-12 md:px-10 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:grid-rows-[auto_auto] lg:content-center lg:pb-8" data-shown="">
        <div className="relative z-10 lg:row-start-1 lg:self-end">
          <p className="label text-ash-700 animate-rise">For leadership teams, before a big decision</p>
          <h1 className="display mt-4 text-[clamp(3.6rem,7.4vw,8.4rem)]">
            <span className="block animate-rise [animation-delay:80ms]">Rehearse</span>
            <span className="block animate-rise [animation-delay:200ms]">the move.</span>
            <span className="block animate-rise text-inside [animation-delay:320ms]">With everyone.</span>
          </h1>
        </div>
        <HeroRipple className="-mx-2 aspect-square w-[calc(100%+1rem)] max-w-[720px] sm:mx-auto sm:w-full lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center" />
        <div className="relative z-10 lg:row-start-2 lg:self-start">
          <p className="max-w-[34ch] text-xl leading-snug text-ash-700 animate-rise [animation-delay:480ms] md:text-2xl">
            AI agents play your customers, rivals and your own team, each <span className="font-semibold text-inside">learned from your records</span>. See how they respond before you commit.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4 animate-rise [animation-delay:620ms]">
            <Link href="/demo" className="bg-ink px-6 py-4 text-lg font-semibold text-paper transition-colors hover:bg-inside">Play the Vireon case →</Link>
          </div>
        </div>
      </header>

      <Reveal className="border-t border-ink/80 bg-ink text-paper" label="Learned from your records">
        <div className="mx-auto grid max-w-[1500px] gap-12 px-4 py-14 md:px-10 md:py-20 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:items-center lg:gap-16">
          <div>
            <p className="display text-[clamp(2.8rem,5.4vw,5.6rem)] [overflow-y:clip]">
              <span className="reveal-rise block">Other tools guess</span>
              <span className="reveal-rise block [--d:60ms]">how people react.</span>
              <span className="reveal-rise block text-[#9aa5ff] [--d:120ms]">Undertow reads</span>
              <span className="reveal-rise block text-[#9aa5ff] [--d:180ms]">your records.</span>
            </p>
            <p className="reveal-fade mt-8 max-w-[34ch] text-2xl leading-snug text-paper/80 [--d:300ms] md:text-[1.75rem]">
              Pay plans, discount reports, approval rules. What people do, not what they say.
            </p>
          </div>
          <div className="reveal-fade bg-paper p-6 text-ink [--d:200ms] md:p-8">
            <RecordsFlow />
          </div>
        </div>
      </Reveal>

      <Reveal className="border-t border-ink/80" label="Why trust it">
        <div className="mx-auto grid max-w-[1500px] gap-10 px-4 py-14 md:px-10 md:py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-16">
          <div>
            <p className="reveal-fade label text-ash-700">Why trust it</p>
            <h2 className="display mt-5 text-[clamp(2.6rem,4.6vw,4.6rem)] [overflow-y:clip]">
              <span className="reveal-rise block pb-1">Tested on your</span>
              <span className="reveal-rise block pb-1 [--d:60ms]">last decision</span>
              <span className="reveal-rise block pb-1 text-inside [--d:120ms]">before it advises</span>
              <span className="reveal-rise block pb-1 text-inside [--d:180ms]">on your next.</span>
            </h2>
          </div>
          <div className="reveal-fade [--d:150ms]">
            <Backtest />
          </div>
        </div>
      </Reveal>

      <Reveal className="border-t border-ink/80 bg-mist" label="Sharper every decision">
        <div className="mx-auto grid max-w-[1500px] gap-10 px-4 py-14 md:px-10 md:py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-16">
          <div>
            <h2 className="display text-[clamp(2.6rem,4.6vw,4.6rem)] [overflow-y:clip]">
              <span className="reveal-rise block pb-1">Sharper every</span>
              <span className="reveal-rise block pb-1 text-inside [--d:80ms]">decision.</span>
            </h2>
            <p className="reveal-fade mt-6 max-w-[30ch] text-xl leading-snug text-ash-700 md:text-[1.4rem] [--d:220ms]">Every real outcome trains it. A new tool starts from zero.</p>
          </div>
          <div className="reveal-fade [--d:150ms]">
            <LearnLoop />
          </div>
        </div>
      </Reveal>

      <Story />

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
