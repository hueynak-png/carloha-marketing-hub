"use client";

import { useState } from "react";
import Link from "next/link";
import OptimizedImage from "./OptimizedImage";
import { collapseVehicleAssets } from "../lib/assetPolicy";
import { CARLOHA_WIKI_URL } from "../lib/config";
import { getVehicleImageClass, slugify } from "../lib/data";
import useLanguage from "./useLanguage";

function ToolIcon({ kind }) {
  const props = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.75",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
  };
  if (kind === "guidelines") {
    return (
      <svg {...props}>
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
      </svg>
    );
  }
  if (kind === "studio") {
    return (
      <svg {...props}>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M3 9h18" />
        <path d="M9 21V9" />
      </svg>
    );
  }
  if (kind === "wiki") {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="9" />
        <path d="M3.6 9h16.8" />
        <path d="M3.6 15h16.8" />
        <path d="M12 3a14.5 14.5 0 0 1 0 18" />
        <path d="M12 3a14.5 14.5 0 0 0 0 18" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

export default function HomePortalClient({
  cheryVehicles = [],
  liAutoModels = [],
  liAutoDocs = [],
}) {
  const language = useLanguage();
  const isCn = language === "CN";
  const [showAllDesktop, setShowAllDesktop] = useState(false);

  function openCherySheet(vehicle) {
    const assets = collapseVehicleAssets(vehicle.items, vehicle.vehicle);
    window.dispatchEvent(
      new CustomEvent("carloha:open-sheet", {
        detail: {
          kicker: vehicle.brand === "iCAUR" ? "iCAUR" : isCn ? "奇瑞汽车" : "Chery",
          title: vehicle.vehicle,
          brand: vehicle.brand,
          assets,
          detailHref: `/vehicles/${slugify(vehicle.vehicle)}`,
        },
      })
    );
  }

  function openLiAutoSheet(model) {
    const mappedDocs = liAutoDocs.map(doc => ({
      id: `liauto:${doc.code}`,
      code: doc.code,
      policy: doc.policy,
      visibility: doc.visibility,
      format: doc.format,
      title: doc.title,
      description: doc.description,
      url: doc.enUrl,
      cnUrl: doc.cnUrl || "",
      vehicle: model.name,
    }));

    window.dispatchEvent(
      new CustomEvent("carloha:open-sheet", {
        detail: {
          kicker: isCn ? "理想汽车" : "Li Auto",
          title: model.displayName || model.name,
          subtitle: model.trimNote?.[language] || model.year,
          brand: "Li Auto",
          assets: mappedDocs,
          detailHref: `/vehicles/${slugify(model.name)}`,
        },
      })
    );
  }

  const carlohaTools = [
    {
      href: "/guidelines",
      external: false,
      icon: "guidelines",
      EN: "Brand Guidelines",
      CN: "品牌使用规范",
      descEn: "Logo usage, brand colors, and Nigeria dealer rules",
      descCn: "标志规范、品牌色值与尼日利亚合规标准",
    },
    {
      href: "/chinese-dealer-brochure",
      external: false,
      icon: "studio",
      EN: "Brochure & VIP Studio",
      CN: "宣传单与邀请函工坊",
      descEn: "Generate printable spec sheets and A5 customer invites",
      descCn: "在线制作可打印车辆单页与 A5 客户邀请函",
    },
    {
      href: CARLOHA_WIKI_URL,
      external: true,
      icon: "wiki",
      EN: "Carloha Wiki",
      CN: "Carloha Wiki",
      descEn: "Company handbook and showroom sales playbooks",
      descCn: "内部销售手册、展厅接待 SOP 与培训资料",
    },
    {
      href: "/request",
      external: false,
      icon: "request",
      EN: "Request / Report Link",
      CN: "需求申请与链接报修",
      descEn: "Request missing files or report expired Drive links",
      descCn: "提交缺失车型物料需求或反馈失效共享链接",
    },
  ];

  const remainingDesktopVehicles = cheryVehicles.slice(8);
  const remainingDesktopCount = remainingDesktopVehicles.length;
  const remainingDesktopNamesCn = remainingDesktopVehicles.map(v => v.vehicle).join("、");
  const remainingDesktopNamesEn = remainingDesktopVehicles.map(v => v.vehicle).join(", ");

  return (
    <div className="homeV3">
      <header className="homeMasthead">
        <div className="homeMastheadCopy">
          <h1>
            {isCn ? "卡洛哈车辆资料室" : "Carloha Vehicle Asset Room"}
          </h1>
          <p>
            {isCn
              ? "按品牌直选车型，一键转发客户版配置单或打开官方媒体文件夹。"
              : "Select a model to send customer-ready PDFs or open official dealer media packs."}
          </p>
        </div>
        <div className="homeQuickJump" aria-label={isCn ? "品牌直达" : "Brand shortcuts"}>
          <Link href="/chery" className="homeJumpBtn">
            {isCn ? "奇瑞与 iCAUR" : "Chery & iCAUR"}
          </Link>
          <Link href="/liauto" className="homeJumpBtn isLiAuto">
            {isCn ? "理想汽车" : "Li Auto"}
          </Link>
          <Link href="/chinese-dealer-brochure" className="homeJumpBtn">
            {isCn ? "宣传单工坊" : "Brochure Studio"}
          </Link>
        </div>
      </header>

      {/* Section 1: Chery Horizontal Vehicle Gallery (Desktop 4x2 + Mobile Swipe) */}
      <section className="homeSection" aria-label="Chery Lineup">
        <div className="homeSectionHeader">
          <h2>{isCn ? "奇瑞与 iCAUR 热门车型" : "Chery & iCAUR Lineup"}</h2>
          <Link href="/chery" className="homeSectionLink">
            {isCn ? `全部 ${cheryVehicles.length} 款` : `All ${cheryVehicles.length} Models`}
          </Link>
        </div>

        <div className="vehicleHorizontalRow">
          {cheryVehicles.map((vehicle, idx) => {
            const resolvedAssets = collapseVehicleAssets(vehicle.items, vehicle.vehicle);
            const firstAsset = resolvedAssets[0];
            const isReady = resolvedAssets.length > 0;
            const summaryText = firstAsset
              ? `${
                  resolvedAssets.length > 1
                    ? isCn
                      ? `${resolvedAssets.length} 项资料`
                      : `${resolvedAssets.length} Assets`
                    : firstAsset.policy === "customer_file"
                    ? isCn
                      ? "独立单文件"
                      : "Single File"
                    : isCn
                    ? "官方资料包"
                    : "Drive Pack"
                }${vehicle.lastUpdated ? (isCn ? `，更新于 ${vehicle.lastUpdated}` : `, updated ${vehicle.lastUpdated}`) : ""}`
              : isCn
              ? "资料整理中"
              : "Coming Soon";
            const isExtraCard = idx >= 8 && !showAllDesktop;

            return (
              <article
                className={`vehicleSlideCard ${isExtraCard ? "isDesktopExtra" : ""}`}
                key={vehicle.vehicle}
              >
                <Link href={`/vehicles/${slugify(vehicle.vehicle)}`} className="vehicleStage vehicleStageWhite">
                  {vehicle.image ? (
                    <OptimizedImage
                      src={vehicle.image}
                      alt={vehicle.vehicle}
                      className={getVehicleImageClass(vehicle.vehicle)}
                      sizes="(max-width: 860px) 78vw, 300px"
                    />
                  ) : (
                    <div className="vehicleStageEmpty">
                      <strong>{vehicle.vehicle}</strong>
                      <span>
                        {isCn
                          ? "官方实拍待上传，下方可获取配置表"
                          : "Photo pending, spec sheet below"}
                      </span>
                    </div>
                  )}
                </Link>

                <div className="vehicleSlideBody">
                  <div className="vehicleSlideHead">
                    <h3>{vehicle.vehicle}</h3>
                    {vehicle.brand !== "Chery" ? <span className="vehicleBrandTag">{vehicle.brand}</span> : null}
                  </div>
                  <p className="vehicleSlideMeta">{summaryText}</p>
                  <button
                    type="button"
                    className={`vehiclePrimaryBtn ${!isReady ? "isMuted" : ""}`}
                    onClick={() => openCherySheet(vehicle)}
                  >
                    {isReady
                      ? isCn
                        ? "获取资料"
                        : "Open Assets"
                      : isCn
                      ? "申请补充资料"
                      : "Request Assets"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {remainingDesktopCount > 0 ? (
          <div className="homeExpandRow">
            <button
              type="button"
              className="homeExpandBtn"
              aria-expanded={showAllDesktop}
              onClick={() => setShowAllDesktop(current => !current)}
            >
              {showAllDesktop
                ? isCn
                  ? "收起部分车型"
                  : "Show fewer models"
                : isCn
                ? `展开其余 ${remainingDesktopCount} 款车型（${remainingDesktopNamesCn}）`
                : `Show ${remainingDesktopCount} more models (${remainingDesktopNamesEn})`}
            </button>
          </div>
        ) : null}
      </section>

      {/* Section 2: Li Auto Flagship Showcase (Strict HQ-VI P62, Direct Green Surface) */}
      <section className="liAutoShowcase" aria-label="Li Auto Flagship Showcase">
        <div className="liAutoShowcaseHead">
          <div>
            <h2>{isCn ? "理想汽车 24/25 旗舰双车" : "Li Auto 24/25 Flagships"}</h2>
            <p>
              {isCn
                ? "一页纸配置表、高清官图视频、VIP 邀请函与展厅销售话术（7 项经销商精选）"
                : "One-page spec sheets, high-res visuals, VIP invitation and showroom sales scripts"}
            </p>
          </div>
          <Link href="/liauto" className="liAutoShowcaseLink">
            {isCn ? `全部 ${liAutoDocs.length} 项资料` : `All ${liAutoDocs.length} Assets`}
          </Link>
        </div>

        <div className="liAutoShowcaseGrid">
          {liAutoModels.map(model => (
            <article className="liAutoShowcaseCard" key={model.id}>
              <Link href={`/vehicles/${slugify(model.name)}`} className="vehicleStage vehicleStageFull">
                <img src={model.image} alt={model.displayName || model.name} loading="lazy" />
              </Link>
              <div className="liAutoShowcaseBody">
                <div className="liAutoShowcaseTop">
                  <h3>{model.displayName || model.name}</h3>
                  <span>{model.seats[language]}</span>
                </div>
                <p className="liAutoTrimNote">{model.trimNote?.[language]}</p>
                <p className="liAutoSpecLine">{model.range} / {model.suspension[language]}</p>
                <button
                  type="button"
                  className="liAutoCardBtn"
                  onClick={() => openLiAutoSheet(model)}
                >
                  {isCn ? `获取 ${liAutoDocs.length} 项经销商资料` : `Open ${liAutoDocs.length} Dealer Assets`}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Section 3: Carloha Brand & Tools Strip (Choice 3A) */}
      <section className="carlohaToolsStrip" aria-label="Carloha Brand Tools">
        <div className="carlohaToolsHead">
          <h2>{isCn ? "卡洛哈常用工具与规范" : "Carloha Brand & Dealer Tools"}</h2>
          <Link href="/carloha" className="homeSectionLink">
            {isCn ? "卡洛哈专区" : "Carloha Hub"}
          </Link>
        </div>

        <div className="carlohaToolsGrid">
          {carlohaTools.map(tool => {
            const content = (
              <>
                <span className="carlohaToolIcon">
                  <ToolIcon kind={tool.icon} />
                </span>
                <div className="carlohaToolCopy">
                  <strong>{tool[language]}</strong>
                  <small>{isCn ? tool.descCn : tool.descEn}</small>
                </div>
              </>
            );
            return tool.external ? (
              <a key={tool.href} href={tool.href} target="_blank" rel="noreferrer" className="carlohaToolItem">
                {content}
              </a>
            ) : (
              <Link key={tool.href} href={tool.href} className="carlohaToolItem">
                {content}
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
