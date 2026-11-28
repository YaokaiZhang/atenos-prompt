import type { Metadata } from "next";
import { Demo } from "@/components/demo/Demo";

export const metadata: Metadata = { title: "Vireon · Southeast Asia first — Undertow" };

export default function DemoPage() {
  return (
    <main className="min-w-[1200px] overflow-x-clip">
      <Demo />
    </main>
  );
}
