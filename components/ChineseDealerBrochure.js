"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  brochureVehicles,
  defaultBrochureVehicleId,
  liAutoBrochureDefaults,
  promotionBrochureDefaults,
  vipInvitationDefaults,
  vipVenuePresets,
} from "../lib/chineseDealerBrochureData";
import styles from "./ChineseDealerBrochure.module.css";

const DRAFT_STORAGE_KEY = "carloha_brochure_studio_draft_v1";
const MAX_UNDO_STEPS = 20;

const specRows = [
  { key: "dimensions", label: { CN: "车身尺寸", EN: "Size" }, marker: "MM" },
  { key: "wheelbase", label: { CN: "轴距", EN: "Wheelbase" }, marker: "MM" },
  { key: "tireSize", label: { CN: "轮胎尺寸", EN: "Tires" }, marker: "R20" },
  { key: "price", label: { CN: "售价", EN: "Price" }, marker: "$" },
  { key: "warranty", label: { CN: "质保", EN: "Warranty" }, marker: "6Y" },
  { key: "maintenance", label: { CN: "送免费保养", EN: "Maintenance" }, marker: "24X" },
];

const liAutoSpecRows = [
  { key: "energy", label: { CN: "能源系统", EN: "Energy" } },
  { key: "range", label: { CN: "续航表现", EN: "Range" } },
  { key: "powertrain", label: { CN: "动力与加速", EN: "Powertrain" } },
  { key: "suspension", label: { CN: "悬架规格", EN: "Suspension" } },
  { key: "features", label: { CN: "旗舰配置", EN: "Highlights" } },
  { key: "benchmarks", label: { CN: "对标竞品", EN: "Benchmarks" } },
  { key: "warranty", label: { CN: "质保基准", EN: "Warranty" } },
];

const promotionLabels = {
  specsTitle: { CN: "车辆亮点", EN: "SPECIFICATIONS" },
  price: { CN: "原价", EN: "PRICE" },
  promoPrice: { CN: "促销 / 预订价", EN: "PROMO / PRE ORDER" },
};

const studioCopy = {
  CN: {
    backToHub: "返回资料中心",
    productLabel: "Carloha Marketing Hub",
    studioTitle: "经销商宣传单工坊",
    studioSubtitle: "在线编辑图文、理想旗舰单页与 VIP 邀请函，一键导出高清图片或 PDF。",
    exportPng: "导出图片 (PNG)",
    preparingPng: "正在生成图片...",
    downloadPdf: "导出 PDF",
    preparingPdf: "正在生成 PDF...",
    stepsAria: "制作步骤",
    steps: ["选择模板", "编辑文字和图片", "导出 PDF / 图片"],
    savePdf: "保存 PDF",
    savePng: "保存图片",
    cancel: "取消",
    setupEyebrow: "宣传单设置",
    settingsTitle: "模板与参数",
    settingsIntro: "先选择模板类型，再直接在右侧画布中点击编辑。",
    basicsTitle: "基础设置",
    basicsDesc: "选择模板、车型、场地与语言版本。",
    templateLabel: "模板类型",
    templateSingle: "Chery / iCAUR 单车宣传单 (A4)",
    templatePromo: "月度促销清单 (长图)",
    templateLiAuto: "理想汽车旗舰报价单 (A4)",
    templateVip: "VIP 私享品鉴邀请函 (A5)",
    modelLabel: "选择车型",
    venuePresetLabel: "活动场地预设",
    languageLabel: "画布与界面语言",
    languageAria: "宣传单语言",
    editTitle: "编辑与草稿",
    editDesc: "所有内容在右侧画布实时修改，并自动保存到本地。",
    activeCanvas: "当前画布",
    textModeTitle: "文字编辑",
    textModeDesc: "点击画布中的任意文字直接修改",
    imageModeTitle: "图片管理",
    imageModeDesc: "支持上传替换图片，单车模板可拖拽排序",
    draftSaved: "草稿已自动保存",
    draftReady: "默认模板状态",
    undo: "撤销上一步",
    reset: "恢复默认",
    resetConfirm: "确定要恢复默认模板内容吗？当前未导出的修改将被清除。",
    promoVehiclesTitle: "展示车型与排序",
    promoVehiclesDesc: "勾选要在促销长图中展示的车型，并可上下调整顺序。",
    visibleCount: (shown, total) => `已选 ${shown}/${total} 款`,
    moveUp: "上移",
    moveDown: "下移",
    instructionsTitle: "使用说明",
    helpBadge: "提示",
    instructions: [
      "点击画布文字即可直接编辑",
      "单车模板支持拖动图片调整位置",
      "点击图片区域可上传/替换本地 4K 实拍图",
      "修改会自动保存在本机，点“恢复默认”可重置模板",
    ],
    workspaceEyebrow: "画布工作区",
    previewTitle: "实时预览",
    previewDesc: "点击文字或图片即可开始编辑。",
    editingPrefix: "正在编辑",
    previewAriaSuffix: "预览画布",
    drag: "拖动",
    replace: "替换",
    uploadPlaceholder: "点击上传 4K 官方图片",
    replaceAria: label => `替换 ${label} 图片`,
    promoTemplateLabel: "月度促销清单",
    singleTemplateLabel: "Chery 单车宣传单",
    liAutoTemplateLabel: "理想汽车旗舰单页",
    vipTemplateLabel: "VIP 私享邀请函",
    liAutoPriceLabel: "官方指导价",
    liAutoAdvisorLabel: "专属顾问",
    vipDearLabel: "敬呈 / DEAR",
    vipDateLabel: "日期 / DATE",
    vipTimeLabel: "时间 / TIME",
    vipVenueLabel: "场地 / VENUE",
    vipDressLabel: "着装 / DRESS CODE",
    ariaBrochureTitle: "宣传单标题",
    ariaValueSuffix: "数值",
    ariaPromoSubheading: "促销副标题",
    ariaPromoHeading: "促销主标题",
    ariaPromoModelName: "车型名称",
    ariaPromoSpec: "车型卖点",
    ariaPromoPrice: "原价",
    ariaPromoPromoPrice: "促销价",
    ariaPromoFooterNote: index => `底部说明 ${index}`,
    ariaPromoContactLabel: "联系人标签",
    ariaPromoContactValue: "联系方式",
    ariaPromoLocations: "门店地址",
    ariaPromoWebsite: "官方网址",
  },
  EN: {
    backToHub: "Back to Marketing Hub",
    productLabel: "Carloha Marketing Hub",
    studioTitle: "Dealer Brochure Studio",
    studioSubtitle: "Customize Chery brochures, Li Auto flagship sheets & VIP invitations, then export PNG or PDF.",
    exportPng: "Export PNG",
    preparingPng: "Preparing PNG...",
    downloadPdf: "Download PDF",
    preparingPdf: "Preparing PDF...",
    stepsAria: "Creation steps",
    steps: ["Select template", "Edit text and images", "Export PDF / PNG"],
    savePdf: "Save PDF",
    savePng: "Save PNG",
    cancel: "Cancel",
    setupEyebrow: "Brochure setup",
    settingsTitle: "Settings",
    settingsIntro: "Choose the brochure format, then edit directly on the canvas.",
    basicsTitle: "Basics",
    basicsDesc: "Select the template, model, venue and language.",
    templateLabel: "Template",
    templateSingle: "Chery / iCAUR Brochure (A4)",
    templatePromo: "Promotion List",
    templateLiAuto: "Li Auto Flagship Sheet (A4)",
    templateVip: "VIP Preview Invitation (A5)",
    modelLabel: "Model",
    venuePresetLabel: "Venue Preset",
    languageLabel: "Language",
    languageAria: "Brochure language",
    editTitle: "Edit & Draft",
    editDesc: "Edit directly on the preview; changes auto-save locally.",
    activeCanvas: "Active canvas",
    textModeTitle: "Text",
    textModeDesc: "Click any text on the canvas to edit",
    imageModeTitle: "Images",
    imageModeDesc: "Upload or replace images; drag to reorder in standard view",
    draftSaved: "Draft auto-saved",
    draftReady: "Default template",
    undo: "Undo",
    reset: "Reset defaults",
    resetConfirm: "Reset all brochure edits back to the default template?",
    promoVehiclesTitle: "Vehicles in Poster",
    promoVehiclesDesc: "Toggle vehicles to display and reorder them for this poster.",
    visibleCount: (shown, total) => `${shown}/${total} shown`,
    moveUp: "Move up",
    moveDown: "Move down",
    instructionsTitle: "Instructions",
    helpBadge: "Help",
    instructions: [
      "Click text on the canvas to edit",
      "Drag images to reorder in Standard Brochure",
      "Click any image slot to upload 4K photos",
      "Edits auto-save locally; use Reset defaults to restore",
    ],
    workspaceEyebrow: "Canvas workspace",
    previewTitle: "Preview",
    previewDesc: "Click any text or image to start editing.",
    editingPrefix: "Editing",
    previewAriaSuffix: "preview canvas",
    drag: "Drag",
    replace: "Replace",
    uploadPlaceholder: "Click to upload 4K official visual",
    replaceAria: label => `Replace ${label} image`,
    promoTemplateLabel: "Promotion List",
    singleTemplateLabel: "Chery Brochure",
    liAutoTemplateLabel: "Li Auto Flagship Sheet",
    vipTemplateLabel: "VIP Preview Invitation",
    liAutoPriceLabel: "OFFICIAL MSRP",
    liAutoAdvisorLabel: "ADVISORY DESK",
    vipDearLabel: "HONORED GUEST",
    vipDateLabel: "DATE",
    vipTimeLabel: "TIME",
    vipVenueLabel: "VENUE",
    vipDressLabel: "ATTIRE",
    ariaBrochureTitle: "Brochure title",
    ariaValueSuffix: "value",
    ariaPromoSubheading: "Promotion list subheading",
    ariaPromoHeading: "Promotion list heading",
    ariaPromoModelName: "model name",
    ariaPromoSpec: "specification",
    ariaPromoPrice: "price",
    ariaPromoPromoPrice: "promotional price",
    ariaPromoFooterNote: index => `Promotion list footer note ${index}`,
    ariaPromoContactLabel: "Promotion list contact label",
    ariaPromoContactValue: "Promotion list contact value",
    ariaPromoLocations: "Promotion list locations",
    ariaPromoWebsite: "Promotion list website",
  },
};

