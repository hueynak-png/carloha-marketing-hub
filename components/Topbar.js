"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getSavedAssets } from "../lib/savedAssets";
import { siteCopy } from "../lib/siteCopy";
import LanguageToggle from "./LanguageToggle";
import useLanguage from "./useLanguage";

export default function Topbar() {
  const pathname = usePathname();
  const language = useLanguage();
  const isCn = language === "CN";
  const [savedCount, setSavedCount] = useState(0);

  useEffect(() => {
    const sync = () => setSavedCount(getSavedAssets().length);
    sync();
    window.addEventListener("carloha:saved-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("carloha:saved-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function isActive(href) {
    if (href === "/") return pathname === "/";
    if (href === "/chery") {
      return (
        pathname === "/chery" ||
        pathname.startsWith("/chery/") ||
        pathname === "/vehicles" ||
        (pathname.startsWith("/vehicles/") && !pathname.startsWith("/vehicles/li-"))
      );
    }
    if (href === "/liauto") {
      return (
        pathname === "/liauto" ||
        pathname.startsWith("/liauto/") ||
        pathname.startsWith("/vehicles/li-")
      );
    }
    if (href === "/carloha") {
      return (
        pathname === "/carloha" ||
        pathname.startsWith("/carloha/") ||
        pathname === "/general" ||
        pathname.startsWith("/general/") ||
        pathname === "/guidelines" ||
        pathname === "/request"
      );
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="topbar">
      <div className="topbarInner">
        <div className="topbarLeft">
          <Link href="/" className="topbarBrand">
            <Image src="/logo.png" width={132} height={41} alt="Carloha" priority />
            <span className="topbarBrandLabel">Marketing Hub</span>
          </Link>

          <nav className="topbarNav" aria-label={isCn ? "主导航" : "Primary Navigation"}>
            {siteCopy.topbar.links.map(item => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`topbarLink ${item.theme === "liauto" ? "topbarLinkLiAuto" : ""} ${active ? "active" : ""}`}
                >
                  {item[language]}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="topbarRight">
          <button
            type="button"
            className="topbarSearchBtn"
            aria-label={siteCopy.topbar.searchPlaceholder[language]}
            onClick={() => window.dispatchEvent(new CustomEvent("carloha:open-search"))}
          >
            <span className="topbarSearchIcon" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="7.5" />
                <path d="m20 20-3.8-3.8" />
              </svg>
            </span>
            <span className="topbarSearchText">{siteCopy.topbar.searchPlaceholder[language]}</span>
            <kbd className="topbarSearchKbd">⌘K</kbd>
          </button>

          <Link
            href="/saved"
            className={`topbarSavedBtn ${isActive("/saved") ? "active" : ""}`}
          >
            <span>{siteCopy.topbar.savedLabel[language]}</span>
            {savedCount > 0 ? <em className="topbarSavedBadge">{savedCount}</em> : null}
          </Link>

          <LanguageToggle />
        </div>
      </div>
    </header>
  );
}
