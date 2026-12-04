export function computeSafeExportScale({
  width,
  height,
  preferredScale = 3,
  isIOS = false,
} = {}) {
  const w = Math.max(1, Number(width) || 794);
  const h = Math.max(1, Number(height) || 1123);
  const targetScale = Math.max(1, Number(preferredScale) || 3);

  const limits = isIOS
    ? { maxPixels: 14_000_000, maxEdge: 4096 }
    : { maxPixels: 20_000_000, maxEdge: 8192 };

  const scaleByArea = Math.sqrt(limits.maxPixels / (w * h));
  const scaleByEdge = limits.maxEdge / Math.max(w, h);
  const raw = Math.min(targetScale, scaleByArea, scaleByEdge);
  const floored = Math.floor(raw * 100) / 100;

  if (raw < 1.5) {
    return Math.max(1, floored);
  }
  return Math.max(1.5, floored);
}

function getText(value, language) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return String(value[language] ?? value.EN ?? value.CN ?? "").trim();
  }
  return String(value ?? "").trim();
}

export function isPromoPricePlaceholder(value) {
  const text = String(value ?? "").trim();
  return text === "编辑原价" || text.toLowerCase() === "edit price";
}

export function isPromoPromoPricePlaceholder(value) {
  const text = String(value ?? "").trim();
  return text === "编辑促销价" || text.toLowerCase() === "edit promo price";
}

export function detectUnfilledPlaceholders({
  templateId,
  language = "CN",
  currentVehicle,
  currentLiAutoVehicle,
  vipInvitation,
  singleVehicleContact,
  visiblePromoVehicles = [],
  promotionBrochure,
} = {}) {
  const warnings = [];
  const isCN = language === "CN";

  if (templateId === "promotionList") {
    const contactVal = getText(promotionBrochure?.contactValue, language);
    if (
      contactVal === "编辑联系方式" ||
      contactVal.toLowerCase() === "edit contact details" ||
      !contactVal
    ) {
      warnings.push(
        isCN
          ? "底部“联系方式”仍为默认占位文本。"
          : "Footer contact details still use the default placeholder."
      );
    }

    const showOriginalPrice = promotionBrochure?.showOriginalPrice !== false;
    let uneditedPriceCount = 0;
    for (const vehicle of visiblePromoVehicles) {
      const price = getText(vehicle?.price, language);
      const promoPrice = getText(vehicle?.promoPrice, language);
      const hasDefaultPrice = showOriginalPrice && isPromoPricePlaceholder(price);
      const hasDefaultPromo = isPromoPromoPricePlaceholder(promoPrice);
      if (hasDefaultPrice || hasDefaultPromo) {
        uneditedPriceCount += 1;
      }
    }

    if (uneditedPriceCount > 0) {
      warnings.push(
        showOriginalPrice
          ? isCN
            ? `有 ${uneditedPriceCount} 款展示车型仍保留“编辑原价 / 编辑促销价”占位文字。`
            : `${uneditedPriceCount} visible vehicle(s) still show "Edit price / Edit promo price" placeholder text.`
          : isCN
            ? `有 ${uneditedPriceCount} 款展示车型仍保留“编辑促销价”占位文字。`
            : `${uneditedPriceCount} visible vehicle(s) still show "Edit promo price" placeholder text.`
      );
    }
    return warnings;
  }

  if (templateId === "liAutoBrochure") {
    const specs = currentLiAutoVehicle?.copy?.[language]?.specs || {};
    const price = String(specs.price || "").trim();
    const advisor = String(specs.advisor || "").trim();

    if (
      !price ||
      price.includes("待公布") ||
      price.toLowerCase().includes("pending official msrp")
    ) {
      warnings.push(
        isCN
          ? "官方指导价仍为待公布占位内容。"
          : "Official MSRP still shows the pending placeholder."
      );
    }

    if (
      !advisor ||
      advisor.includes("点击编辑") ||
      advisor.toLowerCase().includes("edit advisor")
    ) {
      warnings.push(
        isCN
          ? "专属顾问姓名 / WhatsApp 仍为默认提示文本。"
          : "Advisor name / WhatsApp still shows the default edit prompt."
      );
    }

    const images = Array.isArray(currentLiAutoVehicle?.images)
      ? currentLiAutoVehicle.images
      : [];
    if (!images[0]?.src) {
      warnings.push(
        isCN
          ? "主图槽位尚未上传车辆图片。"
          : "Primary vehicle image slot has no image yet."
      );
    }
    return warnings;
  }

  if (templateId === "vipInvitation") {
    const rsvpAdvisor = getText(vipInvitation?.rsvpAdvisor, language);
    const rsvpContact = getText(vipInvitation?.rsvpContact, language);

    if (
      !rsvpAdvisor ||
      rsvpAdvisor.includes("点击编辑") ||
      rsvpAdvisor.toLowerCase().includes("edit name")
    ) {
      warnings.push(
        isCN
          ? "VIP 专属顾问姓名仍为默认占位文本。"
          : "RSVP advisor name still uses the default placeholder."
      );
    }

    if (!rsvpContact || rsvpContact.includes("+234 800 000 0000")) {
      warnings.push(
        isCN
          ? "RSVP 联系方式仍包含默认示例号码 (+234 800 000 0000)。"
          : "RSVP contact still contains the sample phone number (+234 800 000 0000)."
      );
    }
    return warnings;
  }

  if (templateId === "singleVehicle") {
    const specs = currentVehicle?.copy?.[language]?.specs || {};
    const pendingSpecFound = Object.values(specs).some(val => {
      const text = String(val ?? "").trim();
      return text === "待确认" || text.toUpperCase() === "TBD";
    });
    if (pendingSpecFound) {
      warnings.push(
        isCN
          ? "部分车辆参数仍显示“待确认”。"
          : "Some vehicle specification fields still show TBD."
      );
    }

    const visibleImages = Array.isArray(currentVehicle?.images)
      ? currentVehicle.images.slice(0, 7)
      : [];
    const emptyImageCount = visibleImages.filter(img => !img?.src).length;
    if (emptyImageCount > 0) {
      warnings.push(
        isCN
          ? `仍有 ${emptyImageCount} 个图片槽位为空。`
          : `${emptyImageCount} image slot(s) are empty.`
      );
    }

    if (singleVehicleContact?.enabled) {
      const advisorName = getText(singleVehicleContact.advisorName, language);
      const advisorContact = getText(singleVehicleContact.advisorContact, language);
      if (
        !advisorName ||
        advisorName.includes("点击编辑") ||
        advisorName.toLowerCase().includes("edit name")
      ) {
        warnings.push(
          isCN
            ? "底部顾问姓名仍为默认占位文本。"
            : "Bottom advisor name still uses the default placeholder."
        );
      }
      if (!advisorContact || advisorContact.includes("+234 800 000 0000")) {
        warnings.push(
          isCN
            ? "底部顾问联系方式仍包含示例号码 (+234 800 000 0000)。"
            : "Bottom advisor contact still contains the sample phone number (+234 800 000 0000)."
        );
      }
    }
    return warnings;
  }

  return warnings;
}
