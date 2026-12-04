import { inferBrand } from "./brands.js";

export const vehicleOrder = [
  "Tiggo 9",
  "Tiggo 9 2WD",
  "Tiggo V",
  "Tiggo 8 Pro",
  "Chery Q",
  "Tiggo 4",
  "Himla",
  "Tiggo 2 Pro",
  "Arrizo 5",
  "iCAUR V23",
  "Tiggo 7",
  "Li L6 Max",
  "Li L9 Ultra",
];
export const materialTypeOrder = ["Specification Sheet", "Brochures", "Flyers", "Official Photos", "Official Videos", "Social Media Videos", "Training Materials"];
export const generalOrder = ["Dealer Guidelines", "Brand Assets", "Logo", "Event Materials", "Showroom Materials", "Holiday Campaigns", "PR Articles"];


function descriptionFor(type, vehicle) {
  const descriptions = {
    "Specification Sheet": "Official specification sheet.",
    "Brochures": "Official brochures.",
    "Flyers": "Official flyers.",
    "Official Photos": "Official vehicle photos.",
    "Official Videos": "Official vehicle videos.",
    "Social Media Videos": "Social media videos for promotion.",
    "Training Materials": "Training materials for sales and dealers."
  };
  return `${descriptions[type] || "Official marketing materials."} For ${vehicle}.`;
}

const vehicleLinks = {
  "Tiggo 9": "https://drive.google.com/drive/folders/1ZnPuOvzazPDTABAfjhuVOPSTMRyDFBbA?usp=drive_link",
  "Tiggo 9 2WD": "https://drive.google.com/drive/folders/1ZnPuOvzazPDTABAfjhuVOPSTMRyDFBbA?usp=drive_link",
  "Tiggo 7": "Coming Soon",
  "Tiggo V": "Coming Soon",
  "Himla": "https://drive.google.com/drive/folders/1W_-WcSZc8-oReGnjP7uS6L52Z9MgnVgt?usp=drive_link",
  "iCAUR V23": "https://drive.google.com/drive/folders/1Dft5u21m8XymOuVGsqcH-9UII-M517l2?usp=drive_link",
  "Tiggo 2 Pro": "https://drive.google.com/drive/folders/1L_NKFOQgZDG3SI7sMgqUTJ5OHbSgxwgn?usp=drive_link",
  "Tiggo 4": "https://drive.google.com/drive/folders/1FYk8z4jdMTEX_1EOyMgWRhQVHQLb0yi0?usp=drive_link",
  "Tiggo 8 Pro": "https://drive.google.com/drive/folders/18eMWpwVulNOzVrhPHUhYF2JWkDgUsdZg?usp=drive_link",
  "Arrizo 5": "https://drive.google.com/drive/folders/1MMvvoCQBuwb9Ym_ZxLTohFsNEMoz5SVU?usp=drive_link",
  "Chery Q": "Coming Soon",
  "Li L6 Max": "Coming Soon",
  "Li L9 Ultra": "Coming Soon"
};

const vehicleImages = {
  "Tiggo 9": "/vehicles/tiggo9.png",
  "Tiggo 9 2WD": "/brochure-assets/tiggo9-2wd-1.png",
  "Tiggo 7": "",
  "Tiggo V": "/vehicles/tiggo-v.png",
  "Himla": "/vehicles/himla.png",
  "iCAUR V23": "/vehicles/icaurv23.png",
  "Tiggo 2 Pro": "/vehicles/tiggo2pro.png",
  "Tiggo 4": "/vehicles/tiggo4.png",
  "Tiggo 8 Pro": "/vehicles/tiggo8pro.png",
  "Arrizo 5": "/vehicles/arrizo5.png",
  "Chery Q": "/vehicles/chery-q.png",
  "Li L6 Max": "/vehicles/li-l6.jpg",
  "Li L9 Ultra": "/vehicles/li-l9.jpg",
};

