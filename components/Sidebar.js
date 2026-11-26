"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LanguageToggle from "./LanguageToggle";
import useLanguage from "./useLanguage";
import { CARLOHA_WIKI_URL } from "../lib/config";
import { siteCopy } from "../lib/siteCopy";

export default function Sidebar() {
  const pathname = usePathname();
  const language = useLanguage();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const showHowToUseOnMobile = pathname === "/";
  const homeItem = siteCopy.sidebar.homeItem || siteCopy.sidebar.nav[0];
  const brandPortals = siteCopy.sidebar.brandPortals || [];
  const toolsNav = siteCopy.sidebar.toolsNav || [];
  const allItems = [homeItem, ...brandPortals, ...toolsNav];

  useEffect(() => {
    setIsMobileNavOpen(false);
  }, [pathname]);

  function isActive(item) {
    if (item.href === "/") return pathname === "/";
    if (item.href === "/carloha") {
      return (
        pathname === "/carloha" ||
        pathname.startsWith("/carloha/") ||
        pathname === "/general" ||
        pathname.startsWith("/general/")
      );
    }
    if (item.href === "/chery") {
      return (
        pathname === "/chery" ||
        pathname.startsWith("/chery/") ||
        pathname === "/vehicles" ||
        (pathname.startsWith("/vehicles/") && !pathname.startsWith("/vehicles/li-"))
      );
    }
    if (item.href === "/liauto") {
      return (
        pathname === "/liauto" ||
        pathname.startsWith("/liauto/") ||
        pathname.startsWith("/vehicles/li-")
      );
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  const activeItem = allItems.find(item => isActive(item)) || homeItem;

  function handleHomeClick() {
    setIsMobileNavOpen(false);
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  const mobileToggleLabel = pathname === "/"
    ? (language === "CN" ? "页面选项" : "Pages")
    : activeItem[language];

  return (
    <aside className="sidebar">
      <Link href="/" className="brand">
        <Image src="/logo.png" width={164} height={51} alt="Carloha logo" priority />
        <span>Marketing Hub</span>
      </Link>

      <LanguageToggle />

      <button
        type="button"
        className="sidebarQuickSearch"
        onClick={() => window.dispatchEvent(new CustomEvent("carloha:open-search"))}
      >
        <span>{language === "CN" ? "快速搜索" : "Quick Search"}</span>
        <kbd>⌘K</kbd>
      </button>

      <nav className="sidebarNav">
        <p className="sidebarNavLabel">
          {siteCopy.sidebar.navLabel[language]}
        </p>

        <Link
          href={homeItem.href}
          className={`mobileHomeShortcut ${isActive(homeItem) ? "active" : ""}`}
          onClick={handleHomeClick}
        >
          <span>{homeItem[language]}</span>
        </Link>

        <button
          className="mobileNavToggle"
          type="button"
          aria-expanded={isMobileNavOpen}
          onClick={() => setIsMobileNavOpen(current => !current)}
        >
          <span>
            <small>{language === "CN" ? "当前页面" : "Current page"}</small>
            <strong>{mobileToggleLabel}</strong>
          </span>
          <b>{isMobileNavOpen ? "-" : "+"}</b>
        </button>

        <div className={`sidebarNavMenu ${isMobileNavOpen ? "open" : ""}`}>
          <Link
            href={homeItem.href}
            className={`sidebarNavItem sidebarHomeLink ${isActive(homeItem) ? "active" : ""}`}
            onClick={handleHomeClick}
          >
            <span className="sidebarNavCopy">
              <strong>{homeItem[language]}</strong>
            </span>
          </Link>

          <p className="sidebarGroupLabel">
            {siteCopy.sidebar.brandPortalsLabel[language]}
          </p>

          {brandPortals.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebarNavItem ${item.theme === "liauto" ? "sidebarLiAutoItem" : ""} ${isActive(item) ? "active" : ""}`}
            >
              <span className="sidebarNavIndex">{item.code || String(index + 1).padStart(2, "0")}</span>
              <span className="sidebarNavCopy">
                <strong>{item[language]}</strong>
                <small>{item[`${language}_HINT`]}</small>
              </span>
            </Link>
          ))}

          <p className="sidebarGroupLabel sidebarGroupDivider">
            {siteCopy.sidebar.toolsLabel[language]}
          </p>

          {toolsNav.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebarNavItem ${isActive(item) ? "active" : ""}`}
            >
              <span className="sidebarNavIndex">{item.code || String(index + 4).padStart(2, "0")}</span>
              <span className="sidebarNavCopy">
                <strong>{item[language]}</strong>
                <small>{item[`${language}_HINT`]}</small>
              </span>
            </Link>
          ))}

          <a
            href={CARLOHA_WIKI_URL}
            target="_blank"
            rel="noreferrer"
            className="wiki-link sidebarNavItem sidebarWikiLink"
          >
            <span className="sidebarNavIndex">WK</span>
            <span className="sidebarNavCopy">
              <strong>{siteCopy.common[language].wiki}</strong>
              <small>
                {language === "CN"
                  ? "在新标签页中打开完整 Carloha Wiki 知识库。"
                  : "Open the full Carloha knowledge base in a new tab."}
              </small>
            </span>
          </a>
        </div>
      </nav>

      <section className={`sideCard howToUseBox ${showHowToUseOnMobile ? "showOnMobile" : ""}`}>
        <h3>
          <span className="en">{siteCopy.sidebar.howToUseTitle.EN}</span>
          <span className="cn">{siteCopy.sidebar.howToUseTitle.CN}</span>
        </h3>

        <ul className="en">
          {siteCopy.sidebar.howToUseItems.EN.map(item => <li key={item}>{item}</li>)}
        </ul>

        <ul className="cn">
          {siteCopy.sidebar.howToUseItems.CN.map(item => <li key={item}>{item}</li>)}
        </ul>
      </section>

    </aside>
  );
}
