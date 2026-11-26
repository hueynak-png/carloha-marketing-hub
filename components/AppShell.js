"use client";

import { usePathname } from "next/navigation";
import Footer from "./Footer";
import Topbar from "./Topbar";
import MobileBottomNav from "./MobileBottomNav";
import AssetActionSheet from "./AssetActionSheet";
import MarketingAssistant from "./MarketingAssistant";
import CommandPalette from "./CommandPalette";

const standaloneRoutes = new Set(["/chinese-dealer-brochure"]);

export default function AppShell({ children }) {
  const pathname = usePathname();
  const isStandalone = standaloneRoutes.has(pathname);

  if (isStandalone) {
    return <>{children}</>;
  }

  return (
    <div className="appShell">
      <Topbar />
      <main className="mainContent">
        {children}
        <Footer />
      </main>
      <MobileBottomNav />
      <AssetActionSheet />
      <MarketingAssistant />
      <CommandPalette />
    </div>
  );
}
