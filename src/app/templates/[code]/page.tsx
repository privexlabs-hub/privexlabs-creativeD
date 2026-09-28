import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SOCIAL_BY_SLUG, SOCIAL_TEMPLATES } from "@/artboards/social/data";
import { TemplateDetail } from "@/components/ce/TemplateDetail";

export const dynamicParams = false;
export function generateStaticParams() { return SOCIAL_TEMPLATES.map((t) => ({ code: t.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params; const t = SOCIAL_BY_SLUG[code];
  return { title: t ? `${t.code} ${t.name}` : "Template" };
}

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!SOCIAL_BY_SLUG[code]) notFound();
  return <TemplateDetail slug={code} />;
}
