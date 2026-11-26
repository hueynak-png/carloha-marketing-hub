function driveFileUrl(id) {
  return `https://drive.google.com/file/d/${id}/view`;
}

function driveFolderUrl(id) {
  return `https://drive.google.com/drive/folders/${id}?usp=drive_link`;
}

export const LI_AUTO_MODELS = [
  {
    id: "liL6Max",
    name: "Li L6 Max",
    displayName: "Li L6",
    trimNote: { EN: "24/25 Launch Spec: Max (5-Seat)", CN: "24/25 首发规格：Max（五座）" },
    year: "2024 / 2025",
    image: "/vehicles/li-l6.jpg",
    seats: { EN: "5-Seat", CN: "五座" },
    positioning: {
      EN: "The Executive Sanctuary & First-Class Family Lounge",
      CN: "移动行政行宫 + 家庭头等舱",
    },
    batteryTank: "36.8 kWh LFP + 60L Tank",
    range: "CLTC 1,390 km · EV 212 km (WLTC 182 km)",
    powertrain: "300 kW / 529 N·m · 0–100 km/h in 5.4s",
    suspension: {
      EN: "CDC Variable Damping (No Air Suspension)",
      CN: "CDC 可变阻尼减振（明确告知无空气悬架）",
    },
    highlights: {
      EN: "Compressor Fridge · 19-Speaker 1920W Dolby Audio · 9 Airbags · 360° Transparent Chassis",
      CN: "压缩机冷暖冰箱 · 19 扬 1920W 铂金杜比音响 · 全车 9 气囊 · 360° 透明底盘",
    },
    benchmarks: "Mercedes-Benz GLE (350/450) · Lexus RX (350/350h) · BMW X5 (xDrive40i)",
    studioHref: "/chinese-dealer-brochure?template=liAutoBrochure&model=liL6Max",
  },
  {
    id: "liL9Ultra",
    name: "Li L9 Ultra",
    displayName: "Li L9",
    trimNote: { EN: "24/25 Launch Spec: Ultra (6-Seat)", CN: "24/25 首发规格：Ultra（六座）" },
    year: "2024 / 2025",
    image: "/vehicles/li-l9.jpg",
    seats: { EN: "6-Seat", CN: "六座" },
    positioning: {
      EN: "The Executive Sanctuary & First-Class Family Lounge",
      CN: "移动行政行宫 + 家庭头等舱",
    },
    batteryTank: "52.3 kWh NMC + 65L Tank",
    range: "CLTC 1,412 km · EV 280 km (WLTC 235 km)",
    powertrain: "330 kW / 620 N·m · 0–100 km/h in 5.18s",
    suspension: {
      EN: "Dual-Chamber Dual-Valve Air Suspension (+40mm wading / -40mm welcome / -50mm cargo)",
      CN: "魔毯双腔双阀空气悬架（+40mm 涉水抬升 / -40mm 迎宾 / -50mm 装物）",
    },
    highlights: {
      EN: "21.4\" 3K Rear Screen · 21-Speaker 2160W Dolby · 18-Point Hot Stone Massage · Queen Seat · 2.2kW 220V · Soft-Close Doors",
      CN: "21.4 寸 3K 后排巨幕 · 21 扬 2160W 杜比 · 一二排 18 点热石按摩 · 皇后座 · 2.2kW 外放电 · 四门电吸",
    },
    benchmarks: "Toyota LC300 (3.5T) · Lexus LX 600 · Range Rover (P400/P530) · Mercedes-Benz GLS (450/580)",
    studioHref: "/chinese-dealer-brochure?template=liAutoBrochure&model=liL9Ultra",
  },
];

