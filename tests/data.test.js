import test from "node:test";
import assert from "node:assert/strict";

import { normalizeGeneralMaterials, normalizeVehicleMaterials, parseCsv, slugify } from "../lib/data.js";
import { seedVehicleMaterials } from "../lib/seedData.js";

test("parseCsv handles quoted commas", () => {
  const rows = parseCsv('Vehicle,Title\n"Tiggo 9","Brochure, English"');
  assert.equal(rows.length, 1);
  assert.equal(rows[0].Vehicle, "Tiggo 9");
  assert.equal(rows[0].Title, "Brochure, English");
});

test("normalizeVehicleMaterials maps legacy Chery Q names and filters invalid rows", () => {
  const { cleaned, warnings } = normalizeVehicleMaterials([
    { Vehicle: "Q3", "Material Type": "Brochures", Status: "", "Vehicle Image": "/vehicles/qq3.png", "Google Drive Link": "https://drive.google.com/example" },
    { Vehicle: "", "Material Type": "Videos" },
  ]);

  assert.equal(cleaned.length, 1);
  assert.equal(cleaned[0].Vehicle, "Chery Q");
  assert.equal(cleaned[0]["Vehicle Image"], "/vehicles/chery-q.png");
  assert.equal(cleaned[0].Status, "Ready");
  assert.equal(warnings.length, 1);
});

test("normalizeGeneralMaterials keeps valid rows and normalizes status", () => {
  const { cleaned, warnings } = normalizeGeneralMaterials([
    { Category: "Brand Assets", Title: "", Description: "", Status: "", "Google Drive Link": "https://drive.google.com/example" },
    { Category: "", Title: "Bad row" },
  ]);

  assert.equal(cleaned.length, 1);
  assert.equal(cleaned[0].Category, "Brand Assets");
  assert.equal(cleaned[0].Title, "Brand Assets");
  assert.equal(cleaned[0].Status, "Ready");
  assert.equal(warnings.length, 1);
});

test("normalizeVehicleMaterials accepts sheet aliases and Chinese coming-soon status", () => {
  const { cleaned, warnings } = normalizeVehicleMaterials([
    {
      车型: "Tiggo 9",
      资料类型: "Brochures",
      状态: "即将上线",
      资料链接: "",
      最后更新: "2026-05",
    },
  ]);

  assert.equal(cleaned.length, 1);
  assert.equal(cleaned[0].Vehicle, "Tiggo 9");
  assert.equal(cleaned[0]["Material Type"], "Brochures");
  assert.equal(cleaned[0].Status, "Coming Soon");
  assert.equal(cleaned[0]["Google Drive Link"], "Coming Soon");
  assert.equal(cleaned[0]["Last Updated"], "2026-05");
  assert.equal(warnings.length, 0);
});

test("normalizeGeneralMaterials warns when ready rows are missing links", () => {
  const { cleaned, warnings } = normalizeGeneralMaterials([
    { 分类: "Logo", 状态: "Ready", 描述: "Logo files" },
  ]);

  assert.equal(cleaned.length, 1);
  assert.equal(cleaned[0].Category, "Logo");
  assert.equal(cleaned[0].Status, "Ready");
  assert.equal(warnings.length, 1);
  assert.equal(warnings[0].reason, "Ready general material missing Google Drive Link");
});

test("slugify creates stable slugs", () => {
  assert.equal(slugify("Chery Q"), "chery-q");
  assert.equal(slugify("iCAUR V23"), "icaur-v23");
  assert.equal(slugify("Tiggo V"), "tiggo-v");
});

test("normalizeVehicleMaterials normalizes TIGGOV alias and assigns default image", () => {
  const { cleaned, warnings } = normalizeVehicleMaterials([
    { Vehicle: "TIGGOV", "Material Type": "Specification Sheet", "Google Drive Link": "https://docs.google.com/spreadsheets/d/example/preview" },
  ]);

  assert.equal(cleaned.length, 1);
  assert.equal(cleaned[0].Vehicle, "Tiggo V");
  assert.equal(cleaned[0].Brand, "Chery");
  assert.equal(cleaned[0]["Vehicle Image"], "/vehicles/tiggo-v.png");
  assert.equal(warnings.length, 0);
});

