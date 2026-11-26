"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { classifyAssetPolicy } from "../lib/assetPolicy";
import { slugify } from "../lib/data";
import AssetActionRow from "./AssetActionRow";
import useLanguage from "./useLanguage";
import styles from "./LiAutoHub.module.css";

const copy = {
  EN: {
    eyebrow: "CARLOHA NIGERIA × LI AUTO",
    title: "Li Auto Dealer Hub",
    subtitle:
      "2024/2025 Li L6 & Li L9 — verified one-page spec sheets, high-res photos & videos, VIP invitations, and internal showroom talking points.",
    studioSheetBtn: "Open Li Auto Flagship Sheet",
    vipInviteBtn: "Generate VIP Invitation (A5)",
    modelsTitle: "2024 / 2025 Flagship Models",
    modelsSubtitle: "Strictly isolated to 2024/2025 launch specs. Never mix Pro trims or 2026+ assets.",
    batteryLabel: "Energy",
    rangeLabel: "Range",
    powerLabel: "Output",
    suspensionLabel: "Suspension",
    highlightsLabel: "Key Features",
    benchmarksLabel: "Approved Benchmarks",
    createSheet: "Create Flagship Sheet",
    viewModelAssets: "Model Page",
    backToPortals: "Back to Home",
    switchTitle: "Switch to another brand",
    switchSubtitle: "Visit Chery vehicle libraries or Carloha corporate tools.",
    docsTitle: "Dealer Materials & Media Library",
    docsSubtitle:
      "Customer-safe PDFs allow 1-tap WhatsApp sending; folders open in Drive; sales scripts stay internal only.",
    filters: [
      ["ALL", "All (7)"],
      ["media", "Photos & Videos"],
      ["spec", "Spec Sheet & Invites"],
      ["scripts", "Sales Scripts (Internal)"],
    ],
    unlockedBadge: "Internal Access Unlocked",
    lockedBadge: "Internal Documents Locked",
    unlockHint: "Enter the internal access key to unlock internal documents.",
    unconfiguredHint: "Server access key (INTERNAL_ACCESS_KEY or INSIGHTS_ACCESS_KEY) is not configured yet.",
    keyPlaceholder: "Enter internal access key...",
    unlockBtn: "Unlock Internal",
    unlockingBtn: "Verifying...",
    lockBtn: "Lock Internal",
    lockedNotice: "Internal Only — Unlock above to access link",
    guardrailsTitle: "Compliance & HQ-VI P62 Rules",
    guardrailsSubtitle: "Mandatory rules for showroom staff, agencies, and digital deliverables.",
  },
  CN: {
    eyebrow: "CARLOHA NIGERIA × 理想汽车",
    title: "理想汽车经销商实战专区",
    subtitle:
      "2024/2025 款 Li L6 与 Li L9 — 仅保留一页纸配置表、官图视频、VIP 邀请函与内部销售话术，严格区分可外发与仅内部文件。",
    studioSheetBtn: "制作理想旗舰报价单",
    vipInviteBtn: "生成 VIP 品鉴邀请函 (A5)",
    modelsTitle: "2024 / 2025 首发阵容",
    modelsSubtitle: "严格隔离为 24/25 首发版型（Max / Ultra 见配置表），严禁混用 2026 换代资料。",
    batteryLabel: "能源规格",
    rangeLabel: "续航里程",
    powerLabel: "动力性能",
    suspensionLabel: "底盘悬架",
    highlightsLabel: "核心配置",
    benchmarksLabel: "对标竞品",
    createSheet: "生成车型单页",
    viewModelAssets: "车型详情页",
    backToPortals: "返回首页",
    switchTitle: "切换其他品牌",
    switchSubtitle: "可前往奇瑞全系车型资料库或卡洛哈常用工具。",
    docsTitle: "经销商实战资料与官图视频库",
    docsSubtitle:
      "单文件支持一键发 WhatsApp；文件夹请打开后挑选单图；话术与攻防卡严格禁止外发。",
    filters: [
      ["ALL", "全部 (7)"],
      ["media", "图片与视频"],
      ["spec", "配置表与邀请函"],
      ["scripts", "销售话术（仅内部）"],
    ],
    unlockedBadge: "已解锁仅内部资料",
    lockedBadge: "内部机密资料已锁定",
    unlockHint: "输入内部访问口令即可解锁仅内部文件。",
    unconfiguredHint: "服务端尚未配置访问口令（INTERNAL_ACCESS_KEY 或 INSIGHTS_ACCESS_KEY）。",
    keyPlaceholder: "输入内部访问口令...",
    unlockBtn: "解锁内部资料",
    unlockingBtn: "验证中...",
    lockBtn: "重新锁定",
    lockedNotice: "仅限内部 — 请先在上方解锁",
    guardrailsTitle: "合规与 HQ-VI P62 规范红线",
    guardrailsSubtitle: "所有内部销售、代理商及对外物料必须严格遵守以下基准。",
  },
};