export const LI_AUTO_DOCUMENTS = [
  {
    code: "06",
    category: "spec",
    policy: "customer_file",
    visibility: "Public",
    format: "PDF",
    assumptionFlag: false,
    title: { EN: "One-Page Localized Spec Sheet (L6 Max & L9 Ultra)", CN: "L6 Max & L9 Ultra 一页纸配置表" },
    description: {
      EN: "Customer-ready 24/25 Li L6 Max & Li L9 Ultra one-page specification sheet.",
      CN: "面向客户与展厅的 24/25 款 Li L6 Max 与 Li L9 Ultra 一页纸本土化配置表。",
    },
    enUrl: driveFileUrl("1CbjGYskRGagcWJd3D4tWCyN3aOAFIQkl"),
    cnUrl: driveFileUrl("19ald2glaM50pHg7HkIhlByp2JoiwnBit"),
  },
  {
    code: "MEDIA-IMG",
    category: "media",
    policy: "folder",
    visibility: "Public",
    format: "Folder",
    assumptionFlag: false,
    title: { EN: "Official High-Res Photo Library", CN: "官方高清外观与座舱图库" },
    description: {
      EN: "Zero-crop 24/25 exterior & VIP cabin photography folder for dealer selection.",
      CN: "24/25 款无裁剪官方高清外观与座舱实拍图片目录，建议选单图下载后发客户。",
    },
    enUrl: driveFolderUrl("1-M0zK99rLJiFj2_q1bzOCQWc88UyqUuz"),
    cnUrl: "",
  },
  {
    code: "MEDIA-VID",
    category: "media",
    policy: "folder",
    visibility: "Public",
    format: "Folder",
    assumptionFlag: false,
    title: { EN: "30s Commercials & Vertical Launch Videos", CN: "30 秒商业大片与竖屏宣发视频" },
    description: {
      EN: "30s commercial cuts, voiceover masters, and vertical social reels.",
      CN: "30s 横版商业片、配音母版与社媒竖屏短视频目录。",
    },
    enUrl: driveFolderUrl("1s6YpqKmMdLf8Ae5zNlPjveTkktjCtWKD"),
    cnUrl: "",
  },
  {
    code: "MEDIA-LOGO",
    category: "media",
    policy: "folder",
    visibility: "Dealer",
    format: "Folder",
    assumptionFlag: false,
    title: { EN: "Official Vector & Transparent Logos", CN: "官方矢量与透明底 Logo 源文件" },
    description: {
      EN: "Verified vector .ai and transparent PNG logos for Li Auto & Carloha co-branding.",
      CN: "经过验真的理想汽车与卡洛哈矢量 .ai 及透明底 PNG 官方 Logo。",
    },
    enUrl: driveFolderUrl("1uEWUHf_XrK8dsBx0L9ZhjjRYET_wQ8x_"),
    cnUrl: "",
  },
  {
    code: "04",
    category: "scripts",
    policy: "internal",
    visibility: "Dealer",
    format: "PDF",
    assumptionFlag: false,
    title: { EN: "Showroom Reception & Sales Scripts", CN: "展厅接待与销售话术" },
    description: {
      EN: "Internal showroom consultation flow, trim honesty checklist, and executive buyer talking points.",
      CN: "仅限展厅内部使用的接待流程、配置诚实边界与高净值客户成交话术。",
    },
    enUrl: driveFileUrl("1U1oZiFnbTCLNMoj1iptlrO76TQY6XUcQ"),
    cnUrl: driveFileUrl("1WnSiujQO7rjZZ4Hloyj8peVfLDGF_jd9"),
  },
  {
    code: "05",
    category: "scripts",
    policy: "internal",
    visibility: "Dealer",
    format: "PDF",
    assumptionFlag: false,
    title: { EN: "Anti-Tokunbo Objection Battlecards", CN: "反 Tokunbo 竞品攻防话术卡" },
    description: {
      EN: "Internal showroom objection handling vs 22–24 imported used Tokunbo GLE/RX/X5/LX/GLS.",
      CN: "仅限内部销售参考的二手 Tokunbo 豪车攻防对比话术卡。",
    },
    enUrl: driveFileUrl("1tmmum__s0mRDclzOnrYW5tX3xlVUEVEl"),
    cnUrl: driveFileUrl("18XEH3TrT9ifJcFGlvvd1v8n21SVdRqnu"),
  },
  {
    code: "11A",
    category: "spec",
    policy: "customer_file",
    visibility: "Public",
    format: "PDF",
    assumptionFlag: false,
    title: { EN: "VIP Preview Invitation (A5)", CN: "VIP 私享品鉴邀请函 (A5)" },
    description: {
      EN: "Ready-to-send A5 invitation PDF for private VIP previews in Lagos and Abuja.",
      CN: "拉各斯与阿布贾私享品鉴会 A5 正式英文邀请函。",
    },
    enUrl: driveFileUrl("19LoBOwnjzdtEENggBQZKVrwMlFArq8cs"),
    cnUrl: "",
  },
];

