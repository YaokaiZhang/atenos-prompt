import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/ui/Wordmark";
import { Demo } from "@/components/demo/Demo";
import { FixCheck, Options, RunSummary, Signals } from "@/components/demo/Options";
import { MOVE, RUN } from "@/lib/vireon";

export const metadata: Metadata = { title: "Vireon · Southeast Asia first — Undertow" };

export default function DemoPage() {
  return (
    <main className="overflow-x-clip">
      <nav className="border-b border-ink/70 bg-card">
        <div className="mx-auto flex max-w-[1500px] items-center gap-6 px-4 py-3 md:px-10">
          <Wordmark />
          <ol className="flex items-center gap-2 text-[15px] text-ash-700" aria-label="Breadcrumb">
            <li>Vireon</li>
            <li aria-hidden className="text-ash-300">/</li>
            <li>Strategy reviews</li>
            <li aria-hidden className="text-ash-300">/</li>
            <li className="font-semibold text-ink">{MOVE.short}</li>
          </ol>
          <p className="ml-auto font-mono text-[13px] text-ash-700">{RUN.id} · started {RUN.started} · records to {RUN.recordsTo}</p>
          <Link href="/" className="text-[15px] text-ash-700 underline-offset-4 hover:underline">← The story</Link>
        </div>
      </nav>

      <Demo />
      <FixCheck />
      <Options />
      <Signals />
      <RunSummary />

      <footer className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 border-t border-ink/70 px-4 py-6 text-base text-ash-500 md:px-10">
        <Wordmark />
      </footer>
    </main>
  );
}