const liAutoSharedOverrides = {
  "Specification Sheet": {
    "Google Drive Link": "https://drive.google.com/file/d/1CbjGYskRGagcWJd3D4tWCyN3aOAFIQkl/view",
    "File Format": "PDF",
    Language: "EN",
    Visibility: "Public",
    "Last Updated": "2026-11-24",
    Description: "One-page 24/25 Li L6 Max & Li L9 Ultra localized spec sheet (EN).",
    Status: "Ready",
  },
  Flyers: {
    "Google Drive Link": "https://drive.google.com/file/d/19LoBOwnjzdtEENggBQZKVrwMlFArq8cs/view",
    "File Format": "PDF",
    Language: "EN",
    Visibility: "Public",
    "Last Updated": "2026-11-25",
    Description: "VIP Preview Invitation (A5 EN).",
    Status: "Ready",
  },
  "Official Photos": {
    "Google Drive Link": "https://drive.google.com/drive/folders/1-M0zK99rLJiFj2_q1bzOCQWc88UyqUuz?usp=drive_link",
    "File Format": "Folder",
    Language: "EN",
    Visibility: "Public",
    "Last Updated": "2026-11-25",
    Description: "4K localized Lagos & Abuja visual gallery.",
    Status: "Ready",
  },
  "Official Videos": {
    "Google Drive Link": "https://drive.google.com/drive/folders/1s6YpqKmMdLf8Ae5zNlPjveTkktjCtWKD?usp=drive_link",
    "File Format": "Folder",
    Language: "EN",
    Visibility: "Public",
    "Last Updated": "2026-11-25",
    Description: "30s commercial & vertical launch videos.",
    Status: "Ready",
  },
  "Social Media Videos": {
    "Google Drive Link": "https://drive.google.com/drive/folders/1s6YpqKmMdLf8Ae5zNlPjveTkktjCtWKD?usp=drive_link",
    "File Format": "Folder",
    Language: "EN",
    Visibility: "Public",
    "Last Updated": "2026-11-25",
    Description: "Vertical launch videos and social reels.",
    Status: "Ready",
  },
  "Training Materials": {
    "Google Drive Link": "https://drive.google.com/file/d/1U1oZiFnbTCLNMoj1iptlrO76TQY6XUcQ/view",
    "File Format": "PDF",
    Language: "EN",
    Visibility: "Dealer",
    "Last Updated": "2026-11-24",
    Description: "Showroom Reception & Sales Scripts (Dealer).",
    Status: "Ready",
  },
};

const vehicleMaterialOverrides = {
  "Chery Q": {
    "Official Photos": {
      "Google Drive Link": "https://drive.google.com/drive/folders/1Wm4vF7U3f9FoJLOB1jah5DGYLzxuyOVH?usp=drive_link",
      "Last Updated": "2026-07",
      Status: "Ready",
    },
    "Training Materials": {
      "Google Drive Link": "https://drive.google.com/drive/folders/1ROuI8rxoGevDhQta0teNaTS8ns5laU85?usp=drive_link",
      "Last Updated": "2026-07",
      Status: "Ready",
    },
  },
  "Tiggo 7": {
    "Specification Sheet": {
      "Google Drive Link": "https://docs.google.com/spreadsheets/d/1PD_xcotWZxGjdhBc9j7J6xnPB5_uWR7R/preview",
      "File Format": "Sheet (Read-Only)",
      Language: "EN",
      "Last Updated": "2026-11-23",
      Description: "Official Tiggo 7 (T1E 24FL, 1.5T + 6DCT) read-only specification sheet.",
      Status: "Ready",
    },
  },
  "Tiggo V": {
    "Specification Sheet": {
      "Google Drive Link": "https://docs.google.com/spreadsheets/d/1vm8Pd1-LXMUOdBcEsxoOyGAa3d2cVbwL/preview",
      "CN Google Drive Link": "https://docs.google.com/spreadsheets/d/1A5-CssjiALU5HYCWhd_ZWlqysPZl_TVk/preview",
      "File Format": "Sheet (Read-Only)",
      Language: "EN / CN",
      Visibility: "Public",
      "Last Updated": "2026-11-09",
      Description: "Official Tiggo V (Luxury Trim, 7-Seat, 1.6 TGDI + 7DCT) read-only specification sheet (EN & CN/EN).",
      "Description CN": "Tiggo V（Luxury 7座版，1.6 TGDI + 7DCT）官方只读配置表（英文版 / 中英双语版）。",
      Status: "Ready",
    },
    Brochures: {
      "Google Drive Link": "https://drive.google.com/file/d/1WfCnwXqWKZGnvJpEDBbza0n-JpRi8o9e/view?usp=drive_link",
      "CN Google Drive Link": "https://drive.google.com/file/d/1UUo8UeQRf9ElhIo4EZbmsyihgXSjwcca/view?usp=drive_link",
      "File Format": "PDF",
      Language: "EN / CN",
      Visibility: "Dealer",
      Policy: "internal",
      "Last Updated": "2026-12-01",
      Title: "Tiggo V Product Overview Deck (2.0 Draft)",
      "Title CN": "Tiggo V 产品介绍手册（2.0 预览版）",
      Description: "Expandable Family SUV product overview deck (v2.0 draft, EN & CN PDF). For internal/dealer reference; confirm final version before external sharing.",
      "Description CN": "Tiggo V 家庭可拓展 SUV 产品介绍（2.0 预览版，英文/中文 PDF），供内部及经销商参考，对外转发前请确认最终版。",
      Status: "Ready",
    },
    "Official Photos": {
      "Google Drive Link": "https://drive.google.com/drive/folders/1H6qf_-4fpcbhV90bN3lQnaDwRLlzrS03?usp=drive_link",
      "File Format": "Folder",
      Language: "EN",
      Visibility: "Public",
      "Last Updated": "2026-11-04",
      Description: "Official Tiggo V studio exterior/interior photos, KV posters, seat layout views, and gallery.",
      "Description CN": "Tiggo V 官方棚拍外观/内饰图、KV 海报、座椅状态图及美图素材库。",
      Status: "Ready",
    },
    "Training Materials": {
      "Google Drive Link": "https://drive.google.com/file/d/1mpcL7sPAs1LDiZxUU3TfQ3E-VPIdxg5v/view?usp=drive_link",
      "File Format": "PPTX",
      Language: "EN",
      Visibility: "Dealer",
      "Last Updated": "2026-11-04",
      Description: "Official Tiggo V English product training presentation (PPTX) for internal sales and dealer teams.",
      "Description CN": "Tiggo V 官方英文产品培训课件（PPTX），供内部销售及经销商团队学习。",
      Status: "Ready",
    },
  },
  "Tiggo 9 2WD": {
    "Specification Sheet": {
      "Google Drive Link": "https://drive.google.com/drive/folders/1ZnPuOvzazPDTABAfjhuVOPSTMRyDFBbA?usp=drive_link",
      "Last Updated": "2026-11-20",
      Status: "Ready",
    },
    Brochures: {
      "Google Drive Link": "https://drive.google.com/drive/folders/1ZnPuOvzazPDTABAfjhuVOPSTMRyDFBbA?usp=drive_link",
      "Last Updated": "2026-11-20",
      Status: "Ready",
    },
    "Official Photos": {
      "Google Drive Link": "https://drive.google.com/drive/folders/1ZnPuOvzazPDTABAfjhuVOPSTMRyDFBbA?usp=drive_link",
      "Last Updated": "2026-11-20",
      Status: "Ready",
    },
  },
  "Li L6 Max": liAutoSharedOverrides,
  "Li L9 Ultra": liAutoSharedOverrides,
};

