"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  brochureVehicles,
  defaultBrochureVehicleId,
  liAutoBrochureDefaults,
  promotionBrochureDefaults,
  singleVehicleContactDefaults,
  vipInvitationDefaults,
  vipVenuePresets,
} from "../lib/chineseDealerBrochureData";
import {
  computeSafeExportScale,
  detectUnfilledPlaceholders,
  isPromoPricePlaceholder,
  isPromoPromoPricePlaceholder,
} from "../lib/brochureExportHelpers";
import styles from "./ChineseDealerBrochure.module.css";

const DRAFT_STORAGE_KEY = "carloha_brochure_studio_draft_v1";
const MAX_UNDO_STEPS = 20;
const ENABLE_LI_AUTO_BROCHURE = false;
const ENABLE_VIP_INVITATION = false;
function normalizeVisualTheme(value) {
  if (value === "showroom" || value === "warmRetail") return "showroom";
  if (value === "minimal" || value === "appleBento") return "minimal";
  return null;
}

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
  singlePrice: { CN: "售价 / 预订价", EN: "PRICE / PRE ORDER" },
};

const studioCopy = {
  CN: {
    backToHub: "返回资料中心",
    mobileBackShort: "返回",
    productLabel: "Carloha Marketing Hub",
    studioTitle: "经销商宣传单工坊",
    studioSubtitle: "在线编辑奇瑞单车宣传单与月度促销清单，支持一键复制图片、矢量打印或导出 PDF。",
    mobileMoreExport: "更多",
    mobileMoreExportAria: "更多导出方式",
    mobileExportSheetTitle: "选择导出方式",
    mobileExportPngDesc: "生成高清图片，适合微信/WhatsApp 直接发送",
    mobileCopyImageDesc: "一键复制到剪贴板粘贴发送",
    mobilePrintPdfDesc: "调用系统打印输出高清矢量 PDF",
    mobileDownloadPdfDesc: "直接生成并下载 PDF 文件",
    mobileSettingsBtn: "设置",
    mobilePromoSettingsBtn: "车型 / 设置",
    mobileSettingsSheetTitle: "更多设置",
    mobileDone: "完成",
    mobileUndoShort: "撤销",
    copyImage: "复制图片",
    copyingImage: "正在复制...",
    copiedImage: "已复制到剪贴板",
    copyError: "当前浏览器不支持直接复制图片，请改用“导出图片”。",
    printPdf: "打印 / 矢量 PDF",
    exportPng: "导出图片 (PNG)",
    exportPngShort: "导出 PNG",
    exportPngTooltip: "导出高清 PNG 图片，适合微信 / WhatsApp 直接发送",
    preparingPng: "正在生成图片...",
    downloadPdf: "导出 PDF",
    downloadPdfTooltip: "直接生成并下载 PDF 文件，方便转发存档",
    preparingPdf: "正在生成 PDF...",
    zoomFit: "适应屏幕",
    zoomFitPage: "整页",
    zoomFitWidth: "适宽",
    toastPdfDone: "PDF 已开始下载",
    toastPngDone: "PNG 图片已开始下载",
    toastCopyDone: "已复制高清图片到剪贴板",
    toastPrintDone: "已打开打印 / 矢量 PDF 面板",
    toastUndoDone: "已撤销上一步修改",
    showContactBarLabel: "显示底部顾问联系方式栏",
    showOriginalPriceLabel: "显示原价对比列",
    setAsMain: "设为主图",
    movePrev: "前移",
    moveNext: "后移",
    liAutoFooterPartner: "CARLOHA NIGERIA 官方授权合作伙伴",
    savePdf: "保存 PDF",
    savePng: "保存图片",
    cancel: "取消",
    exportError: "导出失败，请检查网络或稍后重试。",
    dismiss: "关闭",
    placeholderWarningTitle: "检测到以下默认占位内容尚未修改：",
    exportAnyway: "仍要导出",
    backToEdit: "返回修改",
    setupEyebrow: "宣传单设置",
    settingsTitle: "模板与参数",
    settingsIntro: "先选择模板类型，再直接在右侧画布中点击编辑。",
    basicsTitle: "基础设置",
    basicsDesc: "选择模板、车型与语言版本。",
    templateLabel: "模板类型",
    templateSingle: "Chery 单车宣传单 (A4)",
    templatePromo: "月度促销清单 (长图)",
    templateLiAuto: "理想汽车旗舰报价单 (A4)",
    templateVip: "VIP 私享品鉴邀请函 (A5)",
    modelLabel: "选择车型",
    venuePresetLabel: "活动场地预设",
    languageLabel: "画布与界面语言",
    languageAria: "宣传单语言",
    themeLabel: "视觉风格",
    themeAria: "宣传单视觉风格",
    themeMinimal: "现代极简",
    themeShowroom: "展厅经典",
    singleOfficialEyebrow: "CARLOHA NIGERIA · 官方车型配置单",
    officialPriceLabel: "官方指导售价",
    retailPriceLabel: "参考售价 · PRICE",
    galleryHeading: "外观与座舱实拍细节",
    warrantyCards: [
      { num: "6年", text: "20万公里整车质保" },
      { num: "6年", text: "或 24 次免费保养" },
      { num: "7天", text: "官方维修时效承诺" },
    ],
    defaultFooterLeft: "奇瑞汽车尼日利亚官方授权经销商",
    defaultFooterBrand: "Carloha Nigeria 官方授权展厅 · carloha.com.ng",
    promoTrustBadge: "6年质保 · 6年免费保养 · 7天维修承诺",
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
    instructionsSummary: "使用说明与快捷键",
    helpBadge: "提示",
    instructions: [
      "点击画布文字即可直接编辑",
      "单车模板支持拖动图片调整位置",
      "点击图片区域可上传/替换本地 4K 实拍图",
      "修改会自动保存在本机，Ctrl / Cmd + Z 可快速撤销",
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
    ariaPromoTrustBadge: "品牌保障徽章",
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
    mobileBackShort: "Hub",
    productLabel: "Carloha Marketing Hub",
    studioTitle: "Dealer Brochure Studio",
    studioSubtitle: "Customize Chery single-vehicle brochures & monthly promo lists — copy image, print, or export PDF/PNG.",
    mobileMoreExport: "More",
    mobileMoreExportAria: "More export options",
    mobileExportSheetTitle: "Export Options",
    mobileExportPngDesc: "High-res image for WhatsApp & WeChat sharing",
    mobileCopyImageDesc: "Copy brochure image straight to clipboard",
    mobilePrintPdfDesc: "Print or save crisp vector PDF via browser",
    mobileDownloadPdfDesc: "Generate and download PDF directly",
    mobileSettingsBtn: "More",
    mobilePromoSettingsBtn: "Models",
    mobileSettingsSheetTitle: "More Settings",
    mobileDone: "Done",
    mobileUndoShort: "Undo",
    copyImage: "Copy Image",
    copyingImage: "Copying...",
    copiedImage: "Copied to clipboard",
    copyError: "Clipboard image copy is not supported here. Please use Export PNG.",
    printPdf: "Print / Vector PDF",
    exportPng: "Export PNG",
    exportPngShort: "Export PNG",
    exportPngTooltip: "Download high-res PNG for WhatsApp & WeChat sharing",
    preparingPng: "Preparing PNG...",
    downloadPdf: "Download PDF",
    downloadPdfTooltip: "Generate and download a ready-to-share PDF file",
    preparingPdf: "Preparing PDF...",
    zoomFit: "Fit",
    zoomFitPage: "Fit page",
    zoomFitWidth: "Fit width",
    toastPdfDone: "PDF download started",
    toastPngDone: "PNG download started",
    toastCopyDone: "Copied image to clipboard",
    toastPrintDone: "Opened print / vector PDF dialog",
    toastUndoDone: "Undid last change",
    showContactBarLabel: "Show advisor contact bar",
    showOriginalPriceLabel: "Show original price column",
    setAsMain: "Set main",
    movePrev: "Move earlier",
    moveNext: "Move later",
    liAutoFooterPartner: "CARLOHA NIGERIA AUTHORIZED PARTNER",
    savePdf: "Save PDF",
    savePng: "Save PNG",
    cancel: "Cancel",
    exportError: "Export failed. Please check your connection and try again.",
    dismiss: "Dismiss",
    placeholderWarningTitle: "Some placeholder content has not been edited yet:",
    exportAnyway: "Export anyway",
    backToEdit: "Back to edit",
    setupEyebrow: "Brochure setup",
    settingsTitle: "Settings",
    settingsIntro: "Choose the brochure format, then edit directly on the canvas.",
    basicsTitle: "Basics",
    basicsDesc: "Select the template, model and language.",
    templateLabel: "Template",
    templateSingle: "Chery Brochure (A4)",
    templatePromo: "Promotion List",
    templateLiAuto: "Li Auto Flagship Sheet (A4)",
    templateVip: "VIP Preview Invitation (A5)",
    modelLabel: "Model",
    venuePresetLabel: "Venue Preset",
    languageLabel: "Language",
    languageAria: "Brochure language",
    themeLabel: "Visual Style",
    themeAria: "Brochure visual style",
    themeMinimal: "Minimalist",
    themeShowroom: "Showroom",
    singleOfficialEyebrow: "CARLOHA NIGERIA · OFFICIAL SPECIFICATION",
    officialPriceLabel: "OFFICIAL PRICE",
    retailPriceLabel: "OFFICIAL PRICE",
    galleryHeading: "Exterior & Cabin Details",
    warrantyCards: [
      { num: "6-Yr", text: "200,000 km Warranty" },
      { num: "6-Yr", text: "Free Service (24x)" },
      { num: "7-Day", text: "Repair Promise" },
    ],
    defaultFooterLeft: "CHERY OFFICIAL DEALER BROCHURE",
    defaultFooterBrand: "Carloha Nigeria Authorized Showroom · carloha.com.ng",
    promoTrustBadge: "6-Yr Warranty · 6-Yr Free Service · 7-Day Repair Promise",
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
    instructionsSummary: "Tips & shortcuts",
    helpBadge: "Help",
    instructions: [
      "Click text on the canvas to edit",
      "Drag images to reorder in Standard Brochure",
      "Click any image slot to upload 4K photos",
      "Auto-saves locally; press Ctrl / Cmd + Z to undo",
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
    ariaPromoTrustBadge: "Warranty & service badge",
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
    trustBadge: cloneLocalizedValue(brochure.trustBadge ?? promotionBrochureDefaults.trustBadge),
    showOriginalPrice: brochure.showOriginalPrice !== false,
    footerNotes: brochure.footerNotes.map(note => cloneLocalizedValue(note)),
    contactLabel: cloneLocalizedValue(brochure.contactLabel),
    contactValue: cloneLocalizedValue(brochure.contactValue),
    locations: cloneLocalizedValue(brochure.locations),
    website: cloneLocalizedValue(brochure.website),
    vehicles: brochure.vehicles.map(vehicle => ({
      ...vehicle,
      enabled: vehicle.enabled !== false,
      category: vehicle.category ? cloneLocalizedValue(vehicle.category) : undefined,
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

function cloneSingleVehicleContact(contact = singleVehicleContactDefaults) {
  return {
    enabled: Boolean(contact?.enabled),
    advisorName: cloneLocalizedValue(contact?.advisorName ?? singleVehicleContactDefaults.advisorName),
    advisorContact: cloneLocalizedValue(contact?.advisorContact ?? singleVehicleContactDefaults.advisorContact),
    showroomNote: cloneLocalizedValue(contact?.showroomNote ?? singleVehicleContactDefaults.showroomNote),
  };
}

function sanitizeLiAutoStateForStorage(state) {
  const sanitized = {};
  for (const [id, defaultVehicle] of Object.entries(liAutoBrochureDefaults)) {
    const currentVehicle = state[id] || cloneLiAutoVehicle(defaultVehicle);
    sanitized[id] = {
      ...cloneLiAutoVehicle(currentVehicle),
      images: currentVehicle.images.map((img, idx) => ({
        ...img,
        src: sanitizeImageSrc(img.src, defaultVehicle.images[idx]?.src || ""),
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

const VALID_TEMPLATES = new Set([
  "singleVehicle",
  "promotionList",
  ...(ENABLE_LI_AUTO_BROCHURE ? ["liAutoBrochure"] : []),
  ...(ENABLE_VIP_INVITATION ? ["vipInvitation"] : []),
]);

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
              const sanitizedSrc = sanitizeImageSrc(img.src, def.src);
              return {
                ...def,
                src: sanitizedSrc,
                ...(sanitizedSrc !== def.src ? { scale: 1, shiftX: 0, shiftY: 0, fit: "cover" } : {}),
              };
            })
        : [];
      const seenImageIds = new Set(savedImages.map(img => img.id));
      for (const defImg of defaultVehicle.images) {
        if (!seenImageIds.has(defImg.id)) {
          savedImages.push({ ...defImg });
        }
      }

      const savedCnSpecs = { ...defaultVehicle.copy.CN.specs, ...(saved.copy?.CN?.specs || {}) };
      const savedEnSpecs = { ...defaultVehicle.copy.EN.specs, ...(saved.copy?.EN?.specs || {}) };
      if (id === "tiggo9") {
        if (savedCnSpecs.price === "50000（2026款）/58000美金（PHEV）") {
          savedCnSpecs.price = defaultVehicle.copy.CN.specs.price;
        }
        if (savedEnSpecs.price === "USD 50,000 (2026 model) / USD 58,000 (PHEV)") {
          savedEnSpecs.price = defaultVehicle.copy.EN.specs.price;
        }
      }

      mergedVehicles[id] = {
        ...defaultVehicle,
        copy: {
          CN: {
            title: saved.copy?.CN?.title ?? defaultVehicle.copy.CN.title,
            specs: savedCnSpecs,
          },
          EN: {
            title: saved.copy?.EN?.title ?? defaultVehicle.copy.EN.title,
            specs: savedEnSpecs,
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
          src: sanitizeImageSrc(saved.images?.[idx]?.src, defImg.src),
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
      const mergedPrice = mergeLocalized(savedItem.price, def.price);
      if (savedItem.id === "promo-tiggo9-2wd" && mergedPrice.CN === "45000美金") {
        mergedPrice.CN = def.price.CN;
      }
      mergedPromoVehicles.push({
        ...def,
        enabled: savedItem.enabled !== false,
        name: mergeLocalized(savedItem.name, def.name),
        specs: mergeLocalized(savedItem.specs, def.specs),
        price: mergedPrice,
        promoPrice: mergeLocalized(savedItem.promoPrice, def.promoPrice),
        image: (() => {
          const sanitizedSrc = sanitizeImageSrc(savedItem.image?.src, def.image.src);
          return {
            ...def.image,
            src: sanitizedSrc,
            ...(sanitizedSrc !== def.image.src ? { scale: 1, shiftX: 0, shiftY: 0 } : {}),
          };
        })(),
      });
    }

    for (const def of defaultPromo.vehicles) {
      if (!seenIds.has(def.id)) {
        mergedPromoVehicles.push(def);
      }
    }

    const mergedSubheading = mergeLocalized(savedPromo.subheading, defaultPromo.subheading);
    if (mergedSubheading.CN === "CARLOHA NIGERIA LTD") {
      mergedSubheading.CN = defaultPromo.subheading.CN;
    }
    if (mergedSubheading.EN === "CARLOHA NIGERIA LTD") {
      mergedSubheading.EN = defaultPromo.subheading.EN;
    }

    mergedPromo = {
      ...defaultPromo,
      heading: mergeLocalized(savedPromo.heading, defaultPromo.heading),
      subheading: mergedSubheading,
      trustBadge: mergeLocalized(savedPromo.trustBadge, defaultPromo.trustBadge),
      showOriginalPrice: savedPromo.showOriginalPrice !== false,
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

  const defaultSingleContact = cloneSingleVehicleContact(singleVehicleContactDefaults);
  const savedSingleContact =
    raw.singleVehicleContact && typeof raw.singleVehicleContact === "object"
      ? raw.singleVehicleContact
      : null;
  const mergedSingleContact = savedSingleContact
    ? {
        enabled: Boolean(savedSingleContact.enabled),
        advisorName: mergeLocalized(savedSingleContact.advisorName, defaultSingleContact.advisorName),
        advisorContact: mergeLocalized(savedSingleContact.advisorContact, defaultSingleContact.advisorContact),
        showroomNote: mergeLocalized(savedSingleContact.showroomNote, defaultSingleContact.showroomNote),
      }
    : defaultSingleContact;

  return {
    templateId: VALID_TEMPLATES.has(raw.templateId) ? raw.templateId : "singleVehicle",
    visualTheme: normalizeVisualTheme(raw.visualTheme) || "showroom",
    selectedVehicleId: raw.selectedVehicleId && mergedVehicles[raw.selectedVehicleId]
      ? raw.selectedVehicleId
      : defaultBrochureVehicleId,
    selectedLiAutoModelId: raw.selectedLiAutoModelId && mergedLiAuto[raw.selectedLiAutoModelId]
      ? raw.selectedLiAutoModelId
      : "liL6Max",
    brochureLanguage: raw.brochureLanguage === "EN" ? "EN" : "CN",
    vehicleStateById: mergedVehicles,
    liAutoStateById: mergedLiAuto,
    singleVehicleContact: mergedSingleContact,
    vipInvitation: mergedVip,
    promotionBrochure: mergedPromo,
  };
}

function getPromoCanvasHeightPx(vehicleCount) {
  const count = Math.max(1, vehicleCount);
  const fullRows = Math.floor(count / 2);
  const hasSpotlight = count % 2 === 1;
  const spotlightHeight = hasSpotlight ? 242 : 0;
  return Math.max(540, Math.round(260 + fullRows * 340 + spotlightHeight));
}

function getPromoPdfHeightMm(vehicleCount, heightPx) {
  return Math.round(210 * (heightPx / 794));
}

function EditableText({ value, className, onChange, multiline = false, ariaLabel = "Editable brochure text" }) {
  function handleBlur(event) {
    const nextValue = event.currentTarget.innerText;
    if (nextValue !== value) {
      onChange(nextValue);
    }
  }

  function handlePaste(event) {
    event.preventDefault();
    const text = event.clipboardData?.getData("text/plain") ?? "";
    const normalized = multiline ? text : text.replace(/\r?\n+/g, " ");
    document.execCommand?.("insertText", false, normalized);
  }

  function handleKeyDown(event) {
    if (!multiline && event.key === "Enter") {
      event.preventDefault();
      event.currentTarget.blur();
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
      onPaste={handlePaste}
      onKeyDown={handleKeyDown}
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
  totalCount = 0,
  isDragging,
  isDropTarget,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onMoveImage,
  onReplace,
  draggable = true,
  fit = "cover",
  imageScale = 1,
  imageShiftX = 0,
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
      const el = slotRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setSlotSize({
        width: el.clientWidth || rect.width,
        height: el.clientHeight || rect.height,
      });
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
    const safeScale = Number.isFinite(imageScale) && imageScale > 0 ? imageScale : 1;
    const pct = `${+(safeScale * 100).toFixed(2)}%`;

    let baseStyle;

    if (fit === "contain") {
      baseStyle = imageAspect > slotAspect
        ? { width: pct, height: "auto" }
        : { width: "auto", height: pct };
    } else {
      baseStyle = imageAspect > slotAspect
        ? { width: "auto", height: pct }
        : { width: pct, height: "auto" };
    }

    if (imageShiftX !== 0 || imageShiftY !== 0) {
      const xPercent = +(-50 - imageShiftX * 100).toFixed(2);
      const yPercent = +(-50 - imageShiftY * 100).toFixed(2);
      return { ...baseStyle, transform: `translate(${xPercent}%, ${yPercent}%)` };
    }

    return baseStyle;
  }, [fit, imageSize, slotSize, imageScale, imageShiftX, imageShiftY]);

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
      tabIndex={image.src ? 0 : undefined}
      className={`${styles.imageSlot} ${className || ""} ${isDragging ? styles.dragging : ""} ${isDropTarget ? styles.dropTarget : ""}`}
      draggable={draggable && Boolean(image.src)}
      onClick={event => {
        if (image.src && (event.target === event.currentTarget || event.target === imageRef.current)) {
          slotRef.current?.focus();
        }
      }}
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
      {draggable && image.src && onMoveImage ? (
        <div className={styles.slotQuickActions}>
          {dragIndex > 0 ? (
            <button
              type="button"
              onClick={() => onMoveImage(dragIndex, 0)}
              aria-label={ui.setAsMain}
            >
              {ui.setAsMain}
            </button>
          ) : null}
          {dragIndex > 0 ? (
            <button
              type="button"
              onClick={() => onMoveImage(dragIndex, dragIndex - 1)}
              aria-label={ui.movePrev}
            >
              ←
            </button>
          ) : null}
          {dragIndex < totalCount - 1 ? (
            <button
              type="button"
              onClick={() => onMoveImage(dragIndex, dragIndex + 1)}
              aria-label={ui.moveNext}
            >
              →
            </button>
          ) : null}
        </div>
      ) : null}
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
  visualTheme,
  language,
  ui,
  onUpdate,
  onReplaceImage,
}) {
  const isWarm = visualTheme === "showroom";
  const count = Math.max(1, visibleVehicles.length);
  const fullRowCount = Math.floor(count / 2);
  const hasTrailingSpotlight = visibleVehicles.length % 2 === 1;
  const showOriginalPrice = brochure.showOriginalPrice !== false;
  const gridTemplateRows = hasTrailingSpotlight
    ? fullRowCount > 0
      ? `repeat(${fullRowCount}, minmax(0, 1fr)) 232px`
      : "minmax(0, 1fr)"
    : `repeat(${Math.max(1, fullRowCount)}, minmax(0, 1fr))`;

  function updateField(key, value) {
    onUpdate(current => ({
      ...current,
      [key]: setLocalizedValue(
        current[key] ?? promotionBrochureDefaults[key],
        language,
        value
      ),
    }));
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
      className={`${styles.a4Page} ${styles.promotionPage} ${isWarm ? styles.promoThemeWarm : styles.promoThemeApple} ${language === "EN" ? styles.englishBrochure : ""}`}
      style={{ height: `${promoHeightPx}px` }}
    >
      <header className={`${styles.promotionHeader} ${isWarm ? styles.promoMastheadWarm : styles.promoMastheadApple}`}>
        <div className={styles.promoTopLogos}>
          <img
            className={styles.promotionLogo}
            src={isWarm ? "/brochure-assets/carloha-logo-white.png" : brochure.logo}
            alt="Carloha logo"
          />
          <img
            className={styles.promotionCheryLogo}
            src={isWarm ? "/brochure-assets/chery-logo-white.png" : "/brochure-assets/chery-logo-black.png"}
            alt="Chery logo"
          />
        </div>
        <div className={styles.promoHeaderMain}>
          <div className={styles.promoTitleGroup}>
            <EditableText
              value={getLocalizedValue(brochure.heading, language)}
              ariaLabel={ui.ariaPromoHeading}
              className={styles.promotionHeading}
              onChange={value => updateField("heading", value)}
            />
            <EditableText
              value={getLocalizedValue(brochure.subheading, language)}
              ariaLabel={ui.ariaPromoSubheading}
              className={styles.promotionSubheading}
              onChange={value => updateField("subheading", value)}
            />
          </div>
          {isWarm ? (
            <div className={styles.promoTrustPill}>
              <EditableText
                value={getLocalizedValue(brochure.trustBadge, language) || ui.promoTrustBadge}
                ariaLabel={ui.ariaPromoTrustBadge}
                className={styles.promoTrustPillText}
                onChange={value => updateField("trustBadge", value)}
              />
            </div>
          ) : null}
        </div>
      </header>

      <section
        className={styles.promotionVehicleList}
        style={{ gridTemplateRows }}
      >
        {visibleVehicles.map((vehicle, index) => {
          const isSpotlight = hasTrailingSpotlight && index === visibleVehicles.length - 1;
          const priceValue = getLocalizedValue(vehicle.price, language);
          const promoPriceValue = getLocalizedValue(vehicle.promoPrice, language);
          const isOriginalPlaceholder = isPromoPricePlaceholder(priceValue);
          const isPromoPlaceholder = isPromoPromoPricePlaceholder(promoPriceValue);
          const strikeOriginalPrice =
            Boolean(String(priceValue).trim()) &&
            Boolean(String(promoPriceValue).trim()) &&
            !isOriginalPlaceholder &&
            !isPromoPlaceholder;

          const cardHead = (
            <div className={styles.promoCardHead}>
              <div className={styles.promoCardTitleRow}>
                {isWarm ? (
                  <span className={styles.promotionVehicleNumber}>{String(index + 1).padStart(2, "0")}</span>
                ) : null}
                <EditableText
                  value={getLocalizedValue(vehicle.name, language)}
                  ariaLabel={`${vehicle.image.label} ${ui.ariaPromoModelName}`}
                  className={styles.promotionVehicleName}
                  onChange={value => updateVehicle(vehicle.id, "name", value)}
                />
              </div>
              {vehicle.category ? (
                <span className={styles.promoCategoryTag}>
                  {getLocalizedValue(vehicle.category, language)}
                </span>
              ) : null}
            </div>
          );

          const cardImage = (
            <ImageSlot
              image={vehicle.image}
              className={`${styles.promotionVehicleImage} ${isSpotlight ? styles.promoSpotlightImage : ""}`}
              onReplace={onReplaceImage}
              draggable={false}
              fit="contain"
              imageScale={vehicle.image.scale ?? 1}
              imageShiftX={vehicle.image.shiftX ?? 0}
              imageShiftY={vehicle.image.shiftY ?? 0}
              ui={ui}
            />
          );

          const cardSpecs = (
            <EditableText
              value={getLocalizedValue(vehicle.specs, language)}
              ariaLabel={`${vehicle.image.label} ${ui.ariaPromoSpec}`}
              className={styles.promotionSpecs}
              multiline
              onChange={value => updateVehicle(vehicle.id, "specs", value)}
            />
          );

          const cardPrices = (
            <div
              className={`${styles.promotionPrices} ${!showOriginalPrice ? styles.promotionPricesSingle : ""}`}
            >
              {showOriginalPrice ? (
                <div className={styles.promoPriceOriginal}>
                  <span>{promotionLabels.price[language]}</span>
                  <EditableText
                    value={priceValue}
                    ariaLabel={`${vehicle.image.label} ${ui.ariaPromoPrice}`}
                    className={`${styles.promotionPrice} ${strikeOriginalPrice ? styles.promotionPriceStruck : ""} ${isOriginalPlaceholder ? styles.promoPricePlaceholder : ""}`}
                    onChange={value => updateVehicle(vehicle.id, "price", value)}
                  />
                </div>
              ) : null}
              <div className={isWarm ? styles.promoPriceWarmRight : styles.promoPricePill}>
                <span>
                  {showOriginalPrice
                    ? promotionLabels.promoPrice[language]
                    : promotionLabels.singlePrice[language]}
                </span>
                <EditableText
                  value={promoPriceValue}
                  ariaLabel={`${vehicle.image.label} ${ui.ariaPromoPromoPrice}`}
                  className={`${styles.promotionPromoPrice} ${isPromoPlaceholder ? styles.promoPricePlaceholder : ""}`}
                  onChange={value => updateVehicle(vehicle.id, "promoPrice", value)}
                />
              </div>
            </div>
          );

          return (
            <article
              className={`${styles.promotionVehicle} ${isWarm ? styles.promoCardWarm : styles.promoCardApple} ${isSpotlight ? styles.promotionVehicleSpotlight : ""}`}
              data-vehicle-id={vehicle.id}
              key={vehicle.id}
            >
              {isSpotlight ? (
                <>
                  <div className={styles.promoSpotlightMedia}>{cardImage}</div>
                  <div className={styles.promoSpotlightBody}>
                    {cardHead}
                    {cardSpecs}
                    {cardPrices}
                  </div>
                </>
              ) : (
                <>
                  {cardHead}
                  {cardImage}
                  {cardSpecs}
                  {cardPrices}
                </>
              )}
            </article>
          );
        })}
      </section>

      <footer className={`${styles.promotionFooter} ${isWarm ? styles.promoFooterWarm : styles.promoFooterApple}`}>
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
          <div className={`${styles.liAutoSubSlots} ${subPhotos.every(img => !img.src) ? styles.liAutoSubSlotsEmpty : ""}`}>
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
        <div className={styles.liAutoFooterBrand}>
          <img className={styles.liAutoFooterLogo} src="/logo.png" alt="Carloha logo" />
          <span className={styles.liAutoFooterPartner}>{ui.liAutoFooterPartner}</span>
        </div>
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
  const [visualTheme, setVisualTheme] = useState("showroom");
  const [selectedVehicleId, setSelectedVehicleId] = useState(defaultBrochureVehicleId);
  const [selectedLiAutoModelId, setSelectedLiAutoModelId] = useState("liL6Max");
  const [brochureLanguage, setBrochureLanguage] = useState("CN");
  const [vehicleStateById, setVehicleStateById] = useState(buildInitialVehicleState);
  const [liAutoStateById, setLiAutoStateById] = useState(buildInitialLiAutoState);
  const [singleVehicleContact, setSingleVehicleContact] = useState(() => cloneSingleVehicleContact());
  const [vipInvitation, setVipInvitation] = useState(() => cloneVipInvitation(vipInvitationDefaults));
  const [promotionBrochure, setPromotionBrochure] = useState(() => clonePromotionBrochure(promotionBrochureDefaults));
  const [undoStack, setUndoStack] = useState([]);
  const [hasSavedDraft, setHasSavedDraft] = useState(false);
  const [exportFormat, setExportFormat] = useState(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [exportError, setExportError] = useState(null);
  const [pendingPlaceholderWarning, setPendingPlaceholderWarning] = useState(null);
  const [pendingShare, setPendingShare] = useState(null);
  const [draggedImageIndex, setDraggedImageIndex] = useState(null);
  const [dropTargetIndex, setDropTargetIndex] = useState(null);
  const [zoomMode, setZoomMode] = useState("fitPage");
  const [railWidth, setRailWidth] = useState(0);
  const [railHeight, setRailHeight] = useState(0);
  const [mobileSettingsOpen, setMobileSettingsOpen] = useState(false);
  const [mobileExportOpen, setMobileExportOpen] = useState(false);
  const [desktopMoreOpen, setDesktopMoreOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const hasLoadedDraftRef = useRef(false);
  const brochureRef = useRef(null);
  const previewRailRef = useRef(null);
  const desktopMoreRef = useRef(null);
  const undoHandlerRef = useRef(null);

  const ui = studioCopy[brochureLanguage] || studioCopy.CN;
  const isExporting = exportFormat !== null;

  const vehicleOptions = useMemo(() => Object.entries(brochureVehicles), []);
  const liAutoOptions = useMemo(() => Object.entries(liAutoBrochureDefaults), []);
  const currentVehicle = vehicleStateById[selectedVehicleId];
  const currentLiAutoVehicle = liAutoStateById[selectedLiAutoModelId];
  const currentCopy = currentVehicle.copy[brochureLanguage];
  const visibleSpecRows = specRows.filter(row => currentCopy.specs[row.key]);
  const priceSpecRow = visibleSpecRows.find(row => row.key === "price") || specRows.find(row => row.key === "price");
  const nonPriceSpecRows = visibleSpecRows.filter(row => row.key !== "price");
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
    let resolvedTemplateId = "singleVehicle";
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed = mergeSavedDraft(JSON.parse(raw));
        if (parsed) {
          resolvedTemplateId = parsed.templateId;
          setTemplateId(parsed.templateId);
          setVisualTheme(parsed.visualTheme);
          setSelectedVehicleId(parsed.selectedVehicleId);
          setSelectedLiAutoModelId(parsed.selectedLiAutoModelId);
          setBrochureLanguage(parsed.brochureLanguage);
          setVehicleStateById(parsed.vehicleStateById);
          setLiAutoStateById(parsed.liAutoStateById);
          setSingleVehicleContact(parsed.singleVehicleContact);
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
      const paramTheme = params.get("theme");
      if (paramTemplate && VALID_TEMPLATES.has(paramTemplate)) {
        resolvedTemplateId = paramTemplate;
        setTemplateId(paramTemplate);
      }
      const normalizedTheme = normalizeVisualTheme(paramTheme);
      if (normalizedTheme) {
        setVisualTheme(normalizedTheme);
      }
      if (paramModel && liAutoBrochureDefaults[paramModel]) {
        setSelectedLiAutoModelId(paramModel);
      } else if (paramModel && brochureVehicles[paramModel]) {
        setSelectedVehicleId(paramModel);
      }
    } catch {}

    if (resolvedTemplateId === "promotionList") {
      setZoomMode("fitWidth");
    }

    hasLoadedDraftRef.current = true;
  }, []);

  useEffect(() => {
    const railElement = previewRailRef.current;
    if (!railElement) return undefined;

    function updateRailSize() {
      setRailWidth(railElement.clientWidth || 0);
      setRailHeight(railElement.clientHeight || 0);
    }

    updateRailSize();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateRailSize);
      observer.observe(railElement);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", updateRailSize);
    return () => window.removeEventListener("resize", updateRailSize);
  }, []);

  useEffect(() => {
    if (!copySuccess) return undefined;
    const timer = window.setTimeout(() => setCopySuccess(false), 2600);
    return () => window.clearTimeout(timer);
  }, [copySuccess]);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    if (!desktopMoreOpen) return undefined;

    function handlePointerDown(event) {
      if (desktopMoreRef.current && !desktopMoreRef.current.contains(event.target)) {
        setDesktopMoreOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setDesktopMoreOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [desktopMoreOpen]);

  useEffect(() => {
    function handleUndoShortcut(event) {
      if (!(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey) return;
      if (event.key.toLowerCase() !== "z") return;

      const target = event.target;
      const tagName = target?.tagName?.toLowerCase();
      if (
        target?.isContentEditable ||
        tagName === "input" ||
        tagName === "textarea" ||
        tagName === "select"
      ) {
        return;
      }

      if (undoHandlerRef.current?.(true)) {
        event.preventDefault();
      }
    }

    window.addEventListener("keydown", handleUndoShortcut);
    return () => window.removeEventListener("keydown", handleUndoShortcut);
  }, []);

  useEffect(() => {
    setExportError(null);
    setPendingPlaceholderWarning(null);
  }, [templateId, selectedVehicleId, selectedLiAutoModelId, brochureLanguage]);

  useEffect(() => {
    if (!mobileSettingsOpen && !mobileExportOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setMobileSettingsOpen(false);
        setMobileExportOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileSettingsOpen, mobileExportOpen]);

  useEffect(() => {
    if (!hasLoadedDraftRef.current) return;
    try {
      const payload = {
        templateId,
        visualTheme,
        selectedVehicleId,
        selectedLiAutoModelId,
        brochureLanguage,
        vehicleStateById: sanitizeVehicleStateForStorage(vehicleStateById),
        liAutoStateById: sanitizeLiAutoStateForStorage(liAutoStateById),
        singleVehicleContact: cloneSingleVehicleContact(singleVehicleContact),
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
    visualTheme,
    selectedVehicleId,
    selectedLiAutoModelId,
    brochureLanguage,
    vehicleStateById,
    liAutoStateById,
    singleVehicleContact,
    vipInvitation,
    promotionBrochure,
  ]);

  function pushUndoSnapshot() {
    setExportError(null);
    setPendingPlaceholderWarning(null);
    setUndoStack(current => [
      ...current.slice(-(MAX_UNDO_STEPS - 1)),
      {
        vehicleStateById: Object.fromEntries(
          Object.entries(vehicleStateById).map(([id, vehicle]) => [id, cloneVehicle(vehicle)])
        ),
        liAutoStateById: Object.fromEntries(
          Object.entries(liAutoStateById).map(([id, vehicle]) => [id, cloneLiAutoVehicle(vehicle)])
        ),
        singleVehicleContact: cloneSingleVehicleContact(singleVehicleContact),
        vipInvitation: cloneVipInvitation(vipInvitation),
        promotionBrochure: clonePromotionBrochure(promotionBrochure),
      },
    ]);
  }

  function handleUndo(showToast = false) {
    if (!undoStack.length) return false;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack(current => current.slice(0, -1));
    setVehicleStateById(previous.vehicleStateById);
    setLiAutoStateById(previous.liAutoStateById);
    if (previous.singleVehicleContact) {
      setSingleVehicleContact(previous.singleVehicleContact);
    }
    setVipInvitation(previous.vipInvitation);
    setPromotionBrochure(previous.promotionBrochure);
    if (showToast) {
      setToastMessage(ui.toastUndoDone);
    }
    return true;
  }

  undoHandlerRef.current = handleUndo;

  function handleResetDefaults() {
    if (typeof window !== "undefined" && !window.confirm(ui.resetConfirm)) return;
    setUndoStack([]);
    setVehicleStateById(buildInitialVehicleState());
    setLiAutoStateById(buildInitialLiAutoState());
    setSingleVehicleContact(cloneSingleVehicleContact());
    setVipInvitation(cloneVipInvitation(vipInvitationDefaults));
    setPromotionBrochure(clonePromotionBrochure(promotionBrochureDefaults));
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {}
    setHasSavedDraft(false);
  }

  function toggleSingleVehicleContact() {
    pushUndoSnapshot();
    setSingleVehicleContact(current => ({
      ...current,
      enabled: !current.enabled,
    }));
  }

  function updateSingleVehicleContactField(key, value) {
    pushUndoSnapshot();
    setSingleVehicleContact(current => ({
      ...current,
      [key]: setLocalizedValue(current[key], brochureLanguage, value),
    }));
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
        image.id === imageId ? { ...image, src, scale: 1, shiftX: 0, shiftY: 0, fit: "cover" } : image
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
          ? { ...vehicle, image: { ...vehicle.image, src, scale: 1, shiftX: 0, shiftY: 0 } }
          : vehicle
      )),
    }));
  }

  function handleTemplateChange(nextTemplateId) {
    setTemplateId(nextTemplateId);
    setZoomMode(nextTemplateId === "promotionList" ? "fitWidth" : "fitPage");
    previewRailRef.current?.scrollTo({ top: 0 });
  }

  function togglePromotionOriginalPrice() {
    updatePromotion(current => ({
      ...current,
      showOriginalPrice: current.showOriginalPrice === false,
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

  async function captureBrochureCanvas(preferredScale) {
    if (typeof document !== "undefined" && document.fonts?.ready) {
      await document.fonts.ready;
    }
    await new Promise(resolve => window.requestAnimationFrame(resolve));
    await waitForImages(brochureRef.current);
    await new Promise(resolve => window.requestAnimationFrame(resolve));

    const width = brochureRef.current.scrollWidth || 794;
    const height = brochureRef.current.scrollHeight || 1123;
    const safeScale = computeSafeExportScale({
      width,
      height,
      preferredScale,
      isIOS: isIOSDevice(),
    });

    const { default: html2canvas } = await import("html2canvas");
    return html2canvas(brochureRef.current, {
      backgroundColor: isVipInvitation ? "#002D28" : visualTheme === "showroom" ? "#FCFBF9" : "#FFFFFF",
      scale: safeScale,
      useCORS: true,
      allowTaint: true,
      imageTimeout: 0,
      logging: false,
      windowWidth: width,
      windowHeight: height,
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

  function checkPlaceholdersBeforeAction(format) {
    setExportError(null);
    const warnings = detectUnfilledPlaceholders({
      templateId,
      language: brochureLanguage,
      currentVehicle,
      currentLiAutoVehicle,
      vipInvitation,
      singleVehicleContact,
      visiblePromoVehicles,
      promotionBrochure,
    });
    if (warnings.length > 0) {
      setPendingPlaceholderWarning({ format, warnings });
      return false;
    }
    return true;
  }

  async function downloadPdf(skipPlaceholderCheck = false) {
    if (!brochureRef.current || isExporting) return;

    if (!skipPlaceholderCheck && !checkPlaceholdersBeforeAction("pdf")) {
      return;
    }

    setPendingPlaceholderWarning(null);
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
        theme: visualTheme,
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
      setToastMessage(ui.toastPdfDone);
    } catch (error) {
      console.error("Brochure PDF export failed:", error);
      setExportError(ui.exportError);
    } finally {
      setExportFormat(null);
    }
  }

  async function downloadPng(skipPlaceholderCheck = false) {
    if (!brochureRef.current || isExporting) return;

    if (!skipPlaceholderCheck && !checkPlaceholdersBeforeAction("png")) {
      return;
    }

    setPendingPlaceholderWarning(null);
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
        theme: visualTheme,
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
      setToastMessage(ui.toastPngDone);
    } catch (error) {
      console.error("Brochure PNG export failed:", error);
      setExportError(ui.exportError);
    } finally {
      setExportFormat(null);
    }
  }

  async function copyImageToClipboard(skipPlaceholderCheck = false) {
    if (!brochureRef.current || isExporting) return;

    if (!skipPlaceholderCheck && !checkPlaceholdersBeforeAction("copy")) {
      return;
    }

    if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined") {
      setExportError(ui.copyError);
      return;
    }

    setPendingPlaceholderWarning(null);
    setCopySuccess(false);
    setExportFormat("copy");

    try {
      const canvas = await captureBrochureCanvas(2.5);
      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(result => {
          if (result) resolve(result);
          else reject(new Error("Clipboard PNG capture failed."));
        }, "image/png");
      });

      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      setCopySuccess(true);
      setToastMessage(ui.toastCopyDone);
      trackBrochureExport({
        templateId,
        theme: visualTheme,
        vehicle: activeModelName,
        format: "copy",
        language: brochureLanguage,
      });
    } catch (error) {
      console.error("Brochure clipboard copy failed:", error);
      setExportError(ui.copyError);
    } finally {
      setExportFormat(null);
    }
  }

  function handlePrint(skipPlaceholderCheck = false) {
    if (isExporting) return;

    if (!skipPlaceholderCheck && !checkPlaceholdersBeforeAction("print")) {
      return;
    }

    setPendingPlaceholderWarning(null);
    trackBrochureExport({
      templateId,
      theme: visualTheme,
      vehicle: activeModelName,
      format: "print",
      language: brochureLanguage,
    });
    setToastMessage(ui.toastPrintDone);
    window.print();
  }

  const showWarrantyTagline = currentVehicle.showWarrantyTagline !== false;
  const canvasBaseWidth = isVipInvitation ? 559 : 794;
  const canvasBaseHeight = isVipInvitation ? 794 : isPromotionList ? promoHeightPx : 1123;
  const isCompactRail = railWidth > 0 && railWidth <= 560;
  const fitWidthScale = railWidth > 0
    ? Math.min(1, Math.max(0.32, (railWidth - (isCompactRail ? 16 : 56)) / canvasBaseWidth))
    : 1;
  const fitPageScale = railWidth > 0 && railHeight > 0 && !isCompactRail
    ? Math.min(
        1,
        Math.max(
          0.32,
          Math.min((railWidth - 56) / canvasBaseWidth, (railHeight - 48) / canvasBaseHeight)
        )
      )
    : fitWidthScale;
  const activeScale = isExporting
    ? 1
    : zoomMode === "fitPage"
      ? fitPageScale
      : zoomMode === "fitWidth"
        ? fitWidthScale
        : zoomMode;
  const scalePercentLabel = `${Math.round(activeScale * 100)}%`;
  const pageShellClass = `${styles.pageShell} ${isPromotionList ? styles.promotionPageShell : ""} ${isVipInvitation ? styles.vipPageShell : ""} ${isExporting ? styles.exportingShell : ""}`;
  const pageShellStyle = {
    width: `${Math.round(canvasBaseWidth * activeScale)}px`,
    height: `${Math.round(canvasBaseHeight * activeScale)}px`,
  };
  const scaleWrapStyle =
    activeScale !== 1
      ? {
          width: `${canvasBaseWidth}px`,
          height: `${canvasBaseHeight}px`,
          transform: `scale(${activeScale})`,
          transformOrigin: "top left",
        }
      : undefined;

  return (
    <main className={styles.page}>
      <header className={styles.appBar}>
        <div className={styles.appBarCopy}>
          <Link className={styles.backLink} href="/">
            <span aria-hidden="true">←</span>
            <span className={styles.backLabelDesktop}>{ui.backToHub}</span>
            <span className={styles.backLabelMobile}>{ui.mobileBackShort}</span>
          </Link>
          <div className={styles.appBarTitles}>
            <h1>{ui.studioTitle}</h1>
          </div>
        </div>

        <div className={styles.desktopToolbarCenter}>
          <div className={styles.zoomControls} role="group" aria-label="Preview zoom">
            <button
              type="button"
              className={zoomMode === "fitPage" ? styles.zoomButtonActive : ""}
              onClick={() => setZoomMode("fitPage")}
            >
              {ui.zoomFitPage}
            </button>
            <button
              type="button"
              className={zoomMode === "fitWidth" ? styles.zoomButtonActive : ""}
              onClick={() => setZoomMode("fitWidth")}
            >
              {ui.zoomFitWidth}
            </button>
            <button
              type="button"
              className={zoomMode === 0.75 ? styles.zoomButtonActive : ""}
              onClick={() => setZoomMode(0.75)}
            >
              75%
            </button>
            <button
              type="button"
              className={zoomMode === 1 ? styles.zoomButtonActive : ""}
              onClick={() => setZoomMode(1)}
            >
              100%
            </button>
          </div>
          <span className={styles.toolbarScaleTag} aria-live="polite">{scalePercentLabel}</span>
          <span className={styles.toolbarSep} aria-hidden="true" />
          <span className={styles.toolbarDimTag}>{dimensionLabel}</span>
        </div>

        <div className={styles.appBarActions}>
          <button
            className={`${styles.secondaryActionButton} ${styles.desktopExportAction}`}
            type="button"
            title={ui.exportPngTooltip}
            onClick={() => downloadPng(false)}
            disabled={isExporting}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <span>{exportFormat === "png" ? ui.preparingPng : ui.exportPngShort}</span>
          </button>

          <div className={styles.desktopMoreMenuWrap} ref={desktopMoreRef}>
            <button
              className={`${styles.secondaryActionButton} ${styles.desktopMoreBtn}`}
              type="button"
              aria-label={ui.mobileMoreExportAria}
              aria-haspopup="menu"
              aria-expanded={desktopMoreOpen}
              onClick={() => setDesktopMoreOpen(current => !current)}
              disabled={isExporting}
            >
              <span>{ui.mobileMoreExport}</span>
              <span className={styles.caretGlyph} aria-hidden="true">▾</span>
            </button>
            {desktopMoreOpen ? (
              <div className={styles.desktopMoreMenu} role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className={styles.desktopMoreMenuItem}
                  disabled={isExporting}
                  onClick={() => {
                    setDesktopMoreOpen(false);
                    copyImageToClipboard(false);
                  }}
                >
                  <strong>
                    {exportFormat === "copy"
                      ? ui.copyingImage
                      : copySuccess
                        ? ui.copiedImage
                        : ui.copyImage}
                  </strong>
                  <span>{ui.mobileCopyImageDesc}</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className={styles.desktopMoreMenuItem}
                  disabled={isExporting}
                  onClick={() => {
                    setDesktopMoreOpen(false);
                    handlePrint(false);
                  }}
                >
                  <strong>{ui.printPdf}</strong>
                  <span>{ui.mobilePrintPdfDesc}</span>
                </button>
              </div>
            ) : null}
          </div>

          <button
            className={styles.mobileExportMenuBtn}
            type="button"
            aria-label={ui.mobileMoreExportAria}
            aria-expanded={mobileExportOpen}
            onClick={() => {
              setMobileSettingsOpen(false);
              setMobileExportOpen(current => !current);
            }}
            disabled={isExporting}
          >
            {ui.mobileMoreExport} ▾
          </button>

          <button
            className={styles.downloadButton}
            type="button"
            title={ui.downloadPdfTooltip}
            onClick={() => downloadPdf(false)}
            disabled={isExporting}
          >
            <svg className={styles.desktopBtnIcon} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span>{exportFormat === "pdf" ? ui.preparingPdf : ui.downloadPdf}</span>
          </button>
        </div>
      </header>

      {exportError ? (
        <div className={styles.exportErrorBanner} role="alert">
          <span>{exportError}</span>
          <button type="button" onClick={() => setExportError(null)}>{ui.dismiss}</button>
        </div>
      ) : null}

      {pendingPlaceholderWarning ? (
        <div className={styles.exportWarningBanner} role="alertdialog" aria-labelledby="brochurePlaceholderWarningTitle">
          <div className={styles.exportWarningCopy}>
            <strong id="brochurePlaceholderWarningTitle">{ui.placeholderWarningTitle}</strong>
            <ul>
              {pendingPlaceholderWarning.warnings.map(warning => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          </div>
          <div className={styles.exportWarningActions}>
            <button
              type="button"
              onClick={() => {
                const targetFormat = pendingPlaceholderWarning.format;
                if (targetFormat === "pdf") {
                  downloadPdf(true);
                } else if (targetFormat === "copy") {
                  copyImageToClipboard(true);
                } else if (targetFormat === "print") {
                  handlePrint(true);
                } else {
                  downloadPng(true);
                }
              }}
            >
              {ui.exportAnyway}
            </button>
            <button type="button" onClick={() => setPendingPlaceholderWarning(null)}>
              {ui.backToEdit}
            </button>
          </div>
        </div>
      ) : null}

      {pendingShare ? (
        <div className={styles.savePrompt} role="status">
          <span>{pendingShare.fileName}</span>
          <button type="button" onClick={sharePendingFile}>
            {pendingShare.kind === "png" ? ui.savePng : ui.savePdf}
          </button>
          <button type="button" onClick={() => setPendingShare(null)}>{ui.cancel}</button>
        </div>
      ) : null}

      <section className={styles.mobileQuickBar} aria-label={ui.basicsTitle}>
        <div
          className={`${styles.mobileQuickSelects} ${!isSingleVehicle ? styles.mobileQuickSelectsSingle : ""}`}
        >
          <select
            aria-label={ui.templateLabel}
            value={templateId}
            onChange={event => handleTemplateChange(event.target.value)}
          >
            <option value="singleVehicle">{ui.templateSingle}</option>
            <option value="promotionList">{ui.templatePromo}</option>
            {ENABLE_LI_AUTO_BROCHURE ? (
              <option value="liAutoBrochure">{ui.templateLiAuto}</option>
            ) : null}
            {ENABLE_VIP_INVITATION ? (
              <option value="vipInvitation">{ui.templateVip}</option>
            ) : null}
          </select>
          {isSingleVehicle ? (
            <select
              aria-label={ui.modelLabel}
              value={selectedVehicleId}
              onChange={event => setSelectedVehicleId(event.target.value)}
            >
              {vehicleOptions.map(([id, vehicle]) => (
                <option key={id} value={id}>{vehicle.label}</option>
              ))}
            </select>
          ) : null}
        </div>

        <div className={styles.mobileQuickPills}>
          {(isSingleVehicle || isPromotionList) ? (
            <div className={`${styles.languageToggle} ${styles.mobileQuickStyleToggle}`} aria-label={ui.themeAria}>
              <button
                className={visualTheme === "showroom" ? styles.activeLanguage : ""}
                type="button"
                onClick={() => setVisualTheme("showroom")}
                aria-pressed={visualTheme === "showroom"}
              >
                {ui.themeShowroom}
              </button>
              <button
                className={visualTheme === "minimal" ? styles.activeLanguage : ""}
                type="button"
                onClick={() => setVisualTheme("minimal")}
                aria-pressed={visualTheme === "minimal"}
              >
                {ui.themeMinimal}
              </button>
            </div>
          ) : null}

          <div className={`${styles.languageToggle} ${styles.mobileQuickLangToggle}`} aria-label={ui.languageAria}>
            <button
              className={brochureLanguage === "CN" ? styles.activeLanguage : ""}
              type="button"
              onClick={() => setBrochureLanguage("CN")}
              aria-pressed={brochureLanguage === "CN"}
            >
              中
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

          <button
            type="button"
            className={styles.mobileSettingsButton}
            aria-expanded={mobileSettingsOpen}
            onClick={() => {
              setMobileExportOpen(false);
              setMobileSettingsOpen(true);
            }}
          >
            {isPromotionList ? ui.mobilePromoSettingsBtn : ui.mobileSettingsBtn}
          </button>
        </div>
      </section>

      <div className={styles.workspace}>
        <aside
          className={`${styles.settingsPanel} ${mobileSettingsOpen ? styles.settingsPanelMobileOpen : ""}`}
          aria-label={ui.settingsTitle}
        >
          <div className={styles.mobileSheetHeader}>
            <span className={styles.mobileSheetGrabber} aria-hidden="true" />
            <div className={styles.mobileSheetHeaderRow}>
              <strong>{ui.mobileSettingsSheetTitle}</strong>
              <button
                type="button"
                className={styles.mobileSheetDoneBtn}
                onClick={() => setMobileSettingsOpen(false)}
              >
                {ui.mobileDone}
              </button>
            </div>
          </div>

          <section
            className={`${styles.settingsSection} ${styles.settingsSectionFirst} ${!isSingleVehicle ? styles.mobileHideInSheet : ""}`}
            aria-labelledby="brochureBasicsTitle"
          >
            <div className={`${styles.sectionHeading} ${styles.mobileHideInSheet}`}>
              <h3 id="brochureBasicsTitle">{ui.basicsTitle}</h3>
            </div>

            <div className={styles.settingsFields}>
              <div className={`${styles.controlGroup} ${styles.mobileHideInSheet}`}>
                <label htmlFor="brochureTemplate">{ui.templateLabel}</label>
                <select
                  id="brochureTemplate"
                  value={templateId}
                  onChange={event => handleTemplateChange(event.target.value)}
                >
                  <option value="singleVehicle">{ui.templateSingle}</option>
                  <option value="promotionList">{ui.templatePromo}</option>
                  {ENABLE_LI_AUTO_BROCHURE ? (
                    <option value="liAutoBrochure">{ui.templateLiAuto}</option>
                  ) : null}
                  {ENABLE_VIP_INVITATION ? (
                    <option value="vipInvitation">{ui.templateVip}</option>
                  ) : null}
                </select>
              </div>

              {isSingleVehicle ? (
                <div className={`${styles.controlGroup} ${styles.mobileHideInSheet}`}>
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

              <div className={`${styles.languageField} ${styles.mobileHideInSheet}`}>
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

              {(isSingleVehicle || isPromotionList) ? (
                <div className={`${styles.languageField} ${styles.mobileHideInSheet}`}>
                  <span className={styles.controlLabel}>{ui.themeLabel}</span>
                  <div className={styles.languageToggle} aria-label={ui.themeAria}>
                    <button
                      className={visualTheme === "showroom" ? styles.activeLanguage : ""}
                      type="button"
                      onClick={() => setVisualTheme("showroom")}
                      aria-pressed={visualTheme === "showroom"}
                    >
                      {ui.themeShowroom}
                    </button>
                    <button
                      className={visualTheme === "minimal" ? styles.activeLanguage : ""}
                      type="button"
                      onClick={() => setVisualTheme("minimal")}
                      aria-pressed={visualTheme === "minimal"}
                    >
                      {ui.themeMinimal}
                    </button>
                  </div>
                </div>
              ) : null}

              {isSingleVehicle ? (
                <label className={styles.contactToggleRow}>
                  <input
                    type="checkbox"
                    checked={Boolean(singleVehicleContact.enabled)}
                    onChange={toggleSingleVehicleContact}
                  />
                  <span>{ui.showContactBarLabel}</span>
                </label>
              ) : null}

              {isPromotionList ? (
                <label className={styles.contactToggleRow}>
                  <input
                    type="checkbox"
                    checked={promotionBrochure.showOriginalPrice !== false}
                    onChange={togglePromotionOriginalPrice}
                  />
                  <span>{ui.showOriginalPriceLabel}</span>
                </label>
              ) : null}
            </div>
          </section>

          <section className={`${styles.settingsSection} ${styles.editSection}`} aria-labelledby="brochureEditTitle">
            <div className={styles.sectionHeading}>
              <h3 id="brochureEditTitle">{ui.editTitle}</h3>
              <span className={`${styles.draftStatusInline} ${hasSavedDraft ? styles.draftStatusSaved : ""}`}>
                <i aria-hidden="true" />
                {hasSavedDraft ? ui.draftSaved : ui.draftReady}
              </span>
            </div>

            <div className={styles.draftRow}>
              <div className={styles.historyActions}>
                <button
                  type="button"
                  onClick={() => handleUndo(true)}
                  disabled={!undoStack.length}
                  title="Ctrl / Cmd + Z"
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
          </section>

          {isPromotionList ? (
            <section className={styles.settingsSection} aria-labelledby="promoVehicleManagerTitle">
              <div className={styles.sectionHeading}>
                <h3 id="promoVehicleManagerTitle">{ui.promoVehiclesTitle}</h3>
                <span className={styles.promoCountBadge}>
                  {ui.visibleCount(visiblePromoVehicles.length, promotionBrochure.vehicles.length)}
                </span>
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

          <details className={styles.instructionsDetails}>
            <summary>{ui.instructionsSummary}</summary>
            <ul>
              {ui.instructions.map(instruction => <li key={instruction}>{instruction}</li>)}
            </ul>
          </details>
        </aside>

        <section className={styles.previewPanel} aria-label={ui.previewTitle}>
          <div className={styles.previewHeader}>
            <div>
              <p className={styles.previewDescription}>{ui.previewDesc}</p>
            </div>
            <div className={styles.previewMeta}>
              {undoStack.length > 0 ? (
                <button
                  type="button"
                  className={styles.mobileInlineUndo}
                  onClick={() => handleUndo(true)}
                >
                  {ui.mobileUndoShort}
                </button>
              ) : null}
              <div className={styles.zoomControls} role="group" aria-label="Preview zoom">
                <button
                  type="button"
                  className={zoomMode === "fitPage" || zoomMode === "fitWidth" ? styles.zoomButtonActive : ""}
                  onClick={() => setZoomMode("fitPage")}
                >
                  {ui.zoomFit}
                </button>
                <button
                  type="button"
                  className={`${styles.zoomMidButton} ${zoomMode === 0.75 ? styles.zoomButtonActive : ""}`}
                  onClick={() => setZoomMode(0.75)}
                >
                  75%
                </button>
                <button
                  type="button"
                  className={zoomMode === 1 ? styles.zoomButtonActive : ""}
                  onClick={() => setZoomMode(1)}
                >
                  100%
                </button>
              </div>
            </div>
          </div>

          <div
            ref={previewRailRef}
            className={styles.previewRail}
            aria-label={`${templateLabel} ${ui.previewAriaSuffix}`}
          >
            <div className={pageShellClass} style={pageShellStyle}>
              <div className={styles.canvasScaleWrap} style={scaleWrapStyle}>
                <div ref={brochureRef} className={isExporting ? styles.exporting : ""}>
                {isPromotionList ? (
                  <PromotionTemplate
                    brochure={promotionBrochure}
                    visibleVehicles={visiblePromoVehicles}
                    promoHeightPx={promoHeightPx}
                    visualTheme={visualTheme}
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
                ) : visualTheme === "showroom" ? (
                  <article
                    className={`${styles.a4Page} ${styles.singleThemeWarm} ${brochureLanguage === "EN" ? styles.englishBrochure : ""}`}
                  >
                    <header className={styles.warmHeader}>
                      <div className={styles.warmBrandBar}>
                        <div className={styles.warmBrandLeft}>
                          <img
                            className={styles.warmWhiteCarloha}
                            src="/brochure-assets/carloha-logo-white.png"
                            alt="Carloha logo"
                          />
                          <span className={styles.warmBrandPipe} />
                          <img
                            className={styles.warmWhiteChery}
                            src="/brochure-assets/chery-logo-white.png"
                            alt="Chery logo"
                          />
                        </div>
                        <span className={styles.warmOfficialPill}>{ui.singleOfficialEyebrow}</span>
                      </div>
                    </header>

                    <div className={styles.warmTitleRow}>
                      <EditableText
                        value={currentCopy.title}
                        ariaLabel={ui.ariaBrochureTitle}
                        className={styles.warmTitle}
                        multiline
                        onChange={updateTitle}
                      />
                    </div>

                    <section className={styles.warmHeroRow}>
                      <ImageSlot
                        image={heroImage}
                        fit={heroImage.fit ?? "cover"}
                        imageScale={heroImage.scale ?? 1}
                        imageShiftX={heroImage.shiftX ?? 0}
                        imageShiftY={heroImage.shiftY ?? 0}
                        className={styles.warmHeroSlot}
                        dragIndex={0}
                        dropIndex={0}
                        totalCount={visibleImages.length}
                        isDragging={draggedImageIndex === 0}
                        isDropTarget={dropTargetIndex === 0 && draggedImageIndex !== null}
                        onDragStart={handleImageDragStart}
                        onDragOver={handleImageDragOver}
                        onDrop={handleImageDrop}
                        onDragEnd={handleImageDragEnd}
                        onMoveImage={moveImage}
                        onReplace={replaceImage}
                        ui={ui}
                      />
                      <div className={styles.warmHeroRight}>
                        {priceSpecRow ? (
                          <div className={styles.warmPriceCard}>
                            <span className={styles.warmPriceBoxLabel}>{ui.officialPriceLabel}</span>
                            <EditableText
                              value={currentCopy.specs[priceSpecRow.key]}
                              ariaLabel={`${priceSpecRow.label[brochureLanguage]} ${ui.ariaValueSuffix}`}
                              className={styles.warmPriceValue}
                              multiline
                              onChange={value => updateSpec(priceSpecRow.key, value)}
                            />
                          </div>
                        ) : null}
                        <div className={styles.warmSpecCard}>
                          {nonPriceSpecRows.map(row => (
                            <div className={styles.warmSpecRow} key={row.key}>
                              <span className={styles.warmSpecLabel}>{row.label[brochureLanguage]}</span>
                              <EditableText
                                value={currentCopy.specs[row.key]}
                                ariaLabel={`${row.label[brochureLanguage]} ${ui.ariaValueSuffix}`}
                                className={styles.warmSpecValue}
                                multiline={row.key !== "dimensions" && row.key !== "tireSize"}
                                onChange={value => updateSpec(row.key, value)}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </section>

                    {showWarrantyTagline ? (
                      <div className={styles.warmPromiseBar}>
                        {ui.warrantyCards.map((item, idx) => (
                          <span key={idx} className={styles.warmPromiseItem}>
                            <strong>{item.num}</strong>
                            <span>{item.text}</span>
                          </span>
                        ))}
                      </div>
                    ) : null}

                    <section className={styles.warmGallery}>
                      {gridImages.map((image, index) => {
                        const imageIndex = index + 1;
                        return (
                          <ImageSlot
                            key={image.id}
                            image={image}
                            fit={image.fit ?? "cover"}
                            imageScale={image.scale ?? 1}
                            imageShiftX={image.shiftX ?? 0}
                            imageShiftY={image.shiftY ?? 0}
                            className={styles.warmGallerySlot}
                            dragIndex={imageIndex}
                            dropIndex={imageIndex}
                            totalCount={visibleImages.length}
                            isDragging={draggedImageIndex === imageIndex}
                            isDropTarget={dropTargetIndex === imageIndex && draggedImageIndex !== null}
                            onDragStart={handleImageDragStart}
                            onDragOver={handleImageDragOver}
                            onDrop={handleImageDrop}
                            onDragEnd={handleImageDragEnd}
                            onMoveImage={moveImage}
                            onReplace={replaceImage}
                            ui={ui}
                          />
                        );
                      })}
                    </section>

                    <footer className={styles.warmFooter}>
                      {singleVehicleContact.enabled ? (
                        <>
                          <div className={styles.singleContactMain}>
                            <EditableText
                              value={getLocalizedValue(singleVehicleContact.advisorName, brochureLanguage)}
                              ariaLabel="Advisor name"
                              className={styles.singleContactName}
                              onChange={val => updateSingleVehicleContactField("advisorName", val)}
                            />
                            <EditableText
                              value={getLocalizedValue(singleVehicleContact.advisorContact, brochureLanguage)}
                              ariaLabel="Advisor contact"
                              className={styles.warmFooterPhone}
                              onChange={val => updateSingleVehicleContactField("advisorContact", val)}
                            />
                          </div>
                          <EditableText
                            value={getLocalizedValue(singleVehicleContact.showroomNote, brochureLanguage)}
                            ariaLabel="Showroom note"
                            className={styles.singleContactNote}
                            onChange={val => updateSingleVehicleContactField("showroomNote", val)}
                          />
                        </>
                      ) : (
                        <>
                          <span className={styles.warmFooterQuiet}>{ui.defaultFooterLeft}</span>
                          <span className={styles.singleContactNote}>{ui.defaultFooterBrand}</span>
                        </>
                      )}
                    </footer>
                  </article>
                ) : (
                  <article
                    className={`${styles.a4Page} ${styles.singleThemeApple} ${brochureLanguage === "EN" ? styles.englishBrochure : ""}`}
                  >
                    <header className={styles.appleHeader}>
                      <div className={styles.appleBrandBar}>
                        <div className={styles.appleLogos}>
                          <img className={styles.appleCarlohaLogo} src={currentVehicle.logo} alt="Carloha logo" />
                          <span className={styles.appleLogoSep} />
                          <img
                            className={styles.appleCheryLogo}
                            src="/brochure-assets/chery-logo-black.png"
                            alt="Chery logo"
                          />
                        </div>
                        <span className={styles.appleEyebrow}>{ui.singleOfficialEyebrow}</span>
                      </div>
                      <EditableText
                        value={currentCopy.title}
                        ariaLabel={ui.ariaBrochureTitle}
                        className={styles.appleTitle}
                        multiline
                        onChange={updateTitle}
                      />
                    </header>

                    <section className={styles.appleHeroBento}>
                      <ImageSlot
                        image={heroImage}
                        fit={heroImage.fit ?? "cover"}
                        imageScale={heroImage.scale ?? 1}
                        imageShiftX={heroImage.shiftX ?? 0}
                        imageShiftY={heroImage.shiftY ?? 0}
                        className={styles.appleHeroSlot}
                        dragIndex={0}
                        dropIndex={0}
                        totalCount={visibleImages.length}
                        isDragging={draggedImageIndex === 0}
                        isDropTarget={dropTargetIndex === 0 && draggedImageIndex !== null}
                        onDragStart={handleImageDragStart}
                        onDragOver={handleImageDragOver}
                        onDrop={handleImageDrop}
                        onDragEnd={handleImageDragEnd}
                        onMoveImage={moveImage}
                        onReplace={replaceImage}
                        ui={ui}
                      />
                      <div className={styles.appleHeroRight}>
                        {priceSpecRow ? (
                          <div className={styles.applePriceTile}>
                            <span className={styles.applePriceLabel}>{ui.officialPriceLabel}</span>
                            <EditableText
                              value={currentCopy.specs[priceSpecRow.key]}
                              ariaLabel={`${priceSpecRow.label[brochureLanguage]} ${ui.ariaValueSuffix}`}
                              className={styles.applePriceValue}
                              multiline
                              onChange={value => updateSpec(priceSpecRow.key, value)}
                            />
                          </div>
                        ) : null}
                        <div className={styles.appleSpecTile}>
                          {nonPriceSpecRows.map(row => (
                            <div className={styles.appleSpecItem} key={row.key}>
                              <span className={styles.appleSpecLabel}>{row.label[brochureLanguage]}</span>
                              <EditableText
                                value={currentCopy.specs[row.key]}
                                ariaLabel={`${row.label[brochureLanguage]} ${ui.ariaValueSuffix}`}
                                className={styles.appleSpecValue}
                                multiline={row.key !== "dimensions" && row.key !== "tireSize"}
                                onChange={value => updateSpec(row.key, value)}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </section>

                    {showWarrantyTagline ? (
                      <section className={styles.applePromiseBento}>
                        {ui.warrantyCards.map((item, idx) => (
                          <div className={styles.applePromiseCard} key={idx}>
                            <strong>{item.num}</strong>
                            <span>{item.text}</span>
                          </div>
                        ))}
                      </section>
                    ) : null}

                    <section className={styles.appleGalleryBento}>
                      {gridImages.map((image, index) => {
                        const imageIndex = index + 1;
                        return (
                          <ImageSlot
                            key={image.id}
                            image={image}
                            fit={image.fit ?? "cover"}
                            imageScale={image.scale ?? 1}
                            imageShiftX={image.shiftX ?? 0}
                            imageShiftY={image.shiftY ?? 0}
                            className={styles.applePhotoSlot}
                            dragIndex={imageIndex}
                            dropIndex={imageIndex}
                            totalCount={visibleImages.length}
                            isDragging={draggedImageIndex === imageIndex}
                            isDropTarget={dropTargetIndex === imageIndex && draggedImageIndex !== null}
                            onDragStart={handleImageDragStart}
                            onDragOver={handleImageDragOver}
                            onDrop={handleImageDrop}
                            onDragEnd={handleImageDragEnd}
                            onMoveImage={moveImage}
                            onReplace={replaceImage}
                            ui={ui}
                          />
                        );
                      })}
                    </section>

                    <footer className={styles.appleFooter}>
                      {singleVehicleContact.enabled ? (
                        <>
                          <div className={styles.singleContactMain}>
                            <EditableText
                              value={getLocalizedValue(singleVehicleContact.advisorName, brochureLanguage)}
                              ariaLabel="Advisor name"
                              className={styles.appleFooterName}
                              onChange={val => updateSingleVehicleContactField("advisorName", val)}
                            />
                            <EditableText
                              value={getLocalizedValue(singleVehicleContact.advisorContact, brochureLanguage)}
                              ariaLabel="Advisor contact"
                              className={styles.appleFooterPhone}
                              onChange={val => updateSingleVehicleContactField("advisorContact", val)}
                            />
                          </div>
                          <EditableText
                            value={getLocalizedValue(singleVehicleContact.showroomNote, brochureLanguage)}
                            ariaLabel="Showroom note"
                            className={styles.appleFooterNote}
                            onChange={val => updateSingleVehicleContactField("showroomNote", val)}
                          />
                        </>
                      ) : (
                        <>
                          <span className={styles.appleFooterNote}>{ui.defaultFooterLeft}</span>
                          <span className={styles.appleFooterNote}>{ui.defaultFooterBrand}</span>
                        </>
                      )}
                    </footer>
                  </article>
                )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {(mobileSettingsOpen || mobileExportOpen) ? (
        <div
          className={styles.mobileSheetBackdrop}
          onClick={() => {
            setMobileSettingsOpen(false);
            setMobileExportOpen(false);
          }}
          aria-hidden="true"
        />
      ) : null}

      {mobileExportOpen ? (
        <div
          className={styles.mobileExportSheet}
          role="dialog"
          aria-modal="true"
          aria-label={ui.mobileExportSheetTitle}
        >
          <span className={styles.mobileSheetGrabber} aria-hidden="true" />
          <div className={styles.mobileExportSheetHeader}>
            <strong>{ui.mobileExportSheetTitle}</strong>
            <button
              type="button"
              className={styles.mobileSheetDoneBtn}
              onClick={() => setMobileExportOpen(false)}
            >
              {ui.cancel}
            </button>
          </div>
          <div className={styles.mobileExportActions}>
            <button
              type="button"
              className={styles.mobileExportActionRow}
              disabled={isExporting}
              onClick={() => {
                setMobileExportOpen(false);
                downloadPng(false);
              }}
            >
              <strong>{exportFormat === "png" ? ui.preparingPng : ui.exportPng}</strong>
              <span>{ui.mobileExportPngDesc}</span>
            </button>
            <button
              type="button"
              className={styles.mobileExportActionRow}
              disabled={isExporting}
              onClick={() => {
                setMobileExportOpen(false);
                copyImageToClipboard(false);
              }}
            >
              <strong>
                {exportFormat === "copy"
                  ? ui.copyingImage
                  : copySuccess
                    ? ui.copiedImage
                    : ui.copyImage}
              </strong>
              <span>{ui.mobileCopyImageDesc}</span>
            </button>
            <button
              type="button"
              className={styles.mobileExportActionRow}
              disabled={isExporting}
              onClick={() => {
                setMobileExportOpen(false);
                handlePrint(false);
              }}
            >
              <strong>{ui.printPdf}</strong>
              <span>{ui.mobilePrintPdfDesc}</span>
            </button>
            <button
              type="button"
              className={`${styles.mobileExportActionRow} ${styles.mobileExportActionPrimary}`}
              disabled={isExporting}
              onClick={() => {
                setMobileExportOpen(false);
                downloadPdf(false);
              }}
            >
              <strong>{exportFormat === "pdf" ? ui.preparingPdf : ui.downloadPdf}</strong>
              <span>{ui.mobileDownloadPdfDesc}</span>
            </button>
          </div>
        </div>
      ) : null}

      {toastMessage ? (
        <div className={styles.exportToast} role="status" aria-live="polite">
          <span className={styles.exportToastDot} aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      ) : null}
    </main>
  );
}
