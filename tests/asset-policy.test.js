import test from "node:test";
import assert from "node:assert/strict";

import { buildWhatsappShareUrl, classifyAssetPolicy, collapseVehicleAssets } from "../lib/assetPolicy.js";
import { LI_AUTO_DOCUMENTS, LI_AUTO_MODELS } from "../lib/liAutoData.js";
import { seedVehicleMaterials } from "../lib/seedData.js";

test("classifyAssetPolicy enforces 3-tier sharing guardrails", () => {
  const internalScript = classifyAssetPolicy({
    url: "https://drive.google.com/file/d/1U1oZiFnbTCLNMoj1iptlrO76TQY6XUcQ/view",
    format: "PDF",
    visibility: "Dealer",
    code: "04",
  });
  assert.equal(internalScript.policy, "internal");
  assert.equal(internalScript.canShareWhatsapp, false);

  const cheryFolder = classifyAssetPolicy({
    url: "https://drive.google.com/drive/folders/1ZnPuOvzazPDTABAfjhuVOPSTMRyDFBbA?usp=drive_link",
    format: "Folder",
    visibility: "Public",
  });
  assert.equal(cheryFolder.policy, "folder");
  assert.equal(cheryFolder.canShareWhatsapp, false);

  const customerSpec = classifyAssetPolicy({
    url: "https://drive.google.com/file/d/1CbjGYskRGagcWJd3D4tWCyN3aOAFIQkl/view",
    format: "PDF",
    visibility: "Public",
    code: "06",
  });
  assert.equal(customerSpec.policy, "customer_file");
  assert.equal(customerSpec.canShareWhatsapp, true);
});

test("collapseVehicleAssets deduplicates shared Drive folder into 1 pack while preserving distinct links", () => {
  const tiggo9Rows = seedVehicleMaterials.filter(row => row.Vehicle === "Tiggo 9");
  const tiggo9Assets = collapseVehicleAssets(tiggo9Rows, "Tiggo 9");
  assert.equal(tiggo9Assets.length, 1);
  assert.equal(tiggo9Assets[0].policy, "folder");
  assert.ok(tiggo9Assets[0].includedTypes.length >= 6);

  const cheryQRows = seedVehicleMaterials.filter(row => row.Vehicle === "Chery Q");
  const cheryQAssets = collapseVehicleAssets(cheryQRows, "Chery Q");
  assert.equal(cheryQAssets.length, 2);
});

test("Tiggo 7 NEW uses read-only /preview URL and keeps empty Vehicle Image", () => {
  const tiggo7Spec = seedVehicleMaterials.find(
    row => row.Vehicle === "Tiggo 7" && row["Material Type"] === "Specification Sheet"
  );
  assert.ok(tiggo7Spec);
  assert.match(tiggo7Spec["Google Drive Link"], /\/preview$/);
  assert.equal(tiggo7Spec["Vehicle Image"], "");

  const policies = LI_AUTO_DOCUMENTS.map(d => [d.code, d.policy]);
  assert.deepEqual(
    policies.find(([code]) => code === "04"),
    ["04", "internal"]
  );
  assert.deepEqual(
    policies.find(([code]) => code === "05"),
    ["05", "internal"]
  );
  assert.deepEqual(
    policies.find(([code]) => code === "06"),
    ["06", "customer_file"]
  );
  assert.equal(LI_AUTO_MODELS[0].image, "/vehicles/li-l6.jpg");
  assert.equal(LI_AUTO_MODELS[1].image, "/vehicles/li-l9.jpg");
  assert.match(buildWhatsappShareUrl("Spec Sheet", "https://example.com"), /^https:\/\/wa\.me\/\?text=/);

  const tiggo7Assets = collapseVehicleAssets([tiggo7Spec], "Tiggo 7");
  assert.equal(tiggo7Assets[0].badge.CN, "可发客户");
  assert.match(tiggo7Assets[0].title.CN, /配置表/);
});

test("Tiggo V exposes 4 distinct assets with EN/CN links and proper sharing guardrails", () => {
  const tiggoVRows = seedVehicleMaterials.filter(row => row.Vehicle === "Tiggo V");
  const tiggoVAssets = collapseVehicleAssets(tiggoVRows, "Tiggo V");
  assert.equal(tiggoVAssets.length, 4);

  const byType = Object.fromEntries(tiggoVAssets.map(asset => [asset.materialType, asset]));
  assert.equal(byType["Specification Sheet"].policy, "customer_file");
  assert.equal(byType["Specification Sheet"].canShareWhatsapp, true);
  assert.match(byType["Specification Sheet"].cnUrl, /1A5-CssjiALU5HYCWhd_ZWlqysPZl_TVk\/preview$/);

  assert.equal(byType.Brochures.policy, "internal");
  assert.equal(byType.Brochures.canShareWhatsapp, false);
  assert.match(byType.Brochures.cnUrl, /1UUo8UeQRf9ElhIo4EZbmsyihgXSjwcca/);

  assert.equal(byType["Official Photos"].policy, "folder");
  assert.equal(byType["Official Photos"].canShareWhatsapp, false);

  assert.equal(byType["Training Materials"].policy, "internal");
  assert.equal(byType["Training Materials"].canShareWhatsapp, false);
});
