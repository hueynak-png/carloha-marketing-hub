import HomePortalClient from "../components/HomePortalClient";
import { getVehicleMaterials, groupByVehicle } from "../lib/data";
import { LI_AUTO_DOCUMENTS, LI_AUTO_MODELS } from "../lib/liAutoData";

export default async function Home() {
  const vehicleMaterials = await getVehicleMaterials();
  const grouped = groupByVehicle(vehicleMaterials);
  const cheryVehicles = grouped.filter(
    vehicle => vehicle.brand === "Chery" || vehicle.brand === "iCAUR"
  );

  return (
    <HomePortalClient
      cheryVehicles={cheryVehicles}
      liAutoModels={LI_AUTO_MODELS}
      liAutoDocs={LI_AUTO_DOCUMENTS}
    />
  );
}
