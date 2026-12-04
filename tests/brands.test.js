import test from "node:test";
import assert from "node:assert/strict";

import { inferBrand, normalizeVisibility } from "../lib/brands.js";
import { redactInternalMaterials } from "../lib/data.js";
import { LI_AUTO_DOCUMENTS, redactLiAutoCatalog } from "../lib/liAutoData.js";

test("inferBrand classifies Chery, iCAUR, and Li Auto models accurately", () => {
  assert.equal(inferBrand("Tiggo 9"), "Chery");
  assert.equal(inferBrand("Tiggo 7"), "Chery");
  assert.equal(inferBrand("Tiggo V"), "Chery");
  assert.equal(inferBrand("iCAUR V23"), "iCAUR");
  assert.equal(inferBrand("Li L6 Max"), "Li Auto");
  assert.equal(inferBrand("Li L9 Ultra"), "Li Auto");
  assert.equal(inferBrand("Custom Model", "Li Auto"), "Li Auto");
});

test("normalizeVisibility maps Public, Dealer, and Internal aliases", () => {
  assert.equal(normalizeVisibility(""), "Public");
  assert.equal(normalizeVisibility("Dealer"), "Dealer");
  assert.equal(normalizeVisibility("经销商"), "Dealer");
  assert.equal(normalizeVisibility("Internal"), "Internal");
  assert.equal(normalizeVisibility("仅内部"), "Internal");
});

test("redactInternalMaterials hides Internal Drive URLs unless unlocked", () => {
  const sample = [
    { Vehicle: "Li L6 Max", Visibility: "Public", "Google Drive Link": "https://drive.google.com/public" },
    { Vehicle: "Li L6 Max", Visibility: "Dealer", "Google Drive Link": "https://drive.google.com/dealer" },
    { Vehicle: "Li L6 Max", Visibility: "Internal", "Google Drive Link": "https://drive.google.com/secret" },
  ];

  const locked = redactInternalMaterials(sample, false);
  assert.equal(locked[0]["Google Drive Link"], "https://drive.google.com/public");
  assert.equal(locked[1]["Google Drive Link"], "https://drive.google.com/dealer");
  assert.equal(locked[2]["Google Drive Link"], "");
  assert.equal(locked[2].locked, true);

  const unlocked = redactInternalMaterials(sample, true);
  assert.equal(unlocked[2]["Google Drive Link"], "https://drive.google.com/secret");
});

test("LI_AUTO_DOCUMENTS keeps only dealer-ready assets and redactLiAutoCatalog supports optional Internal redaction", () => {
  const codes = new Set(LI_AUTO_DOCUMENTS.map(doc => doc.code));
  const expectedCodes = ["06", "MEDIA-IMG", "MEDIA-VID", "MEDIA-LOGO", "04", "05", "11A"];
  const removedInternalCodes = ["01", "02", "03", "07", "08", "09", "10", "10A", "11", "12"];

  for (const code of expectedCodes) {
    assert.ok(codes.has(code), `Expected dealer asset ${code} to be present`);
  }
  for (const code of removedInternalCodes) {
    assert.equal(codes.has(code), false, `Expected non-dealer asset ${code} to be excluded`);
  }

  const publicCatalog = redactLiAutoCatalog(false);
  assert.equal(publicCatalog.length, 7);
  for (const doc of publicCatalog) {
    assert.equal(doc.locked, false);
    assert.ok(doc.enUrl || doc.cnUrl, `Expected ${doc.code} to have an accessible Drive URL`);
  }

  const sampleWithInternal = [
    ...LI_AUTO_DOCUMENTS.slice(0, 1),
    { code: "INTERNAL-TEST", visibility: "Internal", enUrl: "https://drive.google.com/secret", cnUrl: "" },
  ];
  const lockedSample = redactLiAutoCatalog(false, sampleWithInternal);
  assert.equal(lockedSample[1].locked, true);
  assert.equal(lockedSample[1].enUrl, "");

  const unlockedSample = redactLiAutoCatalog(true, sampleWithInternal);
  assert.equal(unlockedSample[1].locked, false);
  assert.equal(unlockedSample[1].enUrl, "https://drive.google.com/secret");
});
