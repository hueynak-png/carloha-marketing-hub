import test from "node:test";
import assert from "node:assert/strict";
import {
  computeSafeExportScale,
  detectUnfilledPlaceholders,
  isPromoPricePlaceholder,
  isPromoPromoPricePlaceholder,
} from "../lib/brochureExportHelpers.js";
import {
  brochureVehicles,
  liAutoBrochureDefaults,
  promotionBrochureDefaults,
  singleVehicleContactDefaults,
  vipInvitationDefaults,
} from "../lib/chineseDealerBrochureData.js";

test("brochure data excludes iCAUR V23 and pre-fills Li Auto hero photos", () => {
  assert.equal("icaurV23" in brochureVehicles, false);
  assert.equal(
    promotionBrochureDefaults.vehicles.some(v => v.id === "promo-icaurv23"),
    false
  );
  assert.equal(promotionBrochureDefaults.vehicles.length, 8);
  assert.ok(
    promotionBrochureDefaults.vehicles.every(
      v => Boolean(v.category?.CN?.trim()) && Boolean(v.category?.EN?.trim())
    )
  );
  const tiggo9TwoWd = promotionBrochureDefaults.vehicles.find(v => v.id === "promo-tiggo9-2wd");
  assert.equal(tiggo9TwoWd?.price?.CN, "45,000美金");
  assert.ok(promotionBrochureDefaults.trustBadge?.CN?.includes("7天维修承诺"));
  assert.ok(promotionBrochureDefaults.trustBadge?.EN?.includes("7-Day Repair Promise"));
  assert.notEqual(promotionBrochureDefaults.subheading?.CN, "CARLOHA NIGERIA LTD");
  assert.equal(promotionBrochureDefaults.showOriginalPrice, true);
  assert.equal(liAutoBrochureDefaults.liL6Max.images[0].src, "/vehicles/li-l6.jpg");
  assert.equal(liAutoBrochureDefaults.liL9Ultra.images[0].src, "/vehicles/li-l9.jpg");
});

test("computeSafeExportScale keeps desktop A4 at preferred scale 4", () => {
  const scale = computeSafeExportScale({
    width: 794,
    height: 1123,
    preferredScale: 4,
    isIOS: false,
  });
  assert.equal(scale, 4);
});

test("computeSafeExportScale caps iOS A4 edge to <= 4096px", () => {
  const scale = computeSafeExportScale({
    width: 794,
    height: 1123,
    preferredScale: 4,
    isIOS: true,
  });
  assert.ok(scale < 4);
  assert.ok(1123 * scale <= 4096);
  assert.ok(794 * scale * 1123 * scale <= 14_000_000);
});

test("computeSafeExportScale caps Promotion List long poster on desktop and iOS", () => {
  const desktopScale = computeSafeExportScale({
    width: 794,
    height: 1620,
    preferredScale: 4,
    isIOS: false,
  });
  assert.ok(794 * desktopScale * 1620 * desktopScale <= 20_000_000);
  assert.ok(1620 * desktopScale <= 8192);

  const iosScale = computeSafeExportScale({
    width: 794,
    height: 1620,
    preferredScale: 4,
    isIOS: true,
  });
  assert.ok(1620 * iosScale <= 4096);
  assert.ok(794 * iosScale * 1620 * iosScale <= 14_000_000);
  assert.ok(iosScale >= 2);
});

test("computeSafeExportScale preserves VIP A5 preferred scale on desktop and iOS", () => {
  const desktopScale = computeSafeExportScale({
    width: 559,
    height: 794,
    preferredScale: 4,
    isIOS: false,
  });
  const iosScale = computeSafeExportScale({
    width: 559,
    height: 794,
    preferredScale: 4,
    isIOS: true,
  });
  assert.equal(desktopScale, 4);
  assert.equal(iosScale, 4);
});

