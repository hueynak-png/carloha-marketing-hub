"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { classifyAssetPolicy } from "../lib/assetPolicy";
import { getSavedAssets } from "../lib/savedAssets";
import AssetActionRow from "./AssetActionRow";
import useLanguage from "./useLanguage";

export default function SavedAssetsClient() {
  const language = useLanguage();
  const isCn = language === "CN";
  const [items, setItems] = useState([]);
  const [filterMode, setFilterMode] = useState("ALL"); // ALL | STARRED

  useEffect(() => {
    const sync = () => setItems(getSavedAssets());
    sync();
    window.addEventListener("carloha:saved-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("carloha:saved-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const displayed =
    filterMode === "STARRED" ? items.filter(item => item.starred) : items;

  return (
    <div className="portalPage">
      <div className="compactPageHeader">
        <div>
          <h1>{isCn ? "最近与收藏" : "Recent & Saved Assets"}</h1>
          <p>
            {isCn
              ? "你打开、复制或收藏过的高频资料会保留在这里，方便 1 秒再次发给下一位客户。"
              : "Assets you open, copy, share, or star appear here for instant 1-tap reuse."}
          </p>
        </div>
        <div className="statusFilterPills" role="group" aria-label={isCn ? "筛选" : "Filter"}>
          <button
            type="button"
            className={`statusFilterPill ${filterMode === "ALL" ? "active" : ""}`}
            onClick={() => setFilterMode("ALL")}
          >
            {isCn ? `全部记录 (${items.length})` : `All (${items.length})`}
          </button>
          <button
            type="button"
            className={`statusFilterPill ${filterMode === "STARRED" ? "active" : ""}`}
            onClick={() => setFilterMode("STARRED")}
          >
            {isCn
              ? `只看收藏 (${items.filter(i => i.starred).length})`
              : `Starred (${items.filter(i => i.starred).length})`}
          </button>
        </div>
      </div>

      {displayed.length ? (
        <div className="savedListGrid">
          {displayed.map(item => {
            const titleText =
              typeof item.title === "string"
                ? item.title
                : item.title?.[language] || item.title?.EN || "";
            const descText =
              typeof item.description === "string"
                ? item.description
                : item.description?.[language] || item.description?.EN || "";
            const policyMeta = classifyAssetPolicy({
              url: item.url,
              format: item.format,
              visibility: item.visibility,
              materialType: item.materialType,
              code: item.code,
            });

            return (
              <article className="savedItemCard" key={item.id}>
                <div className="savedItemTop">
                  <span className="savedBrandChip">{item.brand || "Carloha"}</span>
                  <span className={`policyPill policyPill_${item.policy || policyMeta.policy}`}>
                    {policyMeta.badge[language]}
                  </span>
                </div>
                <h2>{titleText}</h2>
                {descText ? <p>{descText}</p> : null}
                <AssetActionRow asset={item} brand={item.brand || "Chery"} variant="sheet" />
              </article>
            );
          })}
        </div>
      ) : (
        <div className="emptyStateBox">
          <h2>{isCn ? "暂无收藏或最近记录" : "No saved or recent assets yet"}</h2>
          <p>
            {isCn
              ? "在奇瑞或理想汽车专区点击「★ 收藏」、「复制链接」或「发给客户」后，文件会自动出现在这里。"
              : "Star, copy, or open any asset in Chery or Li Auto Hubs and it will appear here automatically."}
          </p>
          <div className="emptyStateActions">
            <Link href="/chery" className="primaryLink">
              {isCn ? "前往奇瑞车型库" : "Browse Chery"}
            </Link>
            <Link href="/liauto" className="back-btn small-btn">
              {isCn ? "前往理想专区" : "Browse Li Auto"}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
