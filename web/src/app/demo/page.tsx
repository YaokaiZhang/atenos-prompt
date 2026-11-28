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

      {/* step 0: trust */}
      <div className="border-y border-ink/70 bg-ink text-paper">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-baseline gap-x-6 gap-y-1 px-4 py-4 md:px-10">
          <span className="label text-paper/60">Step 0 · blind replay of July</span>
          <span className="text-lg md:text-xl">Your July decision named <b className="figure text-2xl">1</b> responder. <b className="figure text-2xl text-[#ff9b80]">5</b> answered.</span>
        </div>
      </div>

      <Demo />
      <Options />
      <Signals />

      <footer className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 border-t border-ink/70 px-4 py-8 text-base text-ash-500 md:px-10">
        <Wordmark />
        <span>Simulated data. Vireon and every name here are fictional.</span>
      </footer>
    </main>
  );
}
