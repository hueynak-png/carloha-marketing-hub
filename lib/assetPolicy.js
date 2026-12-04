import { translateValue } from "./translations.js";

export function classifyAssetPolicy({
  url = "",
  format = "",
  visibility = "",
  materialType = "",
  code = "",
} = {}) {
  const normalizedUrl = String(url || "").trim();
  const normalizedFormat = String(format || "").trim();
  const normalizedVisibility = String(visibility || "").trim().toLowerCase();
  const normalizedType = String(materialType || "").trim();
  const normalizedCode = String(code || "").trim();

  if (
    normalizedVisibility === "internal" ||
    ["04", "05"].includes(normalizedCode) ||
    /training|script|battlecard|sop/i.test(normalizedType)
  ) {
    return {
      policy: "internal",
      canShareWhatsapp: false,
      canCopyExternal: false,
      badge: { EN: "Internal Only", CN: "仅限内部" },
      primaryAction: { EN: "View Reference", CN: "查看原件" },
    };
  }

  if (
    normalizedFormat.toLowerCase() === "folder" ||
    normalizedUrl.includes("/drive/folders/")
  ) {
    return {
      policy: "folder",
      canShareWhatsapp: false,
      canCopyExternal: false,
      badge: {
        EN: "Drive Folder",
        CN: "文件夹",
      },
      primaryAction: { EN: "Open Folder", CN: "打开文件夹取文件" },
    };
  }

  return {
    policy: "customer_file",
    canShareWhatsapp: true,
    canCopyExternal: true,
    badge: { EN: "Customer File", CN: "可发客户" },
    primaryAction: { EN: "Send via WhatsApp", CN: "发给客户 (WhatsApp)" },
  };
}

export function buildWhatsappShareUrl(title = "", url = "") {
  const text = [String(title || "").trim(), String(url || "").trim()]
    .filter(Boolean)
    .join("\n");
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function collapseVehicleAssets(items = [], vehicleName = "") {
  const readyItems = (items || []).filter(item => {
    const link = String(item["Google Drive Link"] || "").trim();
    return item.Status === "Ready" && link && link !== "Coming Soon";
  });

  const groups = new Map();
  for (const item of readyItems) {
    const link = String(item["Google Drive Link"] || "").trim();
    if (!groups.has(link)) {
      groups.set(link, []);
    }
    groups.get(link).push(item);
  }

  const resolved = [];
  for (const [link, group] of groups.entries()) {
    if (group.length > 1) {
      const first = group[0];
      const includedTypes = group.map(g => g["Material Type"]).filter(Boolean);
      const isFolder = link.includes("/drive/folders/") || String(first["File Format"] || "").toLowerCase() === "folder";
      const hasInternal = group.some(g => g.Visibility === "Internal");
      const meta = classifyAssetPolicy({
        url: link,
        format: isFolder ? "Folder" : first["File Format"],
        visibility: hasInternal ? "Internal" : first.Visibility,
        materialType: isFolder ? "Marketing Pack" : first["Material Type"],
      });

      resolved.push({
        id: `${vehicleName || first.Vehicle}:pack:${resolved.length}`,
        vehicle: vehicleName || first.Vehicle,
        brand: first.Brand,
        title: {
          EN: `${vehicleName || first.Vehicle} Official Marketing Pack`,
          CN: `${vehicleName || first.Vehicle} 官方完整资料包`,
        },
        description: {
          EN: `Includes ${includedTypes.join(", ")}. Open the folder to pick individual files for customers.`,
          CN: `内含：${includedTypes.map(type => translateValue(type)).join("、")}。打开目录后选择单文件转发客户。`,
        },
        includedTypes,
        format: isFolder ? "Folder" : (first["File Format"] || "Folder"),
        visibility: hasInternal ? "Internal" : (first.Visibility || "Public"),
        lastUpdated: first["Last Updated"] || "",
        url: link,
        cnUrl: "",
        ...meta,
      });
    } else {
      const item = group[0];
      const meta =
        item.Policy === "internal"
          ? {
              policy: "internal",
              canShareWhatsapp: false,
              canCopyExternal: false,
              badge: { EN: "Internal Only", CN: "仅限内部" },
              primaryAction: { EN: "View Reference", CN: "查看原件" },
            }
          : classifyAssetPolicy({
              url: link,
              format: item["File Format"],
              visibility: item.Visibility,
              materialType: item["Material Type"],
            });
      const resolvedVehicle = vehicleName || item.Vehicle;
      const typeCn = translateValue(item["Material Type"]);
      const isTiggo7Spec =
        resolvedVehicle === "Tiggo 7" && item["Material Type"] === "Specification Sheet";

      resolved.push({
        id: `${resolvedVehicle}:${item["Material Type"]}`,
        vehicle: resolvedVehicle,
        brand: item.Brand,
        materialType: item["Material Type"],
        title: {
          EN: item.Title || `${resolvedVehicle} ${item["Material Type"]}`,
          CN: item["Title CN"] || `${resolvedVehicle} ${typeCn}`,
        },
        description: {
          EN: item.Description || "",
          CN:
            item["Description CN"] ||
            (isTiggo7Spec
              ? "Tiggo 7（T1E 24FL，1.5T + 6DCT）官方只读配置表。"
              : `${resolvedVehicle} 官方${typeCn}资料。`),
        },
        includedTypes: [item["Material Type"]].filter(Boolean),
        format: item["File Format"] || "PDF",
        visibility: item.Visibility || "Public",
        lastUpdated: item["Last Updated"] || "",
        url: link,
        cnUrl: item["CN Google Drive Link"] || "",
        ...meta,
      });
    }
  }

  return resolved;
}
