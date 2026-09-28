import type { Metadata } from "next";
import { Suspense } from "react";
import { RenderHarness } from "@/components/ce/RenderHarness";

export const metadata: Metadata = { title: "Render harness", robots: { index: false } };

export default function Page() {
  return <Suspense fallback={null}><RenderHarness /></Suspense>;
}
