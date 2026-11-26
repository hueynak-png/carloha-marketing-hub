"use client";

import { useEffect, useState } from "react";
import { buildWhatsappShareUrl, classifyAssetPolicy } from "../lib/assetPolicy";
import { isAssetSaved, recordRecentAsset, toggleSavedAsset } from "../lib/savedAssets";
import useLanguage from "./useLanguage";

function trackOpen(meta) {
  if (!meta) return;
  const payload = JSON.stringify({ type: "material_open", ...meta });
  if (navigator.sendBeacon) {
    navigator.sendBeacon("/api/analytics", new Blob([payload], { type: "application/json" }));
    return;
  }
  fetch("/api/analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload,
    keepalive: true,
  }).catch(() => {});
}

export default function AssetActionRow({
  asset,
  brand = "Chery",
  variant = "card", // card | sheet
}) {
  const language = useLanguage();
  const isCn = language === "CN";
  const [copied, setCopied] = useState(false);
  const [starred, setStarred] = useState(false);

  const policyInfo = asset.policy
    ? {
        ...classifyAssetPolicy({
          url: asset.url,
          format: asset.format,
          visibility: asset.visibility,
          materialType: asset.materialType,
          code: asset.code,
        }),
        policy: asset.policy,
        canShareWhatsapp: asset.policy === "customer_file",
        canCopyExternal: asset.policy === "customer_file",
      }
    : classifyAssetPolicy({
        url: asset.url,
        format: asset.format,
        visibility: asset.visibility,
        materialType: asset.materialType,
        code: asset.code,
      });

  const resolvedTitle =
    typeof asset.title === "string"
      ? asset.title
      : asset.title?.[language] || asset.title?.EN || "";

  const activeUrl =
    isCn && asset.cnUrl ? asset.cnUrl : asset.url || asset.cnUrl || "";

  useEffect(() => {
    setStarred(isAssetSaved(asset.id));
    const sync = () => setStarred(isAssetSaved(asset.id));
    window.addEventListener("carloha:saved-updated", sync);
    return () => window.removeEventListener("carloha:saved-updated", sync);
  }, [asset.id]);

  function toSavedPayload() {
    return {
      id: asset.id,
      brand,
      title: asset.title,
      description: asset.description || "",
      url: asset.url || "",
      cnUrl: asset.cnUrl || "",
      format: asset.format || "PDF",
      visibility: asset.visibility || "Public",
      materialType: asset.materialType || "",
      code: asset.code || "",
      policy: policyInfo.policy,
    };
  }

  function handleRecordAndTrack() {
    recordRecentAsset(toSavedPayload());
    trackOpen({
      vehicle: asset.vehicle || "",
      materialType: asset.materialType || asset.format || "",
      title: resolvedTitle,
    });
  }

  async function handleCopy(urlToCopy) {
    if (!urlToCopy) return;
    recordRecentAsset(toSavedPayload());
    try {
      await navigator.clipboard.writeText(urlToCopy);
    } catch {
      // Fallback ignored cleanly on restricted frames.
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function handleToggleStar() {
    const next = toggleSavedAsset(toSavedPayload());
    setStarred(next);
  }

  const isLiAuto = brand === "Li Auto";

  if (!activeUrl) return null;

  return (
    <div className={`assetActionGroup ${variant === "sheet" ? "assetActionGroupSheet" : ""}`}>
      {policyInfo.policy === "internal" ? (
        <div className="assetPolicyWarning">
          <span>
            {isCn ? "仅限内部销售参考，严禁发给客户" : "Internal sales reference only. Do not send to customers."}
          </span>
        </div>
      ) : null}

      <div className="assetActionButtons">
        {policyInfo.policy === "customer_file" ? (
          <>
            <a
              href={buildWhatsappShareUrl(resolvedTitle, activeUrl)}
              target="_blank"
              rel="noreferrer"
              className={`actionBtn actionBtnPrimary ${isLiAuto ? "actionBtnLiAuto" : ""}`}
              onClick={handleRecordAndTrack}
            >
              {isCn ? "发给客户 (WhatsApp)" : "Send via WhatsApp"}
            </a>
            <button
              type="button"
              className="actionBtn actionBtnSecondary"
              onClick={() => handleCopy(activeUrl)}
            >
              {copied ? (isCn ? "已复制 ✓" : "Copied ✓") : isCn ? "复制链接" : "Copy Link"}
            </button>
            <a
              href={asset.url || activeUrl}
              target="_blank"
              rel="noreferrer"
              className="actionBtn actionBtnGhost"
              onClick={handleRecordAndTrack}
            >
              {asset.cnUrl ? (isCn ? "英文原件" : "Open EN") : isCn ? "打开原件" : "Open File"}
            </a>
            {asset.cnUrl ? (
              <a
                href={asset.cnUrl}
                target="_blank"
                rel="noreferrer"
                className="actionBtn actionBtnGhost"
                onClick={handleRecordAndTrack}
              >
                {isCn ? "中文原件" : "Open CN"}
              </a>
            ) : null}
          </>
        ) : null}

        {policyInfo.policy === "folder" ? (
          <>
            <a
              href={activeUrl}
              target="_blank"
              rel="noreferrer"
              className={`actionBtn actionBtnPrimary ${isLiAuto ? "actionBtnLiAuto" : "actionBtnDark"}`}
              onClick={handleRecordAndTrack}
            >
              {isCn ? "打开文件夹取文件" : "Open Folder"}
            </a>
            <button
              type="button"
              className="actionBtn actionBtnSecondary"
              onClick={() => handleCopy(activeUrl)}
            >
              {copied
                ? isCn
                  ? "已复制 ✓"
                  : "Copied ✓"
                : isCn
                ? "复制目录链接"
                : "Copy Folder"}
            </button>
          </>
        ) : null}

        {policyInfo.policy === "internal" ? (
          <>
            <a
              href={asset.url || activeUrl}
              target="_blank"
              rel="noreferrer"
              className={`actionBtn actionBtnPrimary ${isLiAuto ? "actionBtnLiAuto" : "actionBtnDark"}`}
              onClick={handleRecordAndTrack}
            >
              {asset.cnUrl ? (isCn ? "查看英文版" : "View EN") : isCn ? "查看原件" : "View Reference"}
            </a>
            {asset.cnUrl ? (
              <a
                href={asset.cnUrl}
                target="_blank"
                rel="noreferrer"
                className="actionBtn actionBtnSecondary"
                onClick={handleRecordAndTrack}
              >
                {isCn ? "查看中文版" : "View CN"}
              </a>
            ) : null}
          </>
        ) : null}

        <button
          type="button"
          className={`actionBtn actionBtnStar ${starred ? "active" : ""}`}
          onClick={handleToggleStar}
          aria-pressed={starred}
          title={isCn ? "收藏到最近与收藏" : "Save to Favorites"}
        >
          {starred ? (isCn ? "★ 已收藏" : "★ Saved") : isCn ? "☆ 收藏" : "☆ Save"}
        </button>
      </div>
    </div>
  );
}
