import type { Metadata } from "next";
import { FilmPlayer } from "@/components/ce/FilmPlayer";

export const metadata: Metadata = { title: "Brand film 01 — Inside", description: "The PrivexLabs brand film: 34 seconds, four formats, editable copy, rendered to video in the browser." };

export default function Page() { return <FilmPlayer />; }
