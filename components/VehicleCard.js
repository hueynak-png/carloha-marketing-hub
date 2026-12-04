"use client";

import Link from "next/link";
import OptimizedImage from "./OptimizedImage";
import { collapseVehicleAssets } from "../lib/assetPolicy";
import { inferBrand } from "../lib/brands";
import { getVehicleImageClass, slugify } from "../lib/data";
import useLanguage from "./useLanguage";

export default function VehicleCard({ vehicle }) {
  const language = useLanguage();
  const isCn = language === "CN";
  const brand = vehicle.brand || inferBrand(vehicle.vehicle);
  const resolvedAssets = collapseVehicleAssets(vehicle.items, vehicle.vehicle);
  const firstAsset = resolvedAssets[0];
  const isReady = resolvedAssets.length > 0;
  const isLiAuto = brand === "Li Auto";
  const displayName =
    vehicle.vehicle === "Li L6 Max"
      ? "Li L6"
      : vehicle.vehicle === "Li L9 Ultra"
      ? "Li L9"
      : vehicle.vehicle;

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

  function handleOpenSheet() {
    const kicker = isLiAuto
      ? isCn
        ? "理想汽车"
        : "Li Auto"
      : brand === "iCAUR"
      ? "iCAUR"
      : isCn
      ? "奇瑞汽车"
      : "Chery";
    window.dispatchEvent(
      new CustomEvent("carloha:open-sheet", {
        detail: {
          kicker,
          title: displayName,
          subtitle: isLiAuto ? (vehicle.vehicle === "Li L6 Max" ? "24/25 Launch Spec: Max" : "24/25 Launch Spec: Ultra") : undefined,
          brand,
          assets: resolvedAssets,
          detailHref: `/vehicles/${slugify(vehicle.vehicle)}`,
        },
      })
    );
  }

  return (
    <article className="vehicleCardV3">
      <Link
        href={`/vehicles/${slugify(vehicle.vehicle)}`}
        className={`vehicleStage ${isLiAuto && vehicle.image ? "vehicleStageFull" : "vehicleStageWhite"}`}
      >
        {vehicle.image ? (
          <OptimizedImage
            src={vehicle.image}
            alt={displayName}
            className={getVehicleImageClass(vehicle.vehicle)}
            sizes="(max-width: 860px) 100vw, 360px"
          />
        ) : (
          <div className="vehicleStageEmpty">
            <strong>{displayName}</strong>
            <span>
              {isCn
                ? "官方实拍待上传，下方可获取配置表"
                : "Photo pending, spec sheet below"}
            </span>
          </div>
        )}
      </Link>

      <div className="vehicleCardV3Body">
        <div className="vehicleSlideHead">
          <h3>{displayName}</h3>
          {brand !== "Chery" ? <span className="vehicleBrandTag">{brand}</span> : null}
        </div>
        <p className="vehicleSlideMeta">{summaryText}</p>
        <div className="vehicleCardV3Actions">
          <button
            type="button"
            className={`vehiclePrimaryBtn ${isLiAuto ? "isLiAuto" : ""} ${!isReady ? "isMuted" : ""}`}
            onClick={handleOpenSheet}
          >
            {isReady
              ? isCn
                ? "获取资料"
                : "Open Assets"
              : isCn
              ? "申请资料"
              : "Request"}
          </button>
          <Link href={`/vehicles/${slugify(vehicle.vehicle)}`} className="vehicleDetailTextLink">
            {isCn ? "详情" : "Details"}
          </Link>
        </div>
      </div>
    </article>
  );
}
