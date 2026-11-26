import { NextResponse } from "next/server.js";
import { cookies } from "next/headers.js";
import {
  getGeneralMaterials,
  getVehicleMaterials,
  redactInternalMaterials,
  slugify,
} from "../../../lib/data.js";
import { isInternalUnlocked } from "../../../lib/internalAuth.js";
import { redactLiAutoCatalog } from "../../../lib/liAutoData.js";

export const dynamic = "force-dynamic";

const SITE_PAGES = [
  { href: "/", titleEn: "Home", titleCn: "首页", keywords: "home overview dashboard 首页 三大品牌" },
  { href: "/carloha", titleEn: "Carloha Hub — Brand & General Assets", titleCn: "卡洛哈专区 — 品牌与通用资料", keywords: "carloha brand logo showroom events holiday pr general 卡洛哈 品牌 展厅" },
  { href: "/chery", titleEn: "Chery Hub — Tiggo & Vehicle Lineup", titleCn: "奇瑞专区 — 全系车型资料", keywords: "chery icaur tiggo himla arrizo vehicle 奇瑞 车型" },
  { href: "/liauto", titleEn: "Li Auto Nigeria Flagship Hub", titleCn: "理想汽车尼日利亚旗舰专区", keywords: "li auto l6 l9 erev 理想汽车 旗舰" },
  { href: "/saved", titleEn: "Recent & Saved Assets", titleCn: "最近与收藏", keywords: "saved favorites recent 收藏 最近 转发" },
  { href: "/vehicles", titleEn: "All Vehicle Materials", titleCn: "全部车型资料", keywords: "vehicles chery icaur li auto 全部车型" },
  { href: "/general", titleEn: "General Materials", titleCn: "通用资料", keywords: "general brand assets logo showroom events 通用" },
  { href: "/chinese-dealer-brochure", titleEn: "Dealer Brochure Studio", titleCn: "经销商宣传单工坊", keywords: "brochure studio poster vip invitation pdf png 宣传单 邀请函" },
  { href: "/chinese-dealer-brochure?template=liAutoBrochure&model=liL6Max", titleEn: "Li Auto Flagship Sheet Generator", titleCn: "理想旗舰报价单生成器", keywords: "li auto flagship sheet l6 l9 理想报价单" },
  { href: "/chinese-dealer-brochure?template=vipInvitation", titleEn: "VIP Preview Invitation Generator (A5)", titleCn: "VIP 私享品鉴邀请函生成器 (A5)", keywords: "vip invitation ikoyi ibb golf 邀请函" },
  { href: "/updates", titleEn: "Latest Updates", titleCn: "最新更新", keywords: "updates recent 最新更新" },
  { href: "/request", titleEn: "Q&A / Request Support", titleCn: "问题与需求", keywords: "request broken link support 问题 需求" },
  { href: "/guidelines", titleEn: "Usage Guidelines & Brand Guardrails", titleCn: "使用规范与品牌红线", keywords: "guidelines guardrails vi compliance 规范 红线" },
];

export async function GET() {
  const cookieStore = await cookies();
  const unlocked = await isInternalUnlocked(cookieStore);
  const [rawVehicles, general] = await Promise.all([
    getVehicleMaterials(),
    getGeneralMaterials(),
  ]);

  const vehicles = redactInternalMaterials(rawVehicles, unlocked).map(item => ({
    brand: item.Brand,
    vehicle: item.Vehicle,
    slug: slugify(item.Vehicle),
    materialType: item["Material Type"],
    title: item.Title || `${item.Vehicle} ${item["Material Type"]}`,
    description: item.Description || "",
    status: item.Status,
    visibility: item.Visibility,
    url: item["Google Drive Link"] || "",
    locked: Boolean(item.locked),
    lastUpdated: item["Last Updated"] || "",
  }));

  const liAuto = redactLiAutoCatalog(unlocked);

  return NextResponse.json({
    unlocked,
    vehicles,
    general,
    liAuto,
    pages: SITE_PAGES,
  });
}