function getLocalizedValue(value, language) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value[language] ?? value.EN ?? value.CN ?? "";
  }

  return value ?? "";
}

function setLocalizedValue(value, language, nextValue) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return { ...value, [language]: nextValue };
  }

  return { EN: value ?? "", CN: value ?? "", [language]: nextValue };
}

function cloneLocalizedValue(value) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return { ...value };
  }

  return value;
}

function getSpecMarker(row, specs) {
  if (row.key === "tireSize") {
    const sizeMatch = String(specs.tireSize || "").match(/R\s*\d+/i);
    if (sizeMatch) return sizeMatch[0].replace(/\s+/g, "").toUpperCase();

    const inchMatch = String(specs.tireSize || "").match(/(\d{2})\s*(?:-?\s*inch|英寸)/i);
    return inchMatch ? `${inchMatch[1]}IN` : row.marker;
  }

  if (row.key === "maintenance" && specs.maintenance === "待确认") {
    return "?";
  }

  return row.marker;
}

function isIOSDevice() {
  if (typeof navigator === "undefined") return false;

  return /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function trackBrochureExport(meta) {
  const payload = JSON.stringify({
    type: "brochure_export",
    ...meta,
  });

  if (typeof navigator !== "undefined" && navigator.sendBeacon) {
    navigator.sendBeacon("/api/analytics", new Blob([payload], { type: "application/json" }));
    return;
  }

  if (typeof fetch !== "undefined") {
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  }
}

function cloneVehicle(vehicle) {
  return {
    ...vehicle,
    copy: {
      CN: {
        title: vehicle.copy.CN.title,
        specs: { ...vehicle.copy.CN.specs },
      },
      EN: {
        title: vehicle.copy.EN.title,
        specs: { ...vehicle.copy.EN.specs },
      },
    },
    images: vehicle.images.map(image => ({ ...image })),
  };
}

function cloneLiAutoVehicle(vehicle) {
  return {
    ...vehicle,
    copy: {
      CN: {
        ...vehicle.copy.CN,
        specs: { ...vehicle.copy.CN.specs },
      },
      EN: {
        ...vehicle.copy.EN,
        specs: { ...vehicle.copy.EN.specs },
      },
    },
    images: vehicle.images.map(image => ({ ...image })),
  };
}

function cloneVipInvitation(invite) {
  return {
    venuePreset: invite.venuePreset || "ikoyi",
    kicker: cloneLocalizedValue(invite.kicker),
    title: cloneLocalizedValue(invite.title),
    subtitle: cloneLocalizedValue(invite.subtitle),
    guestName: cloneLocalizedValue(invite.guestName),
    venueName: cloneLocalizedValue(invite.venueName),
    venueAddress: cloneLocalizedValue(invite.venueAddress),
    eventDate: cloneLocalizedValue(invite.eventDate),
    eventTime: cloneLocalizedValue(invite.eventTime),
    dressCode: cloneLocalizedValue(invite.dressCode),
    rsvpLabel: cloneLocalizedValue(invite.rsvpLabel),
    rsvpAdvisor: cloneLocalizedValue(invite.rsvpAdvisor),
    rsvpContact: cloneLocalizedValue(invite.rsvpContact),
    footerNote: cloneLocalizedValue(invite.footerNote),
  };
}

function buildInitialVehicleState() {
  return Object.fromEntries(
    Object.entries(brochureVehicles).map(([id, vehicle]) => [id, cloneVehicle(vehicle)]),
  );
}

function buildInitialLiAutoState() {
  return Object.fromEntries(
    Object.entries(liAutoBrochureDefaults).map(([id, vehicle]) => [id, cloneLiAutoVehicle(vehicle)]),
  );
}

function clonePromotionBrochure(brochure) {
  return {
    ...brochure,
    heading: cloneLocalizedValue(brochure.heading),
    subheading: cloneLocalizedValue(brochure.subheading),
    footerNotes: brochure.footerNotes.map(note => cloneLocalizedValue(note)),
    contactLabel: cloneLocalizedValue(brochure.contactLabel),
    contactValue: cloneLocalizedValue(brochure.contactValue),
    locations: cloneLocalizedValue(brochure.locations),
    website: cloneLocalizedValue(brochure.website),
    vehicles: brochure.vehicles.map(vehicle => ({
      ...vehicle,
      enabled: vehicle.enabled !== false,
      name: cloneLocalizedValue(vehicle.name),
      specs: cloneLocalizedValue(vehicle.specs),
      price: cloneLocalizedValue(vehicle.price),
      promoPrice: cloneLocalizedValue(vehicle.promoPrice),
      image: { ...vehicle.image },
      brandLogo: vehicle.brandLogo ? { ...vehicle.brandLogo } : undefined,
    })),
  };
}

function sanitizeImageSrc(src, fallbackSrc) {
  if (!src || String(src).startsWith("data:")) {
    return fallbackSrc;
  }
  return src;
}

function sanitizeVehicleStateForStorage(state) {
  const sanitized = {};
  for (const [id, defaultVehicle] of Object.entries(brochureVehicles)) {
    const currentVehicle = state[id] || cloneVehicle(defaultVehicle);
    const defaultImageMap = new Map(defaultVehicle.images.map(img => [img.id, img.src]));
    sanitized[id] = {
      ...cloneVehicle(currentVehicle),
      images: currentVehicle.images.map(img => ({
        ...img,
        src: sanitizeImageSrc(img.src, defaultImageMap.get(img.id) || img.src),
      })),
    };
  }
  return sanitized;
}

function sanitizeLiAutoStateForStorage(state) {
  const sanitized = {};
  for (const [id, defaultVehicle] of Object.entries(liAutoBrochureDefaults)) {
    const currentVehicle = state[id] || cloneLiAutoVehicle(defaultVehicle);
    sanitized[id] = {
      ...cloneLiAutoVehicle(currentVehicle),
      images: currentVehicle.images.map(img => ({
        ...img,
        src: sanitizeImageSrc(img.src, ""),
      })),
    };
  }
  return sanitized;
}

function sanitizePromotionForStorage(promo) {
  const defaultVehicleImageMap = new Map(
    promotionBrochureDefaults.vehicles.map(v => [v.id, v.image.src])
  );
  const cloned = clonePromotionBrochure(promo);
  return {
    ...cloned,
    vehicles: cloned.vehicles.map(vehicle => ({
      ...vehicle,
      image: {
        ...vehicle.image,
        src: sanitizeImageSrc(vehicle.image?.src, defaultVehicleImageMap.get(vehicle.id) || ""),
      },
    })),
  };
}

function mergeLocalized(savedVal, defaultVal) {
  if (savedVal && typeof savedVal === "object" && !Array.isArray(savedVal)) {
    return {
      EN: savedVal.EN ?? defaultVal?.EN ?? "",
      CN: savedVal.CN ?? defaultVal?.CN ?? "",
    };
  }
  if (typeof savedVal === "string") {
    return { EN: savedVal, CN: savedVal };
  }
  return cloneLocalizedValue(defaultVal);
}

const VALID_TEMPLATES = new Set(["singleVehicle", "promotionList", "liAutoBrochure", "vipInvitation"]);

function mergeSavedDraft(raw) {
  if (!raw || typeof raw !== "object") return null;

  const defaultsByVehicle = buildInitialVehicleState();
  const mergedVehicles = { ...defaultsByVehicle };

  if (raw.vehicleStateById && typeof raw.vehicleStateById === "object") {
    for (const [id, defaultVehicle] of Object.entries(defaultsByVehicle)) {
      const saved = raw.vehicleStateById[id];
      if (!saved || typeof saved !== "object") continue;

      const defaultImgById = new Map(defaultVehicle.images.map(img => [img.id, img]));
      const savedImages = Array.isArray(saved.images)
        ? saved.images
            .filter(img => img && defaultImgById.has(img.id))
            .map(img => {
              const def = defaultImgById.get(img.id);
              return {
                ...def,
                src: sanitizeImageSrc(img.src, def.src),
              };
            })
        : [];
      const seenImageIds = new Set(savedImages.map(img => img.id));
      for (const defImg of defaultVehicle.images) {
        if (!seenImageIds.has(defImg.id)) {
          savedImages.push({ ...defImg });
        }
      }

      mergedVehicles[id] = {
        ...defaultVehicle,
        copy: {
          CN: {
            title: saved.copy?.CN?.title ?? defaultVehicle.copy.CN.title,
            specs: { ...defaultVehicle.copy.CN.specs, ...(saved.copy?.CN?.specs || {}) },
          },
          EN: {
            title: saved.copy?.EN?.title ?? defaultVehicle.copy.EN.title,
            specs: { ...defaultVehicle.copy.EN.specs, ...(saved.copy?.EN?.specs || {}) },
          },
        },
        images: savedImages,
      };
    }
  }

  const defaultsLiAuto = buildInitialLiAutoState();
  const mergedLiAuto = { ...defaultsLiAuto };
  if (raw.liAutoStateById && typeof raw.liAutoStateById === "object") {
    for (const [id, def] of Object.entries(defaultsLiAuto)) {
      const saved = raw.liAutoStateById[id];
      if (!saved || typeof saved !== "object") continue;
      mergedLiAuto[id] = {
        ...def,
        copy: {
          CN: {
            ...def.copy.CN,
            ...(saved.copy?.CN || {}),
            specs: { ...def.copy.CN.specs, ...(saved.copy?.CN?.specs || {}) },
          },
          EN: {
            ...def.copy.EN,
            ...(saved.copy?.EN || {}),
            specs: { ...def.copy.EN.specs, ...(saved.copy?.EN?.specs || {}) },
          },
        },
        images: def.images.map((defImg, idx) => ({
          ...defImg,
          src: sanitizeImageSrc(saved.images?.[idx]?.src, ""),
        })),
      };
    }
  }

  const defaultVip = cloneVipInvitation(vipInvitationDefaults);
  const savedVip = raw.vipInvitation && typeof raw.vipInvitation === "object" ? raw.vipInvitation : null;
  const mergedVip = savedVip
    ? {
        venuePreset: vipVenuePresets[savedVip.venuePreset] ? savedVip.venuePreset : defaultVip.venuePreset,
        kicker: mergeLocalized(savedVip.kicker, defaultVip.kicker),
        title: mergeLocalized(savedVip.title, defaultVip.title),
        subtitle: mergeLocalized(savedVip.subtitle, defaultVip.subtitle),
        guestName: mergeLocalized(savedVip.guestName, defaultVip.guestName),
        venueName: mergeLocalized(savedVip.venueName, defaultVip.venueName),
        venueAddress: mergeLocalized(savedVip.venueAddress, defaultVip.venueAddress),
        eventDate: mergeLocalized(savedVip.eventDate, defaultVip.eventDate),
        eventTime: mergeLocalized(savedVip.eventTime, defaultVip.eventTime),
        dressCode: mergeLocalized(savedVip.dressCode, defaultVip.dressCode),
        rsvpLabel: mergeLocalized(savedVip.rsvpLabel, defaultVip.rsvpLabel),
        rsvpAdvisor: mergeLocalized(savedVip.rsvpAdvisor, defaultVip.rsvpAdvisor),
        rsvpContact: mergeLocalized(savedVip.rsvpContact, defaultVip.rsvpContact),
        footerNote: mergeLocalized(savedVip.footerNote, defaultVip.footerNote),
      }
    : defaultVip;

  const defaultPromo = clonePromotionBrochure(promotionBrochureDefaults);
  let mergedPromo = defaultPromo;

  if (raw.promotionBrochure && typeof raw.promotionBrochure === "object") {
    const savedPromo = raw.promotionBrochure;
    const defaultById = new Map(defaultPromo.vehicles.map(v => [v.id, v]));
    const savedList = Array.isArray(savedPromo.vehicles) ? savedPromo.vehicles : [];
    const seenIds = new Set();
    const mergedPromoVehicles = [];

    for (const savedItem of savedList) {
      if (!savedItem || !defaultById.has(savedItem.id) || seenIds.has(savedItem.id)) continue;
      const def = defaultById.get(savedItem.id);
      seenIds.add(savedItem.id);
      mergedPromoVehicles.push({
        ...def,
        enabled: savedItem.enabled !== false,
        name: mergeLocalized(savedItem.name, def.name),
        specs: mergeLocalized(savedItem.specs, def.specs),
        price: mergeLocalized(savedItem.price, def.price),
        promoPrice: mergeLocalized(savedItem.promoPrice, def.promoPrice),
        image: {
          ...def.image,
          src: sanitizeImageSrc(savedItem.image?.src, def.image.src),
        },
      });
    }

    for (const def of defaultPromo.vehicles) {
      if (!seenIds.has(def.id)) {
        mergedPromoVehicles.push(def);
      }
    }

    mergedPromo = {
      ...defaultPromo,
      heading: mergeLocalized(savedPromo.heading, defaultPromo.heading),
      subheading: mergeLocalized(savedPromo.subheading, defaultPromo.subheading),
      footerNotes: Array.isArray(savedPromo.footerNotes) && savedPromo.footerNotes.length === defaultPromo.footerNotes.length
        ? defaultPromo.footerNotes.map((defNote, idx) => mergeLocalized(savedPromo.footerNotes[idx], defNote))
        : defaultPromo.footerNotes,
      contactLabel: mergeLocalized(savedPromo.contactLabel, defaultPromo.contactLabel),
      contactValue: mergeLocalized(savedPromo.contactValue, defaultPromo.contactValue),
      locations: mergeLocalized(savedPromo.locations, defaultPromo.locations),
      website: mergeLocalized(savedPromo.website, defaultPromo.website),
      vehicles: mergedPromoVehicles,
    };
  }

  return {
    templateId: VALID_TEMPLATES.has(raw.templateId) ? raw.templateId : "singleVehicle",
    selectedVehicleId: raw.selectedVehicleId && mergedVehicles[raw.selectedVehicleId]
      ? raw.selectedVehicleId
      : defaultBrochureVehicleId,
    selectedLiAutoModelId: raw.selectedLiAutoModelId && mergedLiAuto[raw.selectedLiAutoModelId]
      ? raw.selectedLiAutoModelId
      : "liL6Max",
    brochureLanguage: raw.brochureLanguage === "EN" ? "EN" : "CN",
    vehicleStateById: mergedVehicles,
    liAutoStateById: mergedLiAuto,
    vipInvitation: mergedVip,
    promotionBrochure: mergedPromo,
  };
}

function getPromoCanvasHeightPx(vehicleCount) {
  if (vehicleCount === 9) return 2117;
  return Math.max(520, Math.round(330 + vehicleCount * 198));
}

function getPromoPdfHeightMm(vehicleCount, heightPx) {
  if (vehicleCount === 9) return 560;
  return Math.round(210 * (heightPx / 794));
}

function EditableText({ value, className, onChange, multiline = false, ariaLabel = "Editable brochure text" }) {
  function handleBlur(event) {
    const nextValue = event.currentTarget.innerText;
    if (nextValue !== value) {
      onChange(nextValue);
    }
  }

  return (
    <span
      className={`${styles.editableText} ${className || ""}`}
      contentEditable
      role="textbox"
      aria-label={ariaLabel}
      aria-multiline={multiline}
      suppressContentEditableWarning
      suppressHydrationWarning
      spellCheck={false}
      onBlur={handleBlur}
    >
      {value}
    </span>
  );
}

async function waitForImages(root) {
  const images = Array.from(root.querySelectorAll("img"));

  await Promise.all(images.map(async image => {
    if (image.complete && image.naturalWidth > 0) return;

    if (typeof image.decode === "function") {
      try {
        await image.decode();
        return;
      } catch {
        // Fall through to the load/error listeners for browsers that reject decode early.
      }
    }

    await new Promise(resolve => {
      image.addEventListener("load", resolve, { once: true });
      image.addEventListener("error", resolve, { once: true });
    });
  }));
}

function ImageSlot({
  image,
  overlayLogo,
  className,
  dragIndex,
  dropIndex,
  isDragging,
  isDropTarget,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onReplace,
  draggable = true,
  fit = "cover",
  imageShiftY = 0,
  ui,
}) {
  const inputRef = useRef(null);
  const imageRef = useRef(null);
  const slotRef = useRef(null);
  const [slotSize, setSlotSize] = useState(null);
  const [imageSize, setImageSize] = useState(null);

  function updateImageSizeFromElement(element) {
    if (!element?.naturalWidth || !element?.naturalHeight) return;

    setImageSize({
      width: element.naturalWidth,
      height: element.naturalHeight,
    });
  }

  useEffect(() => {
    if (!slotRef.current) return undefined;

    function updateSlotSize() {
      const rect = slotRef.current.getBoundingClientRect();
      setSlotSize({ width: rect.width, height: rect.height });
    }

    updateSlotSize();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateSlotSize);
      observer.observe(slotRef.current);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", updateSlotSize);
    return () => window.removeEventListener("resize", updateSlotSize);
  }, []);

  useEffect(() => {
    const imageElement = imageRef.current;
    if (!imageElement) return undefined;
    const handleLoad = () => updateImageSizeFromElement(imageElement);

    updateImageSizeFromElement(imageElement);
    imageElement.addEventListener("load", handleLoad);

    return () => {
      imageElement.removeEventListener("load", handleLoad);
    };
  }, [image.src]);

  const coverImageStyle = useMemo(() => {
    if (!slotSize || !imageSize || !slotSize.height || !imageSize.height) {
      return { width: "100%", height: "100%" };
    }

    const slotAspect = slotSize.width / slotSize.height;
    const imageAspect = imageSize.width / imageSize.height;

    let baseStyle;

    if (fit === "contain") {
      baseStyle = imageAspect > slotAspect
        ? { width: "100%", height: "auto" }
        : { width: "auto", height: "100%" };
    } else {
      baseStyle = imageAspect > slotAspect
        ? { width: "auto", height: "100%" }
        : { width: "100%", height: "auto" };
    }

    if (imageShiftY !== 0) {
      const yPercent = -50 - imageShiftY * 100;
      const scale = 1 + imageShiftY * 2.2;
      return { ...baseStyle, transform: `translate(-50%, ${yPercent}%) scale(${scale})` };
    }

    return baseStyle;
  }, [fit, imageSize, slotSize, imageShiftY]);

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onReplace(image.id, reader.result);
      }
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  return (
    <figure
      ref={slotRef}
      className={`${styles.imageSlot} ${className || ""} ${isDragging ? styles.dragging : ""} ${isDropTarget ? styles.dropTarget : ""}`}
      draggable={draggable && Boolean(image.src)}
      onDragStart={draggable && image.src ? event => onDragStart(event, dragIndex) : undefined}
      onDragOver={draggable && image.src ? event => onDragOver(event, dropIndex) : undefined}
      onDrop={draggable && image.src ? event => onDrop(event, dropIndex) : undefined}
      onDragEnd={draggable && image.src ? onDragEnd : undefined}
    >
      {image.src ? (
        <img
          ref={imageRef}
          className={styles.imageCanvas}
          src={image.src}
          alt={image.label}
          decoding="async"
          draggable={false}
          style={coverImageStyle}
          onLoad={event => updateImageSizeFromElement(event.currentTarget)}
        />
      ) : (
        <button
          type="button"
          className={styles.emptyUploadSlot}
          onClick={() => inputRef.current?.click()}
        >
          <strong>{image.label}</strong>
          <span>{ui.uploadPlaceholder}</span>
        </button>
      )}
      {overlayLogo ? (
        <img
          className={styles.promoImageLogo}
          src={overlayLogo.src}
          alt={overlayLogo.alt}
          draggable={false}
        />
      ) : null}
      {draggable && image.src ? <span className={styles.dragHint}>{ui.drag}</span> : null}
      <button
        className={styles.replaceButton}
        type="button"
        aria-label={ui.replaceAria(image.label)}
        onClick={() => inputRef.current?.click()}
      >
        {ui.replace}
      </button>
      <input
        ref={inputRef}
        className={styles.fileInput}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
      />
    </figure>
  );
}

