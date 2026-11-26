import { cookies } from "next/headers.js";
import LiAutoHubClient from "../../components/LiAutoHubClient";
import { getInternalAccessKey, isInternalUnlocked } from "../../lib/internalAuth";
import { LI_AUTO_GUARDRAILS, LI_AUTO_MODELS, redactLiAutoCatalog } from "../../lib/liAutoData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Li Auto Nigeria Flagship Hub — Li L6 Max & Li L9 Ultra",
  description: "2024/2025 Li L6 Max & Li L9 Ultra marketing playbooks, localized spec sheets, 4K visuals, and compliance guardrails for Carloha Nigeria.",
};

export default async function LiAutoPage() {
  const cookieStore = await cookies();
  const unlocked = await isInternalUnlocked(cookieStore);
  const configured = Boolean(getInternalAccessKey());
  const documents = redactLiAutoCatalog(unlocked);

  return (
    <LiAutoHubClient
      models={LI_AUTO_MODELS}
      documents={documents}
      guardrails={LI_AUTO_GUARDRAILS}
      initialUnlocked={unlocked}
      authConfigured={configured}
    />
  );
}
