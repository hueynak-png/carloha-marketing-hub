import Link from "next/link";
import { cookies } from "next/headers.js";
import AssetActionRow from "../../../components/AssetActionRow";
import OptimizedImage from "../../../components/OptimizedImage";
import { classifyAssetPolicy, collapseVehicleAssets } from "../../../lib/assetPolicy";
import { BRAND_META } from "../../../lib/brands";
import { getVehicleImageClass, getVehicleMaterials, groupByVehicle, redactInternalMaterials, slugify } from "../../../lib/data";
import { isInternalUnlocked } from "../../../lib/internalAuth";
import { redactLiAutoCatalog } from "../../../lib/liAutoData";
import { siteCopy } from "../../../lib/siteCopy";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const materials = await getVehicleMaterials();
  return groupByVehicle(materials).map(v => ({ slug: slugify(v.vehicle) }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const materials = await getVehicleMaterials();
  const vehicle = groupByVehicle(materials).find(v => slugify(v.vehicle) === slug);
  const name = vehicle?.vehicle || slug;
  return {
    title: `${name} — Vehicle Materials`,
    description: `Official marketing materials for ${name}: brochures, photos, videos, and training assets. Carloha Nigeria.`,
  };
}

export default async function VehicleDetail({ params }) {
  const { slug } = await params;
  const cookieStore = await cookies();
  const unlocked = await isInternalUnlocked(cookieStore);

  const materials = await getVehicleMaterials();
  const vehicle = groupByVehicle(materials).find(
    v => slugify(v.vehicle) === slug
  );

  if (!vehicle) {
    return (
      <>
        <h1><span className="en">{siteCopy.vehicles.notFound.EN}</span><span className="cn">{siteCopy.vehicles.notFound.CN}</span></h1>
        <Link href="/chery" className="back-btn">
          <span className="en">Back to Chery Lineup</span>
          <span className="cn">返回奇瑞车型库</span>
        </Link>
      </>
    );
  }

  const brandMeta = BRAND_META[vehicle.brand] || BRAND_META.Chery;
  const isLiAuto = vehicle.brand === "Li Auto";
  const safeItems = redactInternalMaterials(vehicle.items, unlocked);
  const collapsedAssets = isLiAuto
    ? redactLiAutoCatalog(unlocked)
        .filter(doc => !doc.locked)
        .map(doc => {
          const policyMeta = classifyAssetPolicy({
            url: doc.enUrl || doc.cnUrl,
            format: doc.format,
            visibility: doc.visibility,
            code: doc.code,
          });
          return {
            id: `liauto:${doc.code}`,
            code: doc.code,
            policy: doc.policy || policyMeta.policy,
            visibility: doc.visibility,
            format: doc.format,
            title: doc.title,
            description: doc.description,
            url: doc.enUrl,
            cnUrl: doc.cnUrl || "",
            lastUpdated: vehicle.lastUpdated || "2026-11",
            vehicle: vehicle.vehicle,
            badge: policyMeta.badge,
          };
        })
    : collapseVehicleAssets(safeItems, vehicle.vehicle);
  const comingSoonItems = isLiAuto
    ? []
    : safeItems.filter(
        item => item.Status === "Coming Soon" || !item["Google Drive Link"] || item["Google Drive Link"] === "Coming Soon"
      );
  const displayTitle =
    vehicle.vehicle === "Li L6 Max"
      ? "Li L6"
      : vehicle.vehicle === "Li L9 Ultra"
      ? "Li L9"
      : vehicle.vehicle;

  return (
    <div className="portalPage">
      <div className="detailHeader" data-brand={vehicle.brand}>
        <div>
          <span
            className="brandBadge detailBrandBadge"
            style={{
              backgroundColor: brandMeta.badgeBg,
              color: brandMeta.badgeText,
              borderColor: brandMeta.badgeBorder,
            }}
          >
            <span className="en">{brandMeta.label.EN}</span>
            <span className="cn">{brandMeta.label.CN}</span>
          </span>
          <h1 className="pageTitle">{displayTitle}</h1>
          {isLiAuto ? (
            <p className="muted">
              <span className="en">
                24/25 Launch Spec: {vehicle.vehicle}, updated {vehicle.lastUpdated || "2026-11"}
              </span>
              <span className="cn">
                24/25 首发规格：{vehicle.vehicle}，更新于 {vehicle.lastUpdated || "2026-11"}
              </span>
            </p>
          ) : (
            <p className="muted">
              <span className="en">
                Updated {vehicle.lastUpdated || "Coming Soon"}
              </span>
              <span className="cn">
                最近更新：{vehicle.lastUpdated || "即将上线"}
              </span>
            </p>
          )}

          <div className="detailHeaderActions">
            {isLiAuto ? (
              <Link href="/liauto" className="back-btn small-btn">
                <span className="en">Back to Li Auto Hub</span>
                <span className="cn">返回理想专区</span>
              </Link>
            ) : (
              <Link href="/chery" className="back-btn small-btn">
                <span className="en">Back to Chery Lineup</span>
                <span className="cn">返回奇瑞车型库</span>
              </Link>
            )}
          </div>
        </div>

        <div className={`vehicleStage detailVehicleStage ${isLiAuto && vehicle.image ? "vehicleStageFull" : "vehicleStageWhite"}`}>
          {vehicle.image ? (
            <OptimizedImage
              src={vehicle.image}
              alt={displayTitle}
              className={getVehicleImageClass(vehicle.vehicle)}
              sizes="(max-width: 860px) 100vw, 420px"
              priority
            />
          ) : (
            <div className="vehicleStageEmpty">
              <strong>{displayTitle}</strong>
              <span>
                <span className="en">Official photo pending, materials listed below</span>
                <span className="cn">官方实拍待上传，下方可直接获取资料</span>
              </span>
            </div>
          )}
        </div>
      </div>

      <section className="infoBox">
        <h2><span className="en">{siteCopy.vehicles.availableMaterials.EN}</span><span className="cn">{siteCopy.vehicles.availableMaterials.CN}</span></h2>

        {collapsedAssets.length ? (
          <div className="savedListGrid">
            {collapsedAssets.map(asset => (
              <article className="savedItemCard" key={asset.id}>
                <div className="savedItemTop">
                  <span className={`policyPill policyPill_${asset.policy}`}>
                    <span className="en">{asset.badge.EN}</span>
                    <span className="cn">{asset.badge.CN}</span>
                  </span>
                  {asset.lastUpdated ? <span className="actionSheetDate">{asset.lastUpdated}</span> : null}
                </div>
                <h3>
                  <span className="en">{asset.title.EN}</span>
                  <span className="cn">{asset.title.CN}</span>
                </h3>
                {asset.description?.EN || asset.description?.CN ? (
                  <p>
                    <span className="en">{asset.description.EN}</span>
                    <span className="cn">{asset.description.CN}</span>
                  </p>
                ) : null}
                <AssetActionRow asset={asset} brand={vehicle.brand} variant="sheet" />
              </article>
            ))}
          </div>
        ) : (
          <div className="actionSheetEmpty">
            <p>
              <span className="en">Materials for {displayTitle} are coming soon.</span>
              <span className="cn">{displayTitle} 资料包正在准备中。</span>
            </p>
            <Link href={`/request?requestType=New+material+request&vehicle=${encodeURIComponent(vehicle.vehicle)}`} className="primaryLink">
              <span className="en">Request Missing Material</span>
              <span className="cn">申请补充资料</span>
            </Link>
          </div>
        )}

        {comingSoonItems.length > 0 && collapsedAssets.length > 0 ? (
          <details className="upcomingDetailsBox" style={{ marginTop: "20px" }}>
            <summary>
              <span>
                <span className="en">Other Material Categories ({comingSoonItems.length}) — Pending Separate Upload</span>
                <span className="cn">其他分项类目 ({comingSoonItems.length}) — 暂未单独拆包</span>
              </span>
              <em>Coming Soon</em>
            </summary>
            <div className="upcomingDetailsList">
              {comingSoonItems.map(item => (
                <div className="upcomingDetailsRow" key={item["Material Type"]}>
                  <span>{item["Material Type"]}</span>
                  <Link
                    href={`/request?requestType=New+material+request&vehicle=${encodeURIComponent(vehicle.vehicle)}&materialType=${encodeURIComponent(item["Material Type"])}`}
                    className="vehicleDetailTextLink"
                  >
                    <span className="en">Request</span>
                    <span className="cn">申请</span>
                  </Link>
                </div>
              ))}
            </div>
          </details>
        ) : null}
      </section>
    </div>
  );
}
