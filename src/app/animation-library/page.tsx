import type { Metadata } from "next";
import { AnimationLibrary } from "@/components/ce/AnimationLibrary";

export const metadata: Metadata = { title: "Animation library", description: "Live motion modules — seamless loops, three palettes, text overrides, WebM and PNG export at four sizes." };

export default function Page() { return <AnimationLibrary />; }