function buildDefaultMaterialRow(vehicle, type) {
  const override = vehicleMaterialOverrides[vehicle]?.[type];
  const hasPartialOverrides = Boolean(vehicleMaterialOverrides[vehicle]);
  const defaultLink = hasPartialOverrides ? "Coming Soon" : vehicleLinks[vehicle];
  const link = override?.["Google Drive Link"] ?? defaultLink;
  const status = override?.Status ?? (link && link !== "Coming Soon" ? "Ready" : "Coming Soon");

  return {
    Brand: inferBrand(vehicle),
    Visibility: override?.Visibility ?? "Public",
    Vehicle: vehicle,
    "Vehicle Image": vehicleImages[vehicle] ?? "",
    "Last Updated": override?.["Last Updated"] ?? (status === "Ready" ? "2026-05" : ""),
    "Material Type": type,
    Title: override?.Title ?? `${vehicle} ${type}`,
    ...(override?.["Title CN"] ? { "Title CN": override["Title CN"] } : {}),
    Description: override?.Description ?? descriptionFor(type, vehicle),
    ...(override?.["Description CN"] ? { "Description CN": override["Description CN"] } : {}),
    "Google Drive Link": link,
    ...(override?.["CN Google Drive Link"] ? { "CN Google Drive Link": override["CN Google Drive Link"] } : {}),
    ...(override?.Policy ? { Policy: override.Policy } : {}),
    "File Format": override?.["File Format"] ?? "Folder",
    Language: override?.Language ?? "EN",
    Audience: "All",
    "Usage Note": "",
    Status: status,
  };
}

export const seedVehicleMaterials = vehicleOrder.flatMap(vehicle =>
  materialTypeOrder.map(type => buildDefaultMaterialRow(vehicle, type))
);

export const seedGeneralMaterials = generalOrder.map(category => ({
  Category: category,
  Title: category,
  Description: `${category} folder for marketing support.`,
  "Google Drive Link": "Coming Soon",
  "File Format": "Folder",
  Language: "EN",
  Audience: "All",
  "Usage Note": "",
  Status: "Coming Soon",
  "Last Updated": ""
}));
