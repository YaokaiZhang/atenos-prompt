import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/ui/Wordmark";
import { Demo } from "@/components/demo/Demo";
import { FixCheck, Options, Signals } from "@/components/demo/Options";

export const metadata: Metadata = { title: "Vireon case — Undertow" };

export default function DemoPage() {
  return (
    <main className="overflow-x-clip">
      <nav className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 py-5 md:px-10">
        <Wordmark />
        <Link href="/" className="text-lg text-ash-700 underline-offset-4 hover:underline">← The story</Link>
      </nav>

      <Demo />
      <FixCheck />
      <Options />
      <Signals />

      <section className="border-t border-ink/70 bg-ink text-paper" aria-label="Why trust the verdict">
        <div className="mx-auto grid max-w-[1500px] gap-8 px-4 py-14 md:px-10 md:py-20 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:items-center">
          <div>
            <p className="label text-paper/60">Why trust the verdict</p>
            <p className="display mt-4 text-[clamp(2.6rem,5vw,4.6rem)]">First, it replays a decision you already made</p>
          </div>
          <p className="text-2xl leading-snug text-paper/80 md:text-[1.75rem]">
            Before any verdict, Undertow replays the team&rsquo;s last real decision using only what they knew that day, then scores what it would have caught against what actually happened.
          </p>
        </div>
      </section>

      <footer className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 border-t border-ink/70 px-4 py-8 text-base text-ash-500 md:px-10">
        <Wordmark />
        <span>Simulated data. Vireon and every name here are fictional.</span>
      </footer>
    </main>
  );
}
