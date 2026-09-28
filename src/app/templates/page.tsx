import type { Metadata } from "next";
import { TemplatesIndex } from "@/components/ce/TemplatesIndex";

export const metadata: Metadata = { title: "Social templates", description: "Nine reusable social and marketing templates at true pixel size — edit, theme, and download as PNG." };

export default function Page() { return <TemplatesIndex />; }
