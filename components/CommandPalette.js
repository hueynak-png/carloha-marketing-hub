"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import useLanguage from "./useLanguage";
import { translateValue } from "../lib/translations";
import styles from "./CommandPalette.module.css";

const SEARCH_ALIASES = [
  ["卡洛哈", "carloha general brand logo showroom"],
  ["奇瑞", "chery tiggo himla arrizo"],
  ["理想", "li auto li l6 li l9"],
  ["l6", "li l6 max"],
  ["l9", "li l9 ultra"],
  ["qq3", "chery q"],
  ["q3", "chery q"],
  ["tiggov", "tiggo v"],
  ["t1tp", "tiggo v"],
  ["皮卡", "himla"],
  ["邀请函", "vip invitation"],
  ["宣传单", "brochure studio"],
  ["红线", "guidelines guardrails"],
  ["配置", "specification sheet"],
];

function expandQueryTerms(raw = "") {
  const lower = String(raw || "").trim().toLowerCase();
  if (!lower) return [];
  const terms = [lower];
  for (const [alias, expansion] of SEARCH_ALIASES) {
    if (lower.includes(alias)) {
      terms.push(expansion);
    }
  }
  return terms;
}

function matchesTerms(haystack = "", terms = []) {
  if (!terms.length) return true;
  const target = haystack.toLowerCase();
  return terms.some(term => target.includes(term));
}

