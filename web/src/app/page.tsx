import Link from "next/link";
import { Wordmark } from "@/components/ui/Wordmark";
import { HeroRipple } from "@/components/home/HeroRipple";
import { Story } from "@/components/story/Story";
import { Reveal } from "@/components/ui/Reveal";
import { EvidenceChip } from "@/components/ui/Evidence";
import type { Evidence } from "@/lib/vireon";

const RECORD_ROWS: { record: string; shows: string; ev: Evidence }[] = [
  { record: "Meeting minutes", shows: "Who was in the room, and who wasn’t", ev: { kind: "measured", text: "26 Oct meeting notes" } },
  { record: "Report dates", shows: "Which numbers leadership watches are stale", ev: { kind: "measured", text: "dashboard, 19 Oct" } },
  { record: "Pay plan and standing rules", shows: "What people are paid for, what fires by default", ev: { kind: "rule", text: "2027 pay plan" } },
  { record: "Customer emails and contracts", shows: "How customers answered before, and when they renew", ev: { kind: "contract", text: "renews 4 Dec" } },
  { record: "No record at all", shows: "Becomes a dated question for whoever owns it", ev: { kind: "guess", text: "ask the distributor by 4 Dec" } },
];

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
            AI agents play your customers, distributors, rivals and your own company, each <span className="font-semibold text-inside">learned from your records</span>. See how they respond to a strategic move, round by round, before you commit.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4 animate-rise [animation-delay:620ms]">
            <Link href="/demo" className="bg-ink px-6 py-4 text-lg font-semibold text-paper transition-colors hover:bg-inside">Play the Vireon case →</Link>
            <a href="#problem" className="px-2 py-4 text-lg font-medium underline underline-offset-4">See how it works</a>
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
              Every party, your own company most of all, is learned from what it actually did. Every answer shows its record, or says &ldquo;guess&rdquo;.
            </p>
          </div>
          <div className="reveal-fade bg-paper p-6 text-ink [--d:200ms] md:p-8">
            <p className="text-lg font-semibold text-ash-700">What the AI reads, and how it labels each answer</p>
            <ul className="mt-4">
              {RECORD_ROWS.map((r) => (
                <li key={r.record} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-1 border-t border-line py-3.5">
                  <div className="min-w-0">
                    <p className="text-xl leading-tight font-semibold">{r.record}</p>
                    <p className="text-lg leading-snug text-ash-700">{r.shows}</p>
                  </div>
                  <EvidenceChip ev={r.ev} big />
                </li>
              ))}
            </ul>
            <p className="mt-3 border-t border-line pt-3 text-lg text-ash-700">Examples from the worked case: Vireon, a fictional pump maker.</p>
          </div>
        </div>
      </Reveal>

      <Story />

      <Reveal className="border-t border-ink/80" label="Why trust it">
        <div className="mx-auto grid max-w-[1500px] gap-6 px-4 py-14 md:px-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-baseline lg:gap-16">
          <p className="display reveal-fade text-[clamp(2.4rem,4vw,3.8rem)]">Why trust it</p>
          <div className="reveal-fade [--d:120ms]">
            <p className="text-2xl leading-snug md:text-[1.75rem]">Before any verdict, Undertow replays your team&rsquo;s last real decision using only what you knew that day, and shows what it would have caught.</p>
            <p className="mt-5 text-xl text-ash-700">Not just pumps: the same rehearsal works for a supermarket cutting prices on 500 staples.</p>
          </div>
        </div>
      </Reveal>

      <Reveal className="border-t border-ink bg-ink text-paper" label="Open the demo">
        <Link href="/demo" className="group block">
          <div className="mx-auto max-w-[1500px] px-4 py-14 md:px-10 md:py-24">
            <p className="reveal-fade label text-paper/60">The demo · simulated data</p>
            <p className="display mt-6 text-[clamp(3.4rem,10vw,10rem)] [overflow-y:clip]">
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
        <span>Hackathon prototype. All companies and figures are fictional.</span>
      </footer>
    </main>
  );
}
