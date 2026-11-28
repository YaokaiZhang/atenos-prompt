import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/ui/Wordmark";
import { Demo } from "@/components/demo/Demo";
import { Fixes } from "@/components/demo/Fixes";
import { Result } from "@/components/demo/Options";

export const metadata: Metadata = { title: "Vireon · Southeast Asia first — Undertow" };

export default function DemoPage() {
  return (
    <main className="min-w-[1200px] overflow-x-clip">
      <nav className="border-b border-line">
        <div className="mx-auto flex max-w-[1400px] items-center gap-6 px-10 py-4">
          <Wordmark />
          <p className="text-[15px] font-semibold text-ash-500">Vireon</p>
          <Link href="/" aria-label="Home" title="Home" className="ml-auto px-2 text-[20px] text-ash-500 hover:text-ink">←</Link>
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
