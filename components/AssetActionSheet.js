"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { classifyAssetPolicy } from "../lib/assetPolicy";
import AssetActionRow from "./AssetActionRow";
import useLanguage from "./useLanguage";

export default function AssetActionSheet() {
  const language = useLanguage();
  const isCn = language === "CN";
  const [sheet, setSheet] = useState(null);

  useEffect(() => {
    function handleOpen(event) {
      if (event?.detail) {
        setSheet(event.detail);
      }
    }
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setSheet(null);
      }
    }
    window.addEventListener("carloha:open-sheet", handleOpen);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("carloha:open-sheet", handleOpen);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  if (!sheet) return null;

  const assets = Array.isArray(sheet.assets) ? sheet.assets : [];
  const brand = sheet.brand || "Chery";

  return (
    <div
      className="actionSheetBackdrop"
      role="dialog"
      aria-modal="true"
      aria-label={sheet.title}
      onClick={() => setSheet(null)}
    >
      <div className="actionSheet" onClick={event => event.stopPropagation()}>
        <div className="actionSheetHeader">
          <div className="actionSheetHeading">
            {sheet.kicker ? <span className="actionSheetKicker">{sheet.kicker}</span> : null}
            <h2>{sheet.title}</h2>
            {sheet.subtitle ? <p className="actionSheetSubtitle">{sheet.subtitle}</p> : null}
          </div>
          <div className="actionSheetHeaderRight">
            {sheet.detailHref ? (
              <Link
                href={sheet.detailHref}
                className="actionSheetDetailLink"
                onClick={() => setSheet(null)}
              >
                {isCn ? "完整车型页" : "Full Page"}
              </Link>
            ) : null}
            <button
              type="button"
              className="actionSheetClose"
              aria-label={isCn ? "关闭" : "Close"}
              onClick={() => setSheet(null)}
            >
              ×
            </button>
          </div>
        </div>

        <div className="actionSheetBody">
          {assets.length ? (
            assets.map(asset => {
              const titleText =
                typeof asset.title === "string"
                  ? asset.title
                  : asset.title?.[language] || asset.title?.EN || "";
              const descText =
                typeof asset.description === "string"
                  ? asset.description
                  : asset.description?.[language] || asset.description?.EN || "";
              const policyMeta = classifyAssetPolicy({
                url: asset.url,
                format: asset.format,
                visibility: asset.visibility,
                materialType: asset.materialType,
                code: asset.code,
              });
              const policyBadge = asset.badge?.[language] || policyMeta.badge[language];

              return (
                <article className="actionSheetCard" key={asset.id || titleText}>
                  <div className="actionSheetCardTop">
                    <span className={`policyPill policyPill_${asset.policy || policyMeta.policy}`}>
                      {policyBadge}
                    </span>
                    {asset.lastUpdated ? (
                      <span className="actionSheetDate">{asset.lastUpdated}</span>
                    ) : null}
                  </div>
                  <h3>{titleText}</h3>
                  {descText ? <p>{descText}</p> : null}
                  <AssetActionRow asset={asset} brand={brand} variant="sheet" />
                </article>
              );
            })
          ) : (
            <div className="actionSheetEmpty">
              <p>
                {isCn
                  ? "该车型资料包正在整理中，如需急用请提交需求申请。"
                  : "Materials for this vehicle are coming soon. Submit a request if needed urgently."}
              </p>
              <Link href="/request" className="primaryLink" onClick={() => setSheet(null)}>
                {isCn ? "申请缺失资料" : "Request Materials"}
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
