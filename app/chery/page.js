import Link from "next/link";
import FilterableVehicleMaterials from "../../components/FilterableVehicleMaterials";
import { getVehicleMaterials, groupByVehicle } from "../../lib/data";

export const metadata = {
  title: "Chery Hub — Tiggo 9, Tiggo V, Tiggo 8 Pro, Himla & Vehicle Materials",
  description:
    "Browse Chery Nigeria and iCAUR vehicle marketing materials: specification sheets, brochures, photos, videos, and sales training assets.",
};

export default async function CheryHubPage() {
  const materials = await getVehicleMaterials();
  const cheryGroupVehicles = groupByVehicle(materials).filter(
    vehicle => vehicle.brand === "Chery" || vehicle.brand === "iCAUR"
  );

  return (
    <div className="portalPage">
      <div className="compactPageHeader">
        <div>
          <span className="compactBreadcrumb">
            <Link href="/">
              <span className="en">Home</span>
              <span className="cn">返回首页</span>
            </Link>
          </span>
          <h1>
            <span className="en">Chery &amp; iCAUR Nigeria</span>
            <span className="cn">奇瑞与 iCAUR 车型资料库</span>
          </h1>
          <p>
            <span className="en">
              Tiggo 9, Tiggo 9 2WD, Tiggo V, Tiggo 8 Pro, Chery Q, Tiggo 4, Himla, Tiggo 2 Pro, Arrizo 5, iCAUR V23 &amp; Tiggo 7 NEW.
            </span>
            <span className="cn">
              涵盖 Tiggo 9、Tiggo 9 2WD、Tiggo V、Tiggo 8 Pro、Chery Q、Tiggo 4、Himla、Tiggo 2 Pro、Arrizo 5、iCAUR V23 与 Tiggo 7 NEW。
            </span>
          </p>
        </div>
        <div className="compactHeaderActions">
          <Link href="/chinese-dealer-brochure" className="primaryLink">
            <span className="en">Brochure Studio</span>
            <span className="cn">奇瑞宣传单工坊</span>
          </Link>
          <Link href="/liauto" className="back-btn small-btn">
            <span className="en">Li Auto Hub</span>
            <span className="cn">理想专区</span>
          </Link>
        </div>
      </div>

      <FilterableVehicleMaterials
        vehicles={cheryGroupVehicles}
        scopeBrands={["Chery", "iCAUR"]}
        embedded
      />
    </div>
  );
}