test("seedVehicleMaterials covers Tiggo 7, Tiggo 9 2WD, and Chery Q with valid ready links", () => {
  const tiggo7Spec = seedVehicleMaterials.find(
    row => row.Vehicle === "Tiggo 7" && row["Material Type"] === "Specification Sheet"
  );
  assert.ok(tiggo7Spec);
  assert.equal(tiggo7Spec.Status, "Ready");
  assert.match(tiggo7Spec["Google Drive Link"], /^https:\/\/docs\.google\.com\/spreadsheets\//);

  const tiggo92wdBrochure = seedVehicleMaterials.find(
    row => row.Vehicle === "Tiggo 9 2WD" && row["Material Type"] === "Brochures"
  );
  assert.ok(tiggo92wdBrochure);
  assert.equal(tiggo92wdBrochure.Status, "Ready");
  assert.match(tiggo92wdBrochure["Google Drive Link"], /^https:\/\/drive\.google\.com\//);

  const cheryQPhotos = seedVehicleMaterials.find(
    row => row.Vehicle === "Chery Q" && row["Material Type"] === "Official Photos"
  );
  const cheryQTraining = seedVehicleMaterials.find(
    row => row.Vehicle === "Chery Q" && row["Material Type"] === "Training Materials"
  );
  assert.equal(cheryQPhotos?.Status, "Ready");
  assert.equal(cheryQTraining?.Status, "Ready");
  assert.match(cheryQPhotos["Google Drive Link"], /^https:\/\/drive\.google\.com\//);
  assert.match(cheryQTraining["Google Drive Link"], /^https:\/\/drive\.google\.com\//);

  const tiggoVSpec = seedVehicleMaterials.find(
    row => row.Vehicle === "Tiggo V" && row["Material Type"] === "Specification Sheet"
  );
  const tiggoVBrochure = seedVehicleMaterials.find(
    row => row.Vehicle === "Tiggo V" && row["Material Type"] === "Brochures"
  );
  const tiggoVPhotos = seedVehicleMaterials.find(
    row => row.Vehicle === "Tiggo V" && row["Material Type"] === "Official Photos"
  );
  const tiggoVTraining = seedVehicleMaterials.find(
    row => row.Vehicle === "Tiggo V" && row["Material Type"] === "Training Materials"
  );
  assert.equal(tiggoVSpec?.Status, "Ready");
  assert.equal(tiggoVSpec?.["Vehicle Image"], "/vehicles/tiggo-v.png");
  assert.match(tiggoVSpec["Google Drive Link"], /^https:\/\/docs\.google\.com\/spreadsheets\/d\/1vm8Pd1-LXMUOdBcEsxoOyGAa3d2cVbwL\/preview$/);
  assert.match(tiggoVSpec["CN Google Drive Link"], /^https:\/\/docs\.google\.com\/spreadsheets\/d\/1A5-CssjiALU5HYCWhd_ZWlqysPZl_TVk\/preview$/);
  assert.equal(tiggoVBrochure?.Status, "Ready");
  assert.match(tiggoVBrochure["Google Drive Link"], /^https:\/\/drive\.google\.com\/file\/d\/1WfCnwXqWKZGnvJpEDBbza0n-JpRi8o9e\/view/);
  assert.match(tiggoVBrochure["CN Google Drive Link"], /^https:\/\/drive\.google\.com\/file\/d\/1UUo8UeQRf9ElhIo4EZbmsyihgXSjwcca\/view/);
  assert.equal(tiggoVPhotos?.Status, "Ready");
  assert.match(tiggoVPhotos["Google Drive Link"], /^https:\/\/drive\.google\.com\/drive\/folders\/1H6qf_-4fpcbhV90bN3lQnaDwRLlzrS03/);
  assert.equal(tiggoVTraining?.Status, "Ready");
  assert.match(tiggoVTraining["Google Drive Link"], /^https:\/\/drive\.google\.com\/file\/d\/1mpcL7sPAs1LDiZxUU3TfQ3E-VPIdxg5v\/view/);

  const invalidReadyRows = seedVehicleMaterials.filter(
    row => row.Status === "Ready" && (!row["Google Drive Link"] || row["Google Drive Link"] === "Coming Soon")
  );
  assert.equal(invalidReadyRows.length, 0);
});

test("seedVehicleMaterials includes Li L6 Max and Li L9 Ultra with Brand and Visibility metadata", () => {
  const liL6Spec = seedVehicleMaterials.find(
    row => row.Vehicle === "Li L6 Max" && row["Material Type"] === "Specification Sheet"
  );
  const liL9Training = seedVehicleMaterials.find(
    row => row.Vehicle === "Li L9 Ultra" && row["Material Type"] === "Training Materials"
  );
  assert.equal(liL6Spec?.Brand, "Li Auto");
  assert.equal(liL6Spec?.Visibility, "Public");
  assert.equal(liL9Training?.Brand, "Li Auto");
  assert.equal(liL9Training?.Visibility, "Dealer");

  const { cleaned } = normalizeVehicleMaterials([
    { 车型: "Li L6 Max", 资料类型: "Brochures", 品牌: "Li Auto", 密级: "仅内部", 资料链接: "https://drive.google.com/example" },
  ]);
  assert.equal(cleaned[0].Brand, "Li Auto");
  assert.equal(cleaned[0].Visibility, "Internal");
});