export const LI_AUTO_GUARDRAILS = [
  {
    label: { EN: "Model & Trim Isolation", CN: "车型与配置隔离" },
    title: {
      EN: "2024/2025 Li L6 Max & Li L9 Ultra only — never mix Pro or 2026+ assets",
      CN: "仅限 24/25 款 Li L6 Max 与 Li L9 Ultra，严禁混用 Pro 或换代素材",
    },
    detail: {
      EN: "Always state clearly that Li L6 Max uses CDC variable damping without air suspension, while Li L9 Ultra features dual-chamber dual-valve air suspension (+40mm wading lift).",
      CN: "必须如实告知：L6 Max 为 CDC 可变阻尼减振（无空气悬架），L9 Ultra 标配魔毯双腔双阀空悬（+40mm 涉水抬升）。",
    },
  },
  {
    label: { EN: "Positioning & ADAS", CN: "定位与智驾边界" },
    title: {
      EN: "Use 'Executive Sanctuary & First-Class Family Lounge' — no China NOA claims",
      CN: "统一使用“移动行政行宫 + 家庭头等舱”，严禁奶爸车或夸大 NOA",
    },
    detail: {
      EN: "Frame EREV as 'Electric Luxury, Zero Grid Anxiety'. Never use 'dad car' framing or promise China-domestic urban/highway NOA on unmarked Nigerian roads.",
      CN: "EREV 统一类比“屋顶光伏 + 静音备电”；严禁使用“奶爸车”人设，严禁在无标线路段承诺中国本土城市/高速 NOA。",
    },
  },
  {
    label: { EN: "Benchmark Discipline", CN: "竞品对标口径" },
    title: {
      EN: "Benchmark L6 Max vs GLE/RX/X5 and L9 Ultra vs LC300/LX600/Range Rover/GLS",
      CN: "严格锁定 L6 Max 对标 GLE/RX/X5，L9 Ultra 对标 LC300/LX600/揽胜/GLS",
    },
    detail: {
      EN: "Never compare Li L6 Max to GLC or X3. Do not publish unauthorized third-party competitor photos—use tables and bar charts only.",
      CN: "全库严禁使用 GLC 或 X3 对标；竞品对比仅使用参数表与条形图，严禁使用无授权第三方竞品实拍图。",
    },
  },
  {
    label: { EN: "HQ-VI P62", CN: "总部 VI P62 红线" },
    title: {
      EN: "Solid #002D28 green + #FFFFFF text; warm sand #CEA472 for thin lines only",
      CN: "纯色深绿 #002D28 + 纯白 #FFFFFF 文字，暖沙金 #CEA472 仅用于细线边框",
    },
    detail: {
      EN: "Do not place #CEA472 text on #002D28 backgrounds, avoid linear gradients and sand-gold logos, and keep all vehicle imagery zero-crop (object-fit: contain).",
      CN: "严禁在深绿背景上使用暖沙金文字，严禁使用线性渐变或沙金色 Logo，所有车辆官图必须保持原始比例零裁剪。",
    },
  },
];

export function redactLiAutoCatalog(unlocked = false, catalog = LI_AUTO_DOCUMENTS) {
  return catalog.map(doc => {
    if (doc.visibility !== "Internal" || unlocked) {
      return { ...doc, locked: false };
    }
    return {
      ...doc,
      enUrl: "",
      cnUrl: "",
      locked: true,
    };
  });
}