export default function CommandPalette() {
  const language = useLanguage();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [data, setData] = useState(null);
  const [loadedAt, setLoadedAt] = useState(0);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  async function loadSearchData() {
    setLoading(true);
    try {
      const response = await fetch("/api/search");
      if (response.ok) {
        const json = await response.json();
        setData(json);
        setLoadedAt(Date.now());
      }
    } catch {
      // Fail quietly; fallback to local empty state.
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    function handleKeyDown(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsOpen(current => !current);
      } else if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    function handleCustomOpen() {
      setIsOpen(true);
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("carloha:open-search", handleCustomOpen);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("carloha:open-search", handleCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setActiveIndex(0);
    window.requestAnimationFrame(() => inputRef.current?.focus());
    if (!data || Date.now() - loadedAt > 15_000) {
      loadSearchData();
    }
  }, [isOpen]);

  const entries = useMemo(() => {
    if (!data) return [];
    const terms = expandQueryTerms(query);
    const list = [];

    for (const page of data.pages || []) {
      const haystack = `${page.titleEn} ${page.titleCn} ${page.keywords} ${page.href}`;
      if (matchesTerms(haystack, terms)) {
        list.push({
          id: `page:${page.href}`,
          group: language === "CN" ? "页面与工具" : "Pages & Tools",
          title: language === "CN" ? page.titleCn : page.titleEn,
          subtitle: page.href,
          badge: "Hub",
          href: page.href,
          external: false,
        });
      }
    }

    for (const doc of data.liAuto || []) {
      const haystack = `${doc.code} ${doc.title.EN} ${doc.title.CN} ${doc.description.EN} ${doc.description.CN} ${doc.visibility} li auto`;
      if (matchesTerms(haystack, terms)) {
        const url = doc.locked ? "/liauto" : (language === "CN" ? doc.cnUrl || doc.enUrl : doc.enUrl || doc.cnUrl);
        list.push({
          id: `liauto:${doc.code}`,
          group: "Li Auto Nigeria",
          title: doc.title[language],
          subtitle: doc.locked
            ? (language === "CN" ? "仅内部 — 前往专区解锁" : "Internal Only — Unlock in Li Auto Hub")
            : doc.description[language],
          badge: language === "CN" ? translateValue(doc.visibility) : doc.visibility,
          href: url || "/liauto",
          external: Boolean(!doc.locked && url),
        });
      }
    }

    for (const item of data.vehicles || []) {
      const haystack = `${item.brand} ${item.vehicle} ${item.materialType} ${item.title} ${item.description} ${item.status} ${item.visibility}`;
      if (matchesTerms(haystack, terms)) {
        const isReady = item.status === "Ready" && Boolean(item.url) && item.url !== "Coming Soon";
        list.push({
          id: `vehicle:${item.vehicle}:${item.materialType}`,
          group: language === "CN" ? "车型资料" : "Vehicle Materials",
          title: `${item.vehicle} — ${language === "CN" ? translateValue(item.materialType) : item.materialType}`,
          subtitle: item.locked
            ? (language === "CN" ? "仅内部 — 前往理想专区解锁" : "Internal Only — Unlock in Li Auto Hub")
            : `${item.brand} — ${language === "CN" ? translateValue(item.status) : item.status}`,
          badge: item.brand,
          href: item.locked ? "/liauto" : (isReady ? item.url : `/vehicles/${item.slug}`),
          external: Boolean(!item.locked && isReady),
        });
      }
    }

    for (const item of data.general || []) {
      const haystack = `${item.Category} ${item.Title} ${item.Description} ${item.Status}`;
      if (matchesTerms(haystack, terms)) {
        const isReady = item.Status === "Ready" && item["Google Drive Link"] && item["Google Drive Link"] !== "Coming Soon";
        list.push({
          id: `general:${item.Category}`,
          group: language === "CN" ? "通用资料" : "General Materials",
          title: language === "CN" ? translateValue(item.Category) : item.Category,
          subtitle: item.Description || item.Title,
          badge: language === "CN" ? translateValue(item.Status) : item.Status,
          href: isReady ? item["Google Drive Link"] : "/general",
          external: Boolean(isReady),
        });
      }
    }

    return list.slice(0, query.trim() ? 18 : 10);
  }, [data, language, query]);

  function openEntry(entry) {
    if (!entry) return;
    setIsOpen(false);
    if (entry.external) {
      window.open(entry.href, "_blank", "noopener,noreferrer");
    } else {
      router.push(entry.href);
    }
  }

  function handleInputKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex(current => (entries.length ? (current + 1) % entries.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex(current => (entries.length ? (current - 1 + entries.length) % entries.length : 0));
    } else if (event.key === "Enter" && entries[activeIndex]) {
      event.preventDefault();
      openEntry(entries[activeIndex]);
    }
  }

  if (!isOpen) return null;

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-label={language === "CN" ? "全局快速搜索" : "Quick Search"}
      onClick={() => setIsOpen(false)}
    >
      <div className={styles.modal} onClick={event => event.stopPropagation()}>
        <div className={styles.searchBar}>
          <span className={styles.shortcutHint}>⌘K</span>
          <input
            ref={inputRef}
            value={query}
            onChange={event => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder={
              language === "CN"
                ? "搜索车型、理想 L6/L9、手册、邀请函、宣传单或规范..."
                : "Search vehicles, Li L6/L9, brochures, VIP invite, guidelines..."
            }
          />
          <button type="button" className={styles.closeBtn} onClick={() => setIsOpen(false)}>
            ESC
          </button>
        </div>

        <div className={styles.results}>
          {loading && !data ? (
            <p className={styles.empty}>{language === "CN" ? "正在加载索引..." : "Loading index..."}</p>
          ) : entries.length ? (
            entries.map((entry, idx) => (
              <button
                key={entry.id}
                type="button"
                className={`${styles.resultItem} ${idx === activeIndex ? styles.resultItemActive : ""}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => openEntry(entry)}
              >
                <div className={styles.resultCopy}>
                  <span className={styles.resultGroup}>{entry.group}</span>
                  <strong>{entry.title}</strong>
                  {entry.subtitle ? <small>{entry.subtitle}</small> : null}
                </div>
                <span className={styles.resultBadge}>{entry.badge}</span>
              </button>
            ))
          ) : (
            <p className={styles.empty}>
              {language === "CN" ? "未找到匹配资源，试试输入 L6、Tiggo 7 或 邀请函。" : "No matching items. Try L6, Tiggo 7, or VIP."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