export default function LiAutoHubClient({
  models = [],
  documents = [],
  guardrails = [],
  initialUnlocked = false,
  authConfigured = false,
}) {
  const language = useLanguage();
  const router = useRouter();
  const t = copy[language] || copy.EN;

  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [accessKey, setAccessKey] = useState("");
  const [authStatus, setAuthStatus] = useState("idle");
  const [authError, setAuthError] = useState("");

  const hasInternalDocs = useMemo(
    () => documents.some(doc => doc.visibility === "Internal"),
    [documents]
  );

  const filteredDocuments = useMemo(() => {
    if (categoryFilter === "ALL") return documents;
    return documents.filter(
      doc => doc.category === categoryFilter || doc.visibility === categoryFilter
    );
  }, [documents, categoryFilter]);

  async function handleUnlock(event) {
    event.preventDefault();
    if (!accessKey.trim() || authStatus === "loading") return;
    setAuthStatus("loading");
    setAuthError("");

    try {
      const response = await fetch("/api/internal-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: accessKey }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Unable to unlock.");
      }
      setAccessKey("");
      setAuthStatus("idle");
      router.refresh();
    } catch (error) {
      setAuthStatus("idle");
      setAuthError(error.message || "Invalid access key.");
    }
  }

  async function handleLock() {
    setAuthStatus("loading");
    setAuthError("");
    try {
      await fetch("/api/internal-auth", { method: "DELETE" });
      router.refresh();
    } finally {
      setAuthStatus("idle");
    }
  }

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <Link href="/" className={styles.heroBreadcrumb}>
          {t.backToPortals}
        </Link>
        <p className={styles.eyebrow}>{t.eyebrow}</p>
        <h1>{t.title}</h1>
        <p className={styles.subtitle}>{t.subtitle}</p>
        <div className={styles.heroActions}>
          <Link
            className={styles.heroPrimaryBtn}
            href="/chinese-dealer-brochure?template=liAutoBrochure&model=liL6Max"
          >
            {t.studioSheetBtn}
          </Link>
          <Link
            className={styles.heroSecondaryBtn}
            href="/chinese-dealer-brochure?template=vipInvitation"
          >
            {t.vipInviteBtn}
          </Link>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2>{t.modelsTitle}</h2>
          <p>{t.modelsSubtitle}</p>
        </div>
        <div className={styles.modelsGrid}>
          {models.map(model => (
            <article className={styles.modelCard} key={model.id}>
              {model.image ? (
                <div className={styles.modelPhotoWrap}>
                  <img src={model.image} alt={model.displayName || model.name} />
                </div>
              ) : null}
              <div className={styles.modelCardTop}>
                <div>
                  <span className={styles.modelYear}>
                    {model.trimNote?.[language] || model.year}
                  </span>
                  <h3>{model.displayName || model.name}</h3>
                </div>
                <span className={styles.seatBadge}>{model.seats[language]}</span>
              </div>
              <p className={styles.positioning}>{model.positioning[language]}</p>
              <dl className={styles.specList}>
                <div>
                  <dt>{t.batteryLabel}</dt>
                  <dd>{model.batteryTank}</dd>
                </div>
                <div>
                  <dt>{t.rangeLabel}</dt>
                  <dd>{model.range}</dd>
                </div>
                <div>
                  <dt>{t.powerLabel}</dt>
                  <dd>{model.powertrain}</dd>
                </div>
                <div>
                  <dt>{t.suspensionLabel}</dt>
                  <dd>{model.suspension[language]}</dd>
                </div>
                <div>
                  <dt>{t.highlightsLabel}</dt>
                  <dd>{model.highlights[language]}</dd>
                </div>
                <div>
                  <dt>{t.benchmarksLabel}</dt>
                  <dd>{model.benchmarks}</dd>
                </div>
              </dl>
              <div className={styles.modelActions}>
                <Link className={styles.modelBtn} href={model.studioHref}>
                  {t.createSheet}
                </Link>
                <Link
                  className={styles.modelSecondaryBtn}
                  href={`/vehicles/${slugify(model.name)}`}
                >
                  {t.viewModelAssets}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2>{t.docsTitle}</h2>
          <p>{t.docsSubtitle}</p>
        </div>

        {hasInternalDocs ? (
          <>
            <div className={styles.authBar}>
              <div className={styles.authStatus}>
                <span
                  className={`${styles.authDot} ${initialUnlocked ? styles.authDotUnlocked : ""}`}
                />
                <div>
                  <strong>{initialUnlocked ? t.unlockedBadge : t.lockedBadge}</strong>
                  <p>{authConfigured ? t.unlockHint : t.unconfiguredHint}</p>
                </div>
              </div>
              {authConfigured ? (
                initialUnlocked ? (
                  <button
                    type="button"
                    className={styles.lockBtn}
                    onClick={handleLock}
                    disabled={authStatus === "loading"}
                  >
                    {t.lockBtn}
                  </button>
                ) : (
                  <form className={styles.unlockForm} onSubmit={handleUnlock}>
                    <input
                      type="password"
                      value={accessKey}
                      onChange={event => setAccessKey(event.target.value)}
                      placeholder={t.keyPlaceholder}
                      aria-label={t.keyPlaceholder}
                    />
                    <button
                      type="submit"
                      disabled={authStatus === "loading" || !accessKey.trim()}
                    >
                      {authStatus === "loading" ? t.unlockingBtn : t.unlockBtn}
                    </button>
                  </form>
                )
              ) : null}
            </div>
            {authError ? <p className={styles.authError}>{authError}</p> : null}
          </>
        ) : null}

        <div className={styles.filterTabs} role="tablist" aria-label={t.docsTitle}>
          {t.filters.map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={categoryFilter === value}
              className={categoryFilter === value ? styles.filterTabActive : ""}
              onClick={() => setCategoryFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className={styles.docsGrid}>
          {filteredDocuments.map(doc => {
            const policyMeta = classifyAssetPolicy({
              url: doc.enUrl || doc.cnUrl,
              format: doc.format,
              visibility: doc.visibility,
              code: doc.code,
            });
            const resolvedPolicy = doc.policy || policyMeta.policy;

            const assetPayload = {
              id: `liauto:${doc.code}`,
              code: doc.code,
              policy: resolvedPolicy,
              visibility: doc.visibility,
              format: doc.format,
              title: doc.title,
              description: doc.description,
              url: doc.enUrl,
              cnUrl: doc.cnUrl,
              vehicle: "Li Auto",
            };

            return (
              <article className={styles.docCard} key={doc.code}>
                <div className={styles.docTop}>
                  <span className={styles.docCode}>{doc.code}</span>
                  <div className={styles.docBadges}>
                    <span className={`policyPill policyPill_${resolvedPolicy}`}>
                      {policyMeta.badge[language]}
                    </span>
                    {!(resolvedPolicy === "folder" && doc.format === "Folder") ? (
                      <span className={styles.formatBadge}>{doc.format}</span>
                    ) : null}
                  </div>
                </div>
                <h3>{doc.title[language]}</h3>
                <p className={styles.docDesc}>{doc.description[language]}</p>

                {doc.locked ? (
                  <div className={styles.lockedRow}>{t.lockedNotice}</div>
                ) : (
                  <AssetActionRow asset={assetPayload} brand="Li Auto" variant="sheet" />
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2>{t.guardrailsTitle}</h2>
          <p>{t.guardrailsSubtitle}</p>
        </div>
        <div className={styles.guardrailsGrid}>
          {guardrails.map((item, idx) => (
            <article className={styles.guardrailCard} key={item.label.EN}>
              <div className={styles.guardrailTop}>
                <span>{String(idx + 1).padStart(2, "0")}</span>
                <strong>{item.label[language]}</strong>
              </div>
              <h3>{item.title[language]}</h3>
              <p>{item.detail[language]}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="portalQuickSwitch" aria-label="Switch brand portal">
        <div>
          <strong>{t.switchTitle}</strong>
          <p>{t.switchSubtitle}</p>
        </div>
        <div className="portalSwitchLinks">
          <Link href="/chery" className="back-btn small-btn">
            {language === "CN" ? "奇瑞车型库" : "Chery Lineup"}
          </Link>
          <Link href="/carloha" className="back-btn small-btn">
            {language === "CN" ? "卡洛哈工具" : "Carloha Tools"}
          </Link>
        </div>
      </section>
    </div>
  );
}