test("detectUnfilledPlaceholders detects defaults and clears once customized across templates", () => {
  // 1. Promotion List
  const promoWarnings = detectUnfilledPlaceholders({
    templateId: "promotionList",
    language: "CN",
    visiblePromoVehicles: promotionBrochureDefaults.vehicles,
    promotionBrochure: promotionBrochureDefaults,
  });
  assert.equal(promoWarnings.length, 2);

  const cleanPromoVehicles = promotionBrochureDefaults.vehicles.map(v => ({
    ...v,
    price: { CN: "45000美金", EN: "USD 45,000" },
    promoPrice: { CN: "43000美金", EN: "USD 43,000" },
  }));
  const cleanPromoWarnings = detectUnfilledPlaceholders({
    templateId: "promotionList",
    language: "EN",
    visiblePromoVehicles: cleanPromoVehicles,
    promotionBrochure: {
      ...promotionBrochureDefaults,
      contactValue: { CN: "张三 +234 801 234 5678", EN: "John +234 801 234 5678" },
    },
  });
  assert.deepEqual(cleanPromoWarnings, []);

  // 1b. Single-price mode ignores hidden original price placeholders
  const promoOnlyVehicles = promotionBrochureDefaults.vehicles.map(v => ({
    ...v,
    promoPrice: { CN: "42,000美金", EN: "USD 42,000" },
  }));
  const hiddenOriginalWarnings = detectUnfilledPlaceholders({
    templateId: "promotionList",
    language: "CN",
    visiblePromoVehicles: promoOnlyVehicles,
    promotionBrochure: {
      ...promotionBrochureDefaults,
      showOriginalPrice: false,
      contactValue: { CN: "张三 +234 801 234 5678", EN: "John +234 801 234 5678" },
    },
  });
  assert.deepEqual(hiddenOriginalWarnings, []);

  assert.equal(isPromoPricePlaceholder("编辑原价"), true);
  assert.equal(isPromoPricePlaceholder("Edit price"), true);
  assert.equal(isPromoPricePlaceholder("45,000美金"), false);
  assert.equal(isPromoPricePlaceholder(""), false);
  assert.equal(isPromoPromoPricePlaceholder("编辑促销价"), true);
  assert.equal(isPromoPromoPricePlaceholder("edit promo price"), true);
  assert.equal(isPromoPromoPricePlaceholder("42,000美金"), false);

  // 2. Li Auto Brochure (hero image is pre-filled, optional sub-slots are empty)
  const liAutoWarnings = detectUnfilledPlaceholders({
    templateId: "liAutoBrochure",
    language: "EN",
    currentLiAutoVehicle: liAutoBrochureDefaults.liL6Max,
  });
  assert.equal(liAutoWarnings.length, 2);

  const liAutoMissingHero = detectUnfilledPlaceholders({
    templateId: "liAutoBrochure",
    language: "EN",
    currentLiAutoVehicle: {
      ...liAutoBrochureDefaults.liL6Max,
      copy: {
        ...liAutoBrochureDefaults.liL6Max.copy,
        EN: {
          ...liAutoBrochureDefaults.liL6Max.copy.EN,
          specs: {
            ...liAutoBrochureDefaults.liL6Max.copy.EN.specs,
            price: "USD 68,000",
            advisor: "Alex Chen · +234 801 234 5678",
          },
        },
      },
      images: liAutoBrochureDefaults.liL6Max.images.map(img => ({ ...img, src: "" })),
    },
  });
  assert.equal(liAutoMissingHero.length, 1);

  const cleanLiAuto = {
    ...liAutoBrochureDefaults.liL6Max,
    copy: {
      ...liAutoBrochureDefaults.liL6Max.copy,
      EN: {
        ...liAutoBrochureDefaults.liL6Max.copy.EN,
        specs: {
          ...liAutoBrochureDefaults.liL6Max.copy.EN.specs,
          price: "USD 68,000",
          advisor: "Alex Chen · +234 801 234 5678",
        },
      },
    },
  };
  assert.deepEqual(
    detectUnfilledPlaceholders({
      templateId: "liAutoBrochure",
      language: "EN",
      currentLiAutoVehicle: cleanLiAuto,
    }),
    []
  );

  // 3. VIP Invitation (still tested for helper completeness)
  const vipWarnings = detectUnfilledPlaceholders({
    templateId: "vipInvitation",
    language: "CN",
    vipInvitation: vipInvitationDefaults,
  });
  assert.equal(vipWarnings.length, 2);

  // 4. Single Vehicle + optional contact bar
  const singleWarnings = detectUnfilledPlaceholders({
    templateId: "singleVehicle",
    language: "CN",
    currentVehicle: brochureVehicles.tiggo9,
    singleVehicleContact: singleVehicleContactDefaults,
  });
  assert.deepEqual(singleWarnings, []);

  const enabledDefaultContactWarnings = detectUnfilledPlaceholders({
    templateId: "singleVehicle",
    language: "CN",
    currentVehicle: brochureVehicles.tiggo9,
    singleVehicleContact: {
      ...singleVehicleContactDefaults,
      enabled: true,
    },
  });
  assert.equal(enabledDefaultContactWarnings.length, 2);

  const cleanContactWarnings = detectUnfilledPlaceholders({
    templateId: "singleVehicle",
    language: "EN",
    currentVehicle: brochureVehicles.tiggo9,
    singleVehicleContact: {
      enabled: true,
      advisorName: { CN: "陈顾问", EN: "Advisor Chen" },
      advisorContact: { CN: "+234 809 111 2222", EN: "+234 809 111 2222" },
      showroomNote: singleVehicleContactDefaults.showroomNote,
    },
  });
  assert.deepEqual(cleanContactWarnings, []);
});
