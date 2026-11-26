"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getSavedAssets } from "../lib/savedAssets";
import { siteCopy } from "../lib/siteCopy";
import useLanguage from "./useLanguage";

function MobileNavIcon({ kind }) {
  const props = {
    width: 19,
    height: 19,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.75",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
  };
  if (kind === "home") {
    return (
      <svg {...props}>
        <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
      </svg>
    );
  }
  if (kind === "search") {
    return (
      <svg {...props}>
        <circle cx="11" cy="11" r="7.5" />
        <path d="m20 20-3.8-3.8" />
      </svg>
    );
  }
  if (kind === "saved") {
    return (
      <svg {...props}>
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18" />
      <path d="M9 21V9" />
    </svg>
  );
}

export default function MobileBottomNav() {
  const pathname = usePathname();
  const language = useLanguage();
  const [savedCount, setSavedCount] = useState(0);

  useEffect(() => {
    const sync = () => {
      setSavedCount(getSavedAssets().length);
    };
    sync();
    window.addEventListener("carloha:saved-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("carloha:saved-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const items = siteCopy.topbar.mobileNav;

  return (
    <nav className="mobileBottomNav" aria-label={language === "CN" ? "手机底部导航" : "Mobile Navigation"}>
      {items.map(item => {
        if (item.key === "search") {
          return (
            <button
              key={item.key}
              type="button"
              className="mobileBottomItem"
              onClick={() => window.dispatchEvent(new CustomEvent("carloha:open-search"))}
            >
              <span className="mobileBottomIcon" aria-hidden="true">
                <MobileNavIcon kind="search" />
              </span>
              <span className="mobileBottomLabel">{item[language]}</span>
            </button>
          );
        }

        const active =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.key}
            href={item.href}
            className={`mobileBottomItem ${active ? "active" : ""}`}
          >
            <span className="mobileBottomIcon" aria-hidden="true">
              <MobileNavIcon kind={item.key} />
              {item.key === "saved" && savedCount > 0 ? (
                <em className="mobileBottomDot">{savedCount}</em>
              ) : null}
            </span>
            <span className="mobileBottomLabel">{item[language]}</span>
          </Link>
        );
      })}
    </nav>
  );
}
