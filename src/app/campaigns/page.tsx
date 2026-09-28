import type { Metadata } from "next";
import { CampaignsIndex } from "@/components/ce/CampaignsIndex";

export const metadata: Metadata = { title: "Campaigns", description: "Three finished campaigns — concept, cut script and six platform formats each." };

export default function Page() { return <CampaignsIndex />; }
