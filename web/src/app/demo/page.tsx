import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/ui/Wordmark";
import { Demo } from "@/components/demo/Demo";
import { Fixes } from "@/components/demo/Fixes";
import { Result } from "@/components/demo/Options";
import { MOVE } from "@/lib/vireon";

export const metadata: Metadata = { title: "Vireon · Southeast Asia first — Undertow" };

export default function DemoPage() {
  return (
    <main className="min-w-[1200px] overflow-x-clip">
      <nav className="border-b border-line">
        <div className="mx-auto flex max-w-[1400px] items-center gap-6 px-10 py-4">
          <Wordmark />
          <ol className="flex items-center gap-2 text-[15px] text-ash-500" aria-label="Breadcrumb">
            <li>Vireon</li>
            <li aria-hidden className="text-ash-300">/</li>
            <li className="font-semibold text-ink">{MOVE.short}</li>
          </ol>
          <Link href="/" className="ml-auto text-[15px] text-ash-500 hover:text-ink">← Home</Link>
        </div>
      </nav>

      <Demo />
      <Fixes />
      <Result />

      <footer className="mx-auto max-w-[1400px] border-t border-line px-10 py-6">
        <Wordmark />
      </footer>
    </main>
  );
}
