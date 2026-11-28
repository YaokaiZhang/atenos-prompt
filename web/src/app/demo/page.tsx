import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/ui/Wordmark";
import { Demo } from "@/components/demo/Demo";
import { Options, Signals } from "@/components/demo/Options";

export const metadata: Metadata = { title: "Vireon case — Undertow" };

export default function DemoPage() {
  return (
    <main className="overflow-x-clip">
      <nav className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 py-5 md:px-10">
        <Wordmark />
        <Link href="/" className="text-lg text-ash-700 underline-offset-4 hover:underline">← The story</Link>
      </nav>

      <Demo />
      <Options />
      <Signals />

      <section className="border-t border-ink/70 bg-ink text-paper" aria-label="Why trust the verdict">
        <div className="mx-auto grid max-w-[1500px] gap-8 px-4 py-14 md:px-10 md:py-20 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:items-center">
          <div>
            <p className="label text-paper/60">Why trust the verdict</p>
            <p className="display mt-4 text-[clamp(2.6rem,5vw,4.6rem)]">First, it replayed a decision Vireon already made</p>
          </div>
          <div>
            <p className="text-xl leading-snug text-paper/80 md:text-2xl">July&rsquo;s pricing decision, using only what the team knew that day.</p>
            <div className="mt-6 flex flex-wrap gap-x-12 gap-y-4">
              <p><span className="figure block text-8xl">1</span><span className="text-lg text-paper/75">reaction planned for</span></p>
              <p><span className="figure block text-8xl text-[#ff9b80]">5</span><span className="text-lg text-paper/75">reactions came</span></p>
              <p><span className="figure block text-8xl text-[#9aa5ff]">4</span><span className="text-lg text-paper/75">the replay would have flagged</span></p>
            </div>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 border-t border-ink/70 px-4 py-8 text-base text-ash-500 md:px-10">
        <Wordmark />
        <span>Simulated data. Vireon and every name here are fictional.</span>
      </footer>
    </main>
  );
}
