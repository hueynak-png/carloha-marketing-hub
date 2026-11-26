export const BRAND_ORDER = ["Chery", "iCAUR", "Li Auto"];

export const BRAND_META = {
  Chery: {
    id: "Chery",
    label: { EN: "Chery", CN: "奇瑞 Chery" },
    accent: "#E8531E",
    badgeBg: "#FFF4EF",
    badgeText: "#C94112",
    badgeBorder: "#F6C8B6",
  },
  iCAUR: {
    id: "iCAUR",
    label: { EN: "iCAUR", CN: "iCAUR" },
    accent: "#1e293b",
    badgeBg: "#f1f5f9",
    badgeText: "#0f172a",
    badgeBorder: "#cbd5e1",
  },
  "Li Auto": {
    id: "Li Auto",
    label: { EN: "Li Auto", CN: "理想汽车 Li Auto" },
    accent: "#002D28",
    borderAccent: "#CEA472",
    badgeBg: "#002D28",
    badgeText: "#FFFFFF",
    badgeBorder: "#CEA472",
  },
};

export function inferBrand(vehicle = "", explicitBrand = "") {
  const normalizedExplicit = String(explicitBrand || "").trim().toLowerCase();
  if (normalizedExplicit === "chery") return "Chery";
  if (normalizedExplicit === "icaur") return "iCAUR";
  if (normalizedExplicit === "li auto" || normalizedExplicit === "liauto" || normalizedExplicit === "理想" || normalizedExplicit === "理想汽车") {
    return "Li Auto";
  }

  const normalizedVehicle = String(vehicle || "").trim();
  if (/^li\s*l[69]|li\s*auto|理想/i.test(normalizedVehicle)) {
    return "Li Auto";
  }
  if (/icaur/i.test(normalizedVehicle)) {
    return "iCAUR";
  }
  return "Chery";
}

export function normalizeVisibility(value = "") {
  const normalized = String(value || "").trim().toLowerCase();
  if (["internal", "internal only", "confidential", "内部", "仅内部"].includes(normalized)) {
    return "Internal";
  }
  if (["dealer", "partner", "agency", "经销商", "代理商"].includes(normalized)) {
    return "Dealer";
  }
  return "Public";
}