function PromotionTemplate({
  brochure,
  visibleVehicles,
  promoHeightPx,
  language,
  ui,
  onUpdate,
  onReplaceImage,
}) {
  function updateField(key, value) {
    onUpdate(current => ({ ...current, [key]: setLocalizedValue(current[key], language, value) }));
  }

  function updateVehicle(vehicleId, key, value) {
    onUpdate(current => ({
      ...current,
      vehicles: current.vehicles.map(vehicle => (
        vehicle.id === vehicleId ? { ...vehicle, [key]: setLocalizedValue(vehicle[key], language, value) } : vehicle
      )),
    }));
  }

  function updateFooterNote(index, value) {
    onUpdate(current => ({
      ...current,
      footerNotes: current.footerNotes.map((note, noteIndex) => (
        noteIndex === index ? setLocalizedValue(note, language, value) : note
      )),
    }));
  }

  return (
    <article
      className={`${styles.a4Page} ${styles.promotionPage}`}
      style={{ height: `${promoHeightPx}px` }}
    >
      <div className={styles.promotionWatermark} />
      <div className={styles.promotionTopRibbon} />
      <div className={styles.promotionSideGlow} />
      <header className={styles.promotionHeader}>
        <img className={styles.promotionLogo} src={brochure.logo} alt="Carloha logo" />
        <EditableText
          value={getLocalizedValue(brochure.subheading, language)}
          ariaLabel={ui.ariaPromoSubheading}
          className={styles.promotionSubheading}
          onChange={value => updateField("subheading", value)}
        />
        <EditableText
          value={getLocalizedValue(brochure.heading, language)}
          ariaLabel={ui.ariaPromoHeading}
          className={styles.promotionHeading}
          onChange={value => updateField("heading", value)}
        />
      </header>

      <section
        className={styles.promotionVehicleList}
        style={{ gridTemplateRows: `repeat(${Math.max(1, visibleVehicles.length)}, minmax(0, 1fr))` }}
      >
        {visibleVehicles.map((vehicle, index) => (
          <article className={styles.promotionVehicle} data-vehicle-id={vehicle.id} key={vehicle.id}>
            <div className={styles.promotionVisual}>
              <span className={styles.promotionVehicleNumber}>{String(index + 1).padStart(2, "0")}</span>
              <EditableText
                value={getLocalizedValue(vehicle.name, language)}
                ariaLabel={`${vehicle.image.label} ${ui.ariaPromoModelName}`}
                className={styles.promotionVehicleName}
                onChange={value => updateVehicle(vehicle.id, "name", value)}
              />
              <ImageSlot
                image={vehicle.image}
                overlayLogo={vehicle.brandLogo}
                className={styles.promotionVehicleImage}
                onReplace={onReplaceImage}
                draggable={false}
                fit="contain"
                ui={ui}
              />
            </div>
            <div className={styles.promotionDetails}>
              <strong className={styles.promotionSpecsTitle}>{promotionLabels.specsTitle[language]}</strong>
              <EditableText
                value={getLocalizedValue(vehicle.specs, language)}
                ariaLabel={`${vehicle.image.label} ${ui.ariaPromoSpec}`}
                className={styles.promotionSpecs}
                multiline
                onChange={value => updateVehicle(vehicle.id, "specs", value)}
              />
              <div className={styles.promotionPrices}>
                <div>
                  <span>{promotionLabels.price[language]}</span>
                  <EditableText
                    value={getLocalizedValue(vehicle.price, language)}
                    ariaLabel={`${vehicle.image.label} ${ui.ariaPromoPrice}`}
                    className={styles.promotionPrice}
                    onChange={value => updateVehicle(vehicle.id, "price", value)}
                  />
                </div>
                <div>
                  <span>{promotionLabels.promoPrice[language]}</span>
                  <EditableText
                    value={getLocalizedValue(vehicle.promoPrice, language)}
                    ariaLabel={`${vehicle.image.label} ${ui.ariaPromoPromoPrice}`}
                    className={styles.promotionPromoPrice}
                    onChange={value => updateVehicle(vehicle.id, "promoPrice", value)}
                  />
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>

      <footer className={styles.promotionFooter}>
        <div>
          <ul className={styles.promotionNotes}>
            {brochure.footerNotes.map((note, index) => (
              <li key={index}>
                <EditableText
                  value={getLocalizedValue(note, language)}
                  ariaLabel={ui.ariaPromoFooterNote(index + 1)}
                  onChange={value => updateFooterNote(index, value)}
                />
              </li>
            ))}
          </ul>
          <div className={styles.promotionContact}>
            <EditableText
              value={getLocalizedValue(brochure.contactLabel, language)}
              ariaLabel={ui.ariaPromoContactLabel}
              className={styles.promotionContactLabel}
              onChange={value => updateField("contactLabel", value)}
            />
            <EditableText
              value={getLocalizedValue(brochure.contactValue, language)}
              ariaLabel={ui.ariaPromoContactValue}
              className={styles.promotionContactValue}
              onChange={value => updateField("contactValue", value)}
            />
          </div>
        </div>
        <div className={styles.promotionLocations}>
          <EditableText
            value={getLocalizedValue(brochure.locations, language)}
            ariaLabel={ui.ariaPromoLocations}
            multiline
            onChange={value => updateField("locations", value)}
          />
          <EditableText
            value={getLocalizedValue(brochure.website, language)}
            ariaLabel={ui.ariaPromoWebsite}
            className={styles.promotionWebsite}
            onChange={value => updateField("website", value)}
          />
        </div>
      </footer>
      <div className={styles.promotionBottomBar} />
    </article>
  );
}

function LiAutoBrochureTemplate({
  vehicle,
  language,
  ui,
  onUpdateField,
  onUpdateSpec,
  onReplaceImage,
}) {
  const copy = vehicle.copy[language];
  const heroPhoto = vehicle.images[0];
  const subPhotos = vehicle.images.slice(1, 3);

  return (
    <article className={`${styles.a4Page} ${styles.liAutoPage}`}>
      {/* Solid #002D28 flagship header with #FFFFFF text and #CEA472 hairline border (HQ-VI P62) */}
      <header className={styles.liAutoHeader}>
        <div className={styles.liAutoHeaderTop}>
          <EditableText
            value={copy.eyebrow}
            ariaLabel="Li Auto header eyebrow"
            className={styles.liAutoEyebrow}
            onChange={value => onUpdateField("eyebrow", value)}
          />
          <span className={styles.liAutoBrandPill}>LI AUTO × CARLOHA</span>
        </div>
        <EditableText
          value={copy.title}
          ariaLabel="Li Auto model title"
          className={styles.liAutoTitle}
          onChange={value => onUpdateField("title", value)}
        />
        <EditableText
          value={copy.tagline}
          ariaLabel="Li Auto positioning tagline"
          className={styles.liAutoTagline}
          multiline
          onChange={value => onUpdateField("tagline", value)}
        />
      </header>

      <div className={styles.liAutoBody}>
        <div className={styles.liAutoVisualColumn}>
          <ImageSlot
            image={heroPhoto}
            className={styles.liAutoHeroSlot}
            fit="contain"
            draggable={false}
            onReplace={onReplaceImage}
            ui={ui}
          />
          <div className={styles.liAutoSubSlots}>
            {subPhotos.map(img => (
              <ImageSlot
                key={img.id}
                image={img}
                className={styles.liAutoSubSlot}
                fit="contain"
                draggable={false}
                onReplace={onReplaceImage}
                ui={ui}
              />
            ))}
          </div>
          <div className={styles.liAutoPriceCard}>
            <span>{ui.liAutoPriceLabel}</span>
            <EditableText
              value={copy.specs.price}
              ariaLabel="Li Auto price"
              className={styles.liAutoPriceValue}
              onChange={value => onUpdateSpec("price", value)}
            />
          </div>
        </div>

        <div className={styles.liAutoSpecColumn}>
          {liAutoSpecRows.map(row => (
            <div className={styles.liAutoSpecRow} key={row.key}>
              <span className={styles.liAutoSpecLabel}>{row.label[language]}</span>
              <EditableText
                value={copy.specs[row.key]}
                ariaLabel={`${row.label[language]} ${ui.ariaValueSuffix}`}
                className={styles.liAutoSpecValue}
                multiline
                onChange={value => onUpdateSpec(row.key, value)}
              />
            </div>
          ))}
        </div>
      </div>

      <footer className={styles.liAutoFooter}>
        <div>
          <span className={styles.liAutoFooterLabel}>{ui.liAutoAdvisorLabel}</span>
          <EditableText
            value={copy.specs.advisor}
            ariaLabel="Li Auto advisor"
            className={styles.liAutoAdvisorValue}
            onChange={value => onUpdateSpec("advisor", value)}
          />
        </div>
        <img className={styles.liAutoFooterLogo} src="/logo.png" alt="Carloha logo" />
      </footer>
    </article>
  );
}

function VipInvitationTemplate({ invitation, language, ui, onUpdateField }) {
  return (
    <article className={styles.vipPage}>
      {/* Solid #002D28 background, #CEA472 thin lines/frame ONLY, pure #FFFFFF text (HQ-VI P62) */}
      <div className={styles.vipOuterFrame}>
        <div className={styles.vipInnerFrame}>
          <header className={styles.vipHeader}>
            <EditableText
              value={getLocalizedValue(invitation.kicker, language)}
              ariaLabel="VIP invitation kicker"
              className={styles.vipKicker}
              onChange={value => onUpdateField("kicker", value)}
            />
            <EditableText
              value={getLocalizedValue(invitation.title, language)}
              ariaLabel="VIP invitation title"
              className={styles.vipTitle}
              multiline
              onChange={value => onUpdateField("title", value)}
            />
            <EditableText
              value={getLocalizedValue(invitation.subtitle, language)}
              ariaLabel="VIP invitation subtitle"
              className={styles.vipSubtitle}
              multiline
              onChange={value => onUpdateField("subtitle", value)}
            />
          </header>

          <div className={styles.vipGuestBlock}>
            <span>{ui.vipDearLabel}</span>
            <EditableText
              value={getLocalizedValue(invitation.guestName, language)}
              ariaLabel="VIP guest name"
              className={styles.vipGuestName}
              onChange={value => onUpdateField("guestName", value)}
            />
          </div>

          <div className={styles.vipDetailsGrid}>
            <div>
              <span>{ui.vipDateLabel}</span>
              <EditableText
                value={getLocalizedValue(invitation.eventDate, language)}
                ariaLabel="Event date"
                className={styles.vipDetailValue}
                onChange={value => onUpdateField("eventDate", value)}
              />
            </div>
            <div>
              <span>{ui.vipTimeLabel}</span>
              <EditableText
                value={getLocalizedValue(invitation.eventTime, language)}
                ariaLabel="Event time"
                className={styles.vipDetailValue}
                onChange={value => onUpdateField("eventTime", value)}
              />
            </div>
            <div className={styles.vipFullSpan}>
              <span>{ui.vipVenueLabel}</span>
              <EditableText
                value={getLocalizedValue(invitation.venueName, language)}
                ariaLabel="Venue name"
                className={styles.vipDetailValue}
                onChange={value => onUpdateField("venueName", value)}
              />
              <EditableText
                value={getLocalizedValue(invitation.venueAddress, language)}
                ariaLabel="Venue address"
                className={styles.vipDetailSubValue}
                onChange={value => onUpdateField("venueAddress", value)}
              />
            </div>
            <div className={styles.vipFullSpan}>
              <span>{ui.vipDressLabel}</span>
              <EditableText
                value={getLocalizedValue(invitation.dressCode, language)}
                ariaLabel="Dress code"
                className={styles.vipDetailValue}
                onChange={value => onUpdateField("dressCode", value)}
              />
            </div>
          </div>

          <footer className={styles.vipFooter}>
            <div className={styles.vipRsvpBlock}>
              <EditableText
                value={getLocalizedValue(invitation.rsvpLabel, language)}
                ariaLabel="RSVP label"
                className={styles.vipRsvpLabel}
                onChange={value => onUpdateField("rsvpLabel", value)}
              />
              <EditableText
                value={getLocalizedValue(invitation.rsvpAdvisor, language)}
                ariaLabel="RSVP advisor"
                className={styles.vipRsvpAdvisor}
                onChange={value => onUpdateField("rsvpAdvisor", value)}
              />
              <EditableText
                value={getLocalizedValue(invitation.rsvpContact, language)}
                ariaLabel="RSVP contact"
                className={styles.vipRsvpContact}
                onChange={value => onUpdateField("rsvpContact", value)}
              />
            </div>
            <EditableText
              value={getLocalizedValue(invitation.footerNote, language)}
              ariaLabel="Invitation footer note"
              className={styles.vipFooterNote}
              onChange={value => onUpdateField("footerNote", value)}
            />
          </footer>
        </div>
      </div>
    </article>
  );
}

export default function ChineseDealerBrochure() {
  const [templateId, setTemplateId] = useState("singleVehicle");
  const [selectedVehicleId, setSelectedVehicleId] = useState(defaultBrochureVehicleId);
  const [selectedLiAutoModelId, setSelectedLiAutoModelId] = useState("liL6Max");
  const [brochureLanguage, setBrochureLanguage] = useState("CN");
  const [vehicleStateById, setVehicleStateById] = useState(buildInitialVehicleState);
  const [liAutoStateById, setLiAutoStateById] = useState(buildInitialLiAutoState);
  const [vipInvitation, setVipInvitation] = useState(() => cloneVipInvitation(vipInvitationDefaults));
  const [promotionBrochure, setPromotionBrochure] = useState(() => clonePromotionBrochure(promotionBrochureDefaults));
  const [undoStack, setUndoStack] = useState([]);
  const [hasSavedDraft, setHasSavedDraft] = useState(false);
  const [exportFormat, setExportFormat] = useState(null);
  const [pendingShare, setPendingShare] = useState(null);
  const [draggedImageIndex, setDraggedImageIndex] = useState(null);
  const [dropTargetIndex, setDropTargetIndex] = useState(null);
  const hasLoadedDraftRef = useRef(false);
  const brochureRef = useRef(null);

  const ui = studioCopy[brochureLanguage] || studioCopy.CN;
  const isExporting = exportFormat !== null;

  const vehicleOptions = useMemo(() => Object.entries(brochureVehicles), []);
  const liAutoOptions = useMemo(() => Object.entries(liAutoBrochureDefaults), []);
  const currentVehicle = vehicleStateById[selectedVehicleId];
  const currentLiAutoVehicle = liAutoStateById[selectedLiAutoModelId];
  const currentCopy = currentVehicle.copy[brochureLanguage];
  const visibleSpecRows = specRows.filter(row => currentCopy.specs[row.key]);
  const visibleImages = currentVehicle.images.slice(0, 7);
  const heroImage = visibleImages[0];
  const gridImages = visibleImages.slice(1);
  const isSingleVehicle = templateId === "singleVehicle";
  const isPromotionList = templateId === "promotionList";
  const isLiAutoBrochure = templateId === "liAutoBrochure";
  const isVipInvitation = templateId === "vipInvitation";

  const visiblePromoVehicles = useMemo(
    () => promotionBrochure.vehicles.filter(vehicle => vehicle.enabled !== false),
    [promotionBrochure.vehicles]
  );
  const promoHeightPx = useMemo(
    () => getPromoCanvasHeightPx(visiblePromoVehicles.length),
    [visiblePromoVehicles.length]
  );
  const promoHeightMm = useMemo(
    () => getPromoPdfHeightMm(visiblePromoVehicles.length, promoHeightPx),
    [promoHeightPx, visiblePromoVehicles.length]
  );

  const templateLabel = isSingleVehicle
    ? ui.singleTemplateLabel
    : isPromotionList
      ? ui.promoTemplateLabel
      : isLiAutoBrochure
        ? ui.liAutoTemplateLabel
        : ui.vipTemplateLabel;

  const languageLabel = brochureLanguage === "CN" ? "中文" : "English";
  const activeModelName = isSingleVehicle
    ? currentVehicle.label
    : isLiAutoBrochure
      ? currentLiAutoVehicle.label
      : templateLabel;
  const activeCanvasLabel = `${activeModelName} · ${languageLabel}`;

  const dimensionLabel = isVipInvitation
    ? "A5 · 148 × 210 mm"
    : isPromotionList
      ? `210 × ${promoHeightMm} mm`
      : "A4 · 210 × 297 mm";

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed = mergeSavedDraft(JSON.parse(raw));
        if (parsed) {
          setTemplateId(parsed.templateId);
          setSelectedVehicleId(parsed.selectedVehicleId);
          setSelectedLiAutoModelId(parsed.selectedLiAutoModelId);
          setBrochureLanguage(parsed.brochureLanguage);
          setVehicleStateById(parsed.vehicleStateById);
          setLiAutoStateById(parsed.liAutoStateById);
          setVipInvitation(parsed.vipInvitation);
          setPromotionBrochure(parsed.promotionBrochure);
          setHasSavedDraft(true);
        }
      }
    } catch {
      // Ignore malformed localStorage drafts.
    }

    try {
      const params = new URLSearchParams(window.location.search);
      const paramTemplate = params.get("template");
      const paramModel = params.get("model");
      if (paramTemplate && VALID_TEMPLATES.has(paramTemplate)) {
        setTemplateId(paramTemplate);
      }
      if (paramModel && liAutoBrochureDefaults[paramModel]) {
        setSelectedLiAutoModelId(paramModel);
      } else if (paramModel && brochureVehicles[paramModel]) {
        setSelectedVehicleId(paramModel);
      }
    } catch {}

    hasLoadedDraftRef.current = true;
  }, []);

  useEffect(() => {
    if (!hasLoadedDraftRef.current) return;
    try {
      const payload = {
        templateId,
        selectedVehicleId,
        selectedLiAutoModelId,
        brochureLanguage,
        vehicleStateById: sanitizeVehicleStateForStorage(vehicleStateById),
        liAutoStateById: sanitizeLiAutoStateForStorage(liAutoStateById),
        vipInvitation: cloneVipInvitation(vipInvitation),
        promotionBrochure: sanitizePromotionForStorage(promotionBrochure),
      };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
      setHasSavedDraft(true);
    } catch {
      // Ignore storage quota or private-mode restrictions.
    }
  }, [
    templateId,
    selectedVehicleId,
    selectedLiAutoModelId,
    brochureLanguage,
    vehicleStateById,
    liAutoStateById,
    vipInvitation,
    promotionBrochure,
  ]);

  function pushUndoSnapshot() {
    setUndoStack(current => [
      ...current.slice(-(MAX_UNDO_STEPS - 1)),
      {
        vehicleStateById: Object.fromEntries(
          Object.entries(vehicleStateById).map(([id, vehicle]) => [id, cloneVehicle(vehicle)])
        ),
        liAutoStateById: Object.fromEntries(
          Object.entries(liAutoStateById).map(([id, vehicle]) => [id, cloneLiAutoVehicle(vehicle)])
        ),
        vipInvitation: cloneVipInvitation(vipInvitation),
        promotionBrochure: clonePromotionBrochure(promotionBrochure),
      },
    ]);
  }

  function handleUndo() {
    if (!undoStack.length) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack(current => current.slice(0, -1));
    setVehicleStateById(previous.vehicleStateById);
    setLiAutoStateById(previous.liAutoStateById);
    setVipInvitation(previous.vipInvitation);
    setPromotionBrochure(previous.promotionBrochure);
  }

  function handleResetDefaults() {
    if (typeof window !== "undefined" && !window.confirm(ui.resetConfirm)) return;
    setUndoStack([]);
    setVehicleStateById(buildInitialVehicleState());
    setLiAutoStateById(buildInitialLiAutoState());
    setVipInvitation(cloneVipInvitation(vipInvitationDefaults));
    setPromotionBrochure(clonePromotionBrochure(promotionBrochureDefaults));
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {}
    setHasSavedDraft(false);
  }

  function updateCurrentVehicle(updater) {
    pushUndoSnapshot();
    setVehicleStateById(current => ({
      ...current,
      [selectedVehicleId]: updater(current[selectedVehicleId]),
    }));
  }

  function updateCurrentLiAuto(updater) {
    pushUndoSnapshot();
    setLiAutoStateById(current => ({
      ...current,
      [selectedLiAutoModelId]: updater(current[selectedLiAutoModelId]),
    }));
  }

  function updateVipField(key, value) {
    pushUndoSnapshot();
    setVipInvitation(current => ({
      ...current,
      [key]: setLocalizedValue(current[key], brochureLanguage, value),
    }));
  }

  function handleVenuePresetChange(presetId) {
    const preset = vipVenuePresets[presetId];
    if (!preset) return;
    pushUndoSnapshot();
    setVipInvitation(current => ({
      ...current,
      venuePreset: presetId,
      venueName: cloneLocalizedValue(preset.venueName),
      venueAddress: cloneLocalizedValue(preset.venueAddress),
    }));
  }

  function updatePromotion(updater) {
    pushUndoSnapshot();
    setPromotionBrochure(updater);
  }

  function updateTitle(value) {
    updateCurrentVehicle(vehicle => ({
      ...vehicle,
      copy: {
        ...vehicle.copy,
        [brochureLanguage]: {
          ...vehicle.copy[brochureLanguage],
          title: value,
        },
      },
    }));
  }

  function updateSpec(key, value) {
    updateCurrentVehicle(vehicle => ({
      ...vehicle,
      copy: {
        ...vehicle.copy,
        [brochureLanguage]: {
          ...vehicle.copy[brochureLanguage],
          specs: {
            ...vehicle.copy[brochureLanguage].specs,
            [key]: value,
          },
        },
      },
    }));
  }

  function updateLiAutoField(key, value) {
    updateCurrentLiAuto(vehicle => ({
      ...vehicle,
      copy: {
        ...vehicle.copy,
        [brochureLanguage]: {
          ...vehicle.copy[brochureLanguage],
          [key]: value,
        },
      },
    }));
  }

  function updateLiAutoSpec(key, value) {
    updateCurrentLiAuto(vehicle => ({
      ...vehicle,
      copy: {
        ...vehicle.copy,
        [brochureLanguage]: {
          ...vehicle.copy[brochureLanguage],
          specs: {
            ...vehicle.copy[brochureLanguage].specs,
            [key]: value,
          },
        },
      },
    }));
  }

  function replaceImage(imageId, src) {
    updateCurrentVehicle(vehicle => ({
      ...vehicle,
      images: vehicle.images.map(image => (
        image.id === imageId ? { ...image, src } : image
      )),
    }));
  }

  function replaceLiAutoImage(imageId, src) {
    updateCurrentLiAuto(vehicle => ({
      ...vehicle,
      images: vehicle.images.map(image => (
        image.id === imageId ? { ...image, src } : image
      )),
    }));
  }

  function replacePromotionImage(imageId, src) {
    updatePromotion(current => ({
      ...current,
      vehicles: current.vehicles.map(vehicle => (
        vehicle.image.id === imageId
          ? { ...vehicle, image: { ...vehicle.image, src } }
          : vehicle
      )),
    }));
  }

  function togglePromotionVehicle(vehicleId) {
    const enabledCount = visiblePromoVehicles.length;
    const target = promotionBrochure.vehicles.find(v => v.id === vehicleId);
    const currentlyEnabled = target?.enabled !== false;
    if (currentlyEnabled && enabledCount <= 1) return;

    updatePromotion(current => ({
      ...current,
      vehicles: current.vehicles.map(vehicle => (
        vehicle.id === vehicleId ? { ...vehicle, enabled: !currentlyEnabled } : vehicle
      )),
    }));
  }

  function movePromotionVehicle(index, delta) {
    const nextIndex = index + delta;
    if (nextIndex < 0 || nextIndex >= promotionBrochure.vehicles.length) return;
    updatePromotion(current => {
      const vehicles = [...current.vehicles];
      const [moved] = vehicles.splice(index, 1);
      vehicles.splice(nextIndex, 0, moved);
      return { ...current, vehicles };
    });
  }

  function moveImage(fromIndex, toIndex) {
    if (fromIndex === toIndex) return;

    updateCurrentVehicle(vehicle => {
      const images = [...vehicle.images];
      const [movedImage] = images.splice(fromIndex, 1);
      images.splice(toIndex, 0, movedImage);
      return {
        ...vehicle,
        images,
      };
    });
  }

  function handleImageDragStart(event, index) {
    setDraggedImageIndex(index);
    setDropTargetIndex(index);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(index));
  }

  function handleImageDragOver(event, index) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    setDropTargetIndex(index);
  }

  function handleImageDrop(event, index) {
    event.preventDefault();
    const fromIndex = Number(event.dataTransfer.getData("text/plain"));
    if (Number.isInteger(fromIndex)) {
      moveImage(fromIndex, index);
    }
    setDraggedImageIndex(null);
    setDropTargetIndex(null);
  }

  function handleImageDragEnd() {
    setDraggedImageIndex(null);
    setDropTargetIndex(null);
  }

  async function sharePendingFile() {
    if (!pendingShare) return;

    if (navigator.canShare?.({ files: [pendingShare.file] }) && navigator.share) {
      try {
        await navigator.share({
          files: [pendingShare.file],
          title: pendingShare.fileName,
        });
        setPendingShare(null);
      } catch (error) {
        if (error?.name !== "AbortError") {
          downloadBlob(pendingShare.file, pendingShare.fileName);
        }
      }
      return;
    }

    downloadBlob(pendingShare.file, pendingShare.fileName);
    setPendingShare(null);
  }

  async function captureBrochureCanvas(scale) {
    await new Promise(resolve => window.requestAnimationFrame(resolve));
    await waitForImages(brochureRef.current);
    await new Promise(resolve => window.requestAnimationFrame(resolve));

    const { default: html2canvas } = await import("html2canvas");
    return html2canvas(brochureRef.current, {
      backgroundColor: isVipInvitation ? "#002D28" : "#ffffff",
      scale,
      useCORS: true,
      allowTaint: true,
      imageTimeout: 0,
      logging: false,
      windowWidth: brochureRef.current.scrollWidth,
      windowHeight: brochureRef.current.scrollHeight,
    });
  }

  function buildExportFileName(extension) {
    if (isPromotionList) {
      return `Carloha-Promotion-List-Dealer-Brochure.${extension}`;
    }
    if (isLiAutoBrochure) {
      return `LiAuto-${selectedLiAutoModelId}-${brochureLanguage}-Flagship-Sheet.${extension}`;
    }
    if (isVipInvitation) {
      return `LiAuto-VIP-Preview-Invitation-A5-${brochureLanguage}.${extension}`;
    }
    return `${currentVehicle.label || selectedVehicleId}-${brochureLanguage}-Dealer-Brochure.${extension}`;
  }

  async function downloadPdf() {
    if (!brochureRef.current || isExporting) return;

    setPendingShare(null);
    setExportFormat("pdf");

    try {
      const [canvas, { jsPDF }] = await Promise.all([
        captureBrochureCanvas(4),
        import("jspdf"),
      ]);

      const pdfWidth = isVipInvitation ? 148 : 210;
      const pdfHeight = isVipInvitation
        ? 210
        : isPromotionList
          ? promoHeightMm
          : 297;

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: [pdfWidth, pdfHeight],
        compress: true,
      });
      const imageData = canvas.toDataURL("image/jpeg", 0.92);
      pdf.addImage(imageData, "JPEG", 0, 0, pdfWidth, pdfHeight, undefined, "MEDIUM");
      const fileName = buildExportFileName("pdf");

      trackBrochureExport({
        templateId,
        vehicle: activeModelName,
        format: "pdf",
        language: brochureLanguage,
      });

      if (isIOSDevice() && typeof File === "function") {
        const file = new File([pdf.output("blob")], fileName, { type: "application/pdf" });
        setPendingShare({ file, fileName, kind: "pdf" });
        return;
      }

      pdf.save(fileName);
    } finally {
      setExportFormat(null);
    }
  }

  async function downloadPng() {
    if (!brochureRef.current || isExporting) return;

    setPendingShare(null);
    setExportFormat("png");

    try {
      const canvas = await captureBrochureCanvas(3);
      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(result => {
          if (result) resolve(result);
          else reject(new Error("PNG export failed."));
        }, "image/png");
      });
      const fileName = buildExportFileName("png");

      trackBrochureExport({
        templateId,
        vehicle: activeModelName,
        format: "png",
        language: brochureLanguage,
      });

      if (isIOSDevice() && typeof File === "function") {
        const file = new File([blob], fileName, { type: "image/png" });
        setPendingShare({ file, fileName, kind: "png" });
        return;
      }

      downloadBlob(blob, fileName);
    } finally {
      setExportFormat(null);
    }
  }

  const showWarrantyTagline = currentVehicle.showWarrantyTagline !== false;
  const pageShellClass = `${styles.pageShell} ${isPromotionList ? styles.promotionPageShell : ""} ${isVipInvitation ? styles.vipPageShell : ""} ${isExporting ? styles.exportingShell : ""}`;
  const pageShellStyle = isPromotionList ? { height: `${promoHeightPx}px` } : undefined;

  return (
    <main className={styles.page}>
      <header className={styles.appBar}>
        <div className={styles.appBarCopy}>
          <Link className={styles.backLink} href="/">
            <span aria-hidden="true">←</span>
            {ui.backToHub}
          </Link>
          <div>
            <p className={styles.productLabel}>{ui.productLabel}</p>
            <h1>{ui.studioTitle}</h1>
            <p>{ui.studioSubtitle}</p>
          </div>
        </div>
        <div className={styles.appBarActions}>
          <button
            className={styles.secondaryActionButton}
            type="button"
            onClick={downloadPng}
            disabled={isExporting}
          >
            {exportFormat === "png" ? ui.preparingPng : ui.exportPng}
          </button>
          <button
            className={styles.downloadButton}
            type="button"
            onClick={downloadPdf}
            disabled={isExporting}
          >
            {exportFormat === "pdf" ? ui.preparingPdf : ui.downloadPdf}
          </button>
        </div>
      </header>

      <ol className={styles.steps} aria-label={ui.stepsAria}>
        {ui.steps.map((step, index) => (
          <li key={step}>
            <span>{index + 1}</span>
            <strong>{step}</strong>
          </li>
        ))}
      </ol>

      {pendingShare ? (
        <div className={styles.savePrompt} role="status">
          <span>{pendingShare.fileName}</span>
          <button type="button" onClick={sharePendingFile}>
            {pendingShare.kind === "png" ? ui.savePng : ui.savePdf}
          </button>
          <button type="button" onClick={() => setPendingShare(null)}>{ui.cancel}</button>
        </div>
      ) : null}

      <div className={styles.workspace}>
        <aside className={styles.settingsPanel} aria-labelledby="brochureSettingsTitle">
          <div className={styles.settingsHeader}>
            <p className={styles.panelEyebrow}>{ui.setupEyebrow}</p>
            <h2 id="brochureSettingsTitle">{ui.settingsTitle}</h2>
            <p className={styles.settingsIntro}>{ui.settingsIntro}</p>
          </div>

          <section className={styles.settingsSection} aria-labelledby="brochureBasicsTitle">
            <div className={styles.sectionHeading}>
              <div>
                <h3 id="brochureBasicsTitle">{ui.basicsTitle}</h3>
                <p>{ui.basicsDesc}</p>
              </div>
              <span aria-hidden="true">01</span>
            </div>

            <div className={styles.settingsFields}>
              <div className={styles.controlGroup}>
                <label htmlFor="brochureTemplate">{ui.templateLabel}</label>
                <select
                  id="brochureTemplate"
                  value={templateId}
                  onChange={event => setTemplateId(event.target.value)}
                >
                  <option value="singleVehicle">{ui.templateSingle}</option>
                  <option value="promotionList">{ui.templatePromo}</option>
                  <option value="liAutoBrochure">{ui.templateLiAuto}</option>
                  <option value="vipInvitation">{ui.templateVip}</option>
                </select>
              </div>

              {isSingleVehicle ? (
                <div className={styles.controlGroup}>
                  <label htmlFor="brochureVehicle">{ui.modelLabel}</label>
                  <select
                    id="brochureVehicle"
                    value={selectedVehicleId}
                    onChange={event => setSelectedVehicleId(event.target.value)}
                  >
                    {vehicleOptions.map(([id, vehicle]) => (
                      <option key={id} value={id}>{vehicle.label}</option>
                    ))}
                  </select>
                </div>
              ) : null}

              {isLiAutoBrochure ? (
                <div className={styles.controlGroup}>
                  <label htmlFor="liAutoModel">{ui.modelLabel}</label>
                  <select
                    id="liAutoModel"
                    value={selectedLiAutoModelId}
                    onChange={event => setSelectedLiAutoModelId(event.target.value)}
                  >
                    {liAutoOptions.map(([id, vehicle]) => (
                      <option key={id} value={id}>{vehicle.label}</option>
                    ))}
                  </select>
                </div>
              ) : null}

              {isVipInvitation ? (
                <div className={styles.controlGroup}>
                  <label htmlFor="vipVenuePreset">{ui.venuePresetLabel}</label>
                  <select
                    id="vipVenuePreset"
                    value={vipInvitation.venuePreset}
                    onChange={event => handleVenuePresetChange(event.target.value)}
                  >
                    {Object.entries(vipVenuePresets).map(([id, preset]) => (
                      <option key={id} value={id}>{preset.label[brochureLanguage]}</option>
                    ))}
                  </select>
                </div>
              ) : null}

              <div className={styles.languageField}>
                <span className={styles.controlLabel}>{ui.languageLabel}</span>
                <div className={styles.languageToggle} aria-label={ui.languageAria}>
                  <button
                    className={brochureLanguage === "CN" ? styles.activeLanguage : ""}
                    type="button"
                    onClick={() => setBrochureLanguage("CN")}
                    aria-pressed={brochureLanguage === "CN"}
                  >
                    中文
                  </button>
                  <button
                    className={brochureLanguage === "EN" ? styles.activeLanguage : ""}
                    type="button"
                    onClick={() => setBrochureLanguage("EN")}
                    aria-pressed={brochureLanguage === "EN"}
                  >
                    EN
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className={`${styles.settingsSection} ${styles.editSection}`} aria-labelledby="brochureEditTitle">
            <div className={styles.sectionHeading}>
              <div>
                <h3 id="brochureEditTitle">{ui.editTitle}</h3>
                <p>{ui.editDesc}</p>
              </div>
              <span aria-hidden="true">02</span>
            </div>

            <div className={styles.activeCanvas} aria-live="polite">
              <span className={styles.statusDot} aria-hidden="true" />
              <div>
                <small>{ui.activeCanvas}</small>
                <strong>{activeCanvasLabel}</strong>
                <span>{templateLabel}</span>
              </div>
            </div>

            <div className={styles.draftRow}>
              <span className={styles.draftBadge}>
                {hasSavedDraft ? ui.draftSaved : ui.draftReady}
              </span>
              <div className={styles.historyActions}>
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={!undoStack.length}
                >
                  {ui.undo}
                </button>
                <button
                  type="button"
                  onClick={handleResetDefaults}
                >
                  {ui.reset}
                </button>
              </div>
            </div>

            <div className={styles.editModes}>
              <div className={styles.editMode}>
                <span aria-hidden="true">Aa</span>
                <div>
                  <strong>{ui.textModeTitle}</strong>
                  <small>{ui.textModeDesc}</small>
                </div>
              </div>
              <div className={styles.editMode}>
                <span aria-hidden="true">IMG</span>
                <div>
                  <strong>{ui.imageModeTitle}</strong>
                  <small>{ui.imageModeDesc}</small>
                </div>
              </div>
            </div>
          </section>

          {isPromotionList ? (
            <section className={styles.settingsSection} aria-labelledby="promoVehicleManagerTitle">
              <div className={styles.sectionHeading}>
                <div>
                  <h3 id="promoVehicleManagerTitle">{ui.promoVehiclesTitle}</h3>
                  <p>{ui.promoVehiclesDesc}</p>
                </div>
                <span aria-hidden="true">03</span>
              </div>
              <div className={styles.promoManagerMeta}>
                <span>{ui.visibleCount(visiblePromoVehicles.length, promotionBrochure.vehicles.length)}</span>
              </div>
              <ul className={styles.promoVehicleManager}>
                {promotionBrochure.vehicles.map((vehicle, index) => {
                  const isEnabled = vehicle.enabled !== false;
                  const disableToggle = isEnabled && visiblePromoVehicles.length <= 1;
                  return (
                    <li key={vehicle.id}>
                      <label>
                        <input
                          type="checkbox"
                          checked={isEnabled}
                          disabled={disableToggle}
                          onChange={() => togglePromotionVehicle(vehicle.id)}
                        />
                        <span>{getLocalizedValue(vehicle.name, brochureLanguage)}</span>
                      </label>
                      <div className={styles.promoOrderButtons}>
                        <button
                          type="button"
                          aria-label={`${ui.moveUp} ${getLocalizedValue(vehicle.name, brochureLanguage)}`}
                          disabled={index === 0}
                          onClick={() => movePromotionVehicle(index, -1)}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          aria-label={`${ui.moveDown} ${getLocalizedValue(vehicle.name, brochureLanguage)}`}
                          disabled={index === promotionBrochure.vehicles.length - 1}
                          onClick={() => movePromotionVehicle(index, 1)}
                        >
                          ↓
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          <section className={styles.instructions} aria-labelledby="brochureInstructionsTitle">
            <div className={styles.instructionsHeading}>
              <h3 id="brochureInstructionsTitle">{ui.instructionsTitle}</h3>
              <span>{ui.helpBadge}</span>
            </div>
            <ul>
              {ui.instructions.map(instruction => <li key={instruction}>{instruction}</li>)}
            </ul>
          </section>
        </aside>

        <section className={styles.previewPanel} aria-labelledby="brochurePreviewTitle">
          <div className={styles.previewHeader}>
            <div>
              <p className={styles.panelEyebrow}>{ui.workspaceEyebrow}</p>
              <h2 id="brochurePreviewTitle">{ui.previewTitle}</h2>
              <p className={styles.previewDescription}>{ui.previewDesc}</p>
            </div>
            <div className={styles.previewMeta}>
              <span className={styles.editingBadge}>
                <i aria-hidden="true" />
                {`${ui.editingPrefix} ${activeModelName}`}
              </span>
              <span className={styles.dimensionBadge}>{dimensionLabel}</span>
            </div>
          </div>

          <div className={styles.previewRail} aria-label={`${templateLabel} ${ui.previewAriaSuffix}`}>
            <div className={pageShellClass} style={pageShellStyle}>
              <div ref={brochureRef} className={isExporting ? styles.exporting : ""}>
                {isPromotionList ? (
                  <PromotionTemplate
                    brochure={promotionBrochure}
                    visibleVehicles={visiblePromoVehicles}
                    promoHeightPx={promoHeightPx}
                    language={brochureLanguage}
                    ui={ui}
                    onUpdate={updatePromotion}
                    onReplaceImage={replacePromotionImage}
                  />
                ) : isLiAutoBrochure ? (
                  <LiAutoBrochureTemplate
                    vehicle={currentLiAutoVehicle}
                    language={brochureLanguage}
                    ui={ui}
                    onUpdateField={updateLiAutoField}
                    onUpdateSpec={updateLiAutoSpec}
                    onReplaceImage={replaceLiAutoImage}
                  />
                ) : isVipInvitation ? (
                  <VipInvitationTemplate
                    invitation={vipInvitation}
                    language={brochureLanguage}
                    ui={ui}
                    onUpdateField={updateVipField}
                  />
                ) : (
                  <article className={`${styles.a4Page} ${brochureLanguage === "EN" ? styles.englishBrochure : ""}`}>
                    <div className={styles.topAccent} />
                    <div className={styles.bottomAccent} />

                    <header className={styles.header}>
                      <EditableText
                        value={currentCopy.title}
                        ariaLabel={ui.ariaBrochureTitle}
                        className={`${styles.title} ${selectedVehicleId !== "tiggo9" ? styles.compactTitle : ""} ${selectedVehicleId === "tiggo9_2wd" ? styles.shortTitle : ""}`}
                        multiline
                        onChange={updateTitle}
                      />
                      <img className={styles.logo} src={currentVehicle.logo} alt="Chery Carloha logo" />
                    </header>

                    {showWarrantyTagline ? (
                      <div className={styles.warrantyTagline}>
                        {brochureLanguage === "CN" ? (
                          <><span className={styles.warrantyHighlight}>6</span>年质保  ·  <span className={styles.warrantyHighlight}>6</span>年免费保养  ·  <span className={styles.warrantyHighlight}>7</span>天维修承诺</>
                        ) : (
                          <><span className={styles.warrantyHighlight}>6</span>-year warranty  ·  <span className={styles.warrantyHighlight}>6</span>-year free service  ·  <span className={styles.warrantyHighlight}>7</span>-day repair promise</>
                        )}
                      </div>
                    ) : null}

                    <section className={styles.heroRow}>
                      <div className={styles.specCard}>
                        {visibleSpecRows.map(row => (
                          <div className={styles.specRow} key={row.key}>
                            <span className={styles.specMarker}>{getSpecMarker(row, currentCopy.specs)}</span>
                            <div className={styles.specCopy}>
                              <span className={styles.specLabel}>{row.label[brochureLanguage]}{brochureLanguage === "CN" ? "：" : ": "}</span>
                              <EditableText
                                value={currentCopy.specs[row.key]}
                                ariaLabel={`${row.label[brochureLanguage]} ${ui.ariaValueSuffix}`}
                                className={row.key === "price" || row.key === "warranty" || row.key === "maintenance" ? styles.strongValue : styles.specValue}
                                multiline={row.key !== "dimensions" && row.key !== "tireSize"}
                                onChange={value => updateSpec(row.key, value)}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      <ImageSlot
                        image={heroImage}
                        fit={heroImage.fit ?? "cover"}
                        imageShiftY={heroImage.shiftY ?? 0}
                        className={styles.heroImage}
                        dragIndex={0}
                        dropIndex={0}
                        isDragging={draggedImageIndex === 0}
                        isDropTarget={dropTargetIndex === 0 && draggedImageIndex !== null}
                        onDragStart={handleImageDragStart}
                        onDragOver={handleImageDragOver}
                        onDrop={handleImageDrop}
                        onDragEnd={handleImageDragEnd}
                        onReplace={replaceImage}
                        ui={ui}
                      />
                    </section>

                    <section className={styles.imageGrid}>
                      {gridImages.map((image, index) => {
                        const imageIndex = index + 1;
                        return (
                          <ImageSlot
                            key={image.id}
                            image={image}
                            fit={image.fit ?? "cover"}
                            imageShiftY={image.shiftY ?? 0}
                            dragIndex={imageIndex}
                            dropIndex={imageIndex}
                            isDragging={draggedImageIndex === imageIndex}
                            isDropTarget={dropTargetIndex === imageIndex && draggedImageIndex !== null}
                            onDragStart={handleImageDragStart}
                            onDragOver={handleImageDragOver}
                            onDrop={handleImageDrop}
                            onDragEnd={handleImageDragEnd}
                            onReplace={replaceImage}
                            ui={ui}
                          />
                        );
                      })}
                    </section>
                  </article>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
