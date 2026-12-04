"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { collapseVehicleAssets } from "../lib/assetPolicy";
import { BRAND_META, BRAND_ORDER, inferBrand } from "../lib/brands";
import { slugify } from "../lib/data";
import { siteCopy } from "../lib/siteCopy";
import ListingSearchPanel from "./ListingSearchPanel";
import VehicleCard from "./VehicleCard";
import useLanguage from "./useLanguage";

const VEHICLE_ALIASES = [
  ["理想", "li"],
  ["l6", "li l6 max"],
  ["l9", "li l9 ultra"],
  ["qq3", "chery q"],
  ["q3", "chery q"],
  ["tiggov", "tiggo v"],
  ["t1tp", "tiggo v"],
  ["皮卡", "himla"],
];

function normalizeVehicleSearch(raw = "") {
  const lower = String(raw || "").trim().toLowerCase();
  if (!lower) return [];
  const terms = [lower];
  for (const [alias, target] of VEHICLE_ALIASES) {
    if (lower.includes(alias)) terms.push(target);
  }
  return terms;
}

function matchesVehicle(vehicle, terms) {
  if (!terms.length) return true;
  const brand = vehicle.brand || inferBrand(vehicle.vehicle);
  const haystack = [
    brand,
    vehicle.vehicle,
    vehicle.status,
    vehicle.lastUpdated,
    ...(vehicle.items || []).flatMap(item => [
      item["Material Type"],
      item.Title,
      item.Description,
    ]),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return terms.some(term => haystack.includes(term));
}

export default function FilterableVehicleMaterials({
  vehicles,
  scopeBrands = null,
  embedded = false,
  titleOverride,
  introOverride,
}) {
  const language = useLanguage();
  const isCn = language === "CN";
  const [query, setQuery] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [layoutMode, setLayoutMode] = useState("cards"); // cards | list

  const availableBrands = useMemo(
    () => (Array.isArray(scopeBrands) && scopeBrands.length ? scopeBrands : BRAND_ORDER),
    [scopeBrands]
  );

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const brandParam = params.get("brand");
      if (brandParam && availableBrands.includes(brandParam)) {
        setSelectedBrand(brandParam);
      }
    } catch {}
  }, [availableBrands]);

  const searchTerms = useMemo(() => normalizeVehicleSearch(query), [query]);

  const brandCounts = useMemo(() => {
    const counts = { ALL: vehicles.length };
    for (const brandId of availableBrands) {
      counts[brandId] = 0;
    }
    vehicles.forEach(vehicle => {
      const brand = vehicle.brand || inferBrand(vehicle.vehicle);
      counts[brand] = (counts[brand] || 0) + 1;
    });
    return counts;
  }, [vehicles, availableBrands]);

  const filteredVehicles = useMemo(
    () =>
      vehicles.filter(vehicle => {
        const brand = vehicle.brand || inferBrand(vehicle.vehicle);
        if (selectedBrand !== "ALL" && brand !== selectedBrand) return false;
        if (selectedStatus !== "ALL" && vehicle.status !== selectedStatus) return false;
        return matchesVehicle(vehicle, searchTerms);
      }),
    [vehicles, selectedBrand, selectedStatus, searchTerms]
  );

  const allTabLabel = scopeBrands
    ? isCn
      ? "奇瑞系全部"
      : "All Chery Group"
    : isCn
    ? "全部品牌"
    : "All Brands";

  const headingText =
    titleOverride?.[language] ||
    (embedded
      ? isCn
        ? "车型库"
        : "Vehicle Library"
      : siteCopy.vehicles.title[language]);
  const introText =
    introOverride?.[language] ||
    (isCn
      ? "选择车型直接获取官方资料包，手机端可切至紧凑列表快速查找。"
      : "Pick any model to open its verified asset pack or switch to compact list.");

  return (
    <>
      {!embedded ? (
        <div className="pageHeaderWithSearch">
          <div>
            <h1 className="pageTitle">{headingText}</h1>
            <p className="muted">{introText}</p>
          </div>
          <ListingSearchPanel
            language={language}
            label={isCn ? "筛选车型" : "Filter models"}
            value={query}
            onChange={setQuery}
            onClear={() => setQuery("")}
            placeholder={isCn ? "输入 Tiggo V、Tiggo 7、Himla 或 iCAUR…" : "Tiggo V, Tiggo 7, Himla, iCAUR…"}
            resultCount={filteredVehicles.length}
            totalCount={vehicles.length}
          />
        </div>
      ) : null}

      <div className="vehicleFiltersBar">
        <div className="brandFilterTabs" role="tablist" aria-label={isCn ? "按品牌筛选" : "Filter by brand"}>
          <button
            type="button"
            role="tab"
            aria-selected={selectedBrand === "ALL"}
            className={`brandFilterTab ${selectedBrand === "ALL" ? "active" : ""}`}
            onClick={() => setSelectedBrand("ALL")}
          >
            {allTabLabel} ({brandCounts.ALL})
          </button>
          {availableBrands.map(brandId => {
            const meta = BRAND_META[brandId];
            if (!meta) return null;
            return (
              <button
                key={brandId}
                type="button"
                role="tab"
                aria-selected={selectedBrand === brandId}
                className={`brandFilterTab ${selectedBrand === brandId ? "active" : ""} ${brandId === "Li Auto" ? "liAutoTab" : ""}`}
                onClick={() => setSelectedBrand(brandId)}
              >
                {meta.label[language]} ({brandCounts[brandId] || 0})
              </button>
            );
          })}
        </div>

        <div className="vehicleFilterRightControls">
          {embedded ? (
            <div className="inlineVehicleFilterWrap">
              <input
                type="search"
                className="inlineVehicleFilterInput"
                aria-label={isCn ? "搜索车型" : "Filter models"}
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder={isCn ? "筛选 Tiggo V、Tiggo 7、Himla…" : "Filter Tiggo V, Tiggo 7, Himla…"}
              />
            </div>
          ) : null}
          <div className="statusFilterPills" role="group" aria-label={isCn ? "视图模式" : "Layout mode"}>
            <button
              type="button"
              className={`statusFilterPill ${layoutMode === "cards" ? "active" : ""}`}
              onClick={() => setLayoutMode("cards")}
            >
              {isCn ? "大图卡片" : "Cards"}
            </button>
            <button
              type="button"
              className={`statusFilterPill ${layoutMode === "list" ? "active" : ""}`}
              onClick={() => setLayoutMode("list")}
            >
              {isCn ? "紧凑列表" : "List"}
            </button>
          </div>
        </div>
      </div>

      {filteredVehicles.length ? (
        layoutMode === "list" ? (
          <div className="vehicleCompactList">
            {filteredVehicles.map(vehicle => {
              const brand = vehicle.brand || inferBrand(vehicle.vehicle);
              const resolvedAssets = collapseVehicleAssets(vehicle.items, vehicle.vehicle);
              const firstAsset = resolvedAssets[0];
              const summaryText = firstAsset
                ? `${
                    resolvedAssets.length > 1
                      ? isCn
                        ? `${resolvedAssets.length} 项资料`
                        : `${resolvedAssets.length} Assets`
                      : firstAsset.policy === "customer_file"
                      ? isCn
                        ? "单文件"
                        : "Single File"
                      : isCn
                      ? "完整资料包"
                      : "Drive Pack"
                  }${vehicle.lastUpdated ? (isCn ? `，更新于 ${vehicle.lastUpdated}` : `, updated ${vehicle.lastUpdated}`) : ""}`
                : isCn
                ? "资料整理中"
                : "Coming Soon";

              return (
                <div className="vehicleCompactRow" key={vehicle.vehicle}>
                  <div className="vehicleCompactInfo">
                    <Link href={`/vehicles/${slugify(vehicle.vehicle)}`} className="vehicleCompactName">
                      {vehicle.vehicle}
                    </Link>
                    <span>
                      {isCn ? `${brand}，${summaryText}` : `${brand} — ${summaryText}`}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="vehicleCompactBtn"
                    onClick={() =>
                      window.dispatchEvent(
                        new CustomEvent("carloha:open-sheet", {
                          detail: {
                            kicker: brand,
                            title: vehicle.vehicle,
                            brand,
                            assets: resolvedAssets,
                            detailHref: `/vehicles/${slugify(vehicle.vehicle)}`,
                          },
                        })
                      )
                    }
                  >
                    {isCn ? "获取资料" : "Open"}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid">
            {filteredVehicles.map(vehicle => (
              <VehicleCard key={vehicle.vehicle} vehicle={vehicle} />
            ))}
          </div>
        )
      ) : (
        <p className="emptyState">
          {isCn ? "没有找到匹配的车型资料。" : "No matching vehicle materials found."}
        </p>
      )}
    </>
  );
}
