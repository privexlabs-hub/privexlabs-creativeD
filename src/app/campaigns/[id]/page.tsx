import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CAMPAIGN_BY_ID, CAMPAIGNS } from "@/artboards/campaigns/data";
import { CampaignDetail } from "@/components/ce/CampaignDetail";

export const dynamicParams = false;
export function generateStaticParams() { return CAMPAIGNS.map((c) => ({ id: c.id })); }

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params; const c = CAMPAIGN_BY_ID[id];
  return { title: c ? `${c.code} ${c.name}` : "Campaign" };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!CAMPAIGN_BY_ID[id]) notFound();
  return <CampaignDetail id={id} />;
}
