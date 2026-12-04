const EN_MONTHS = [
  "JANUARY",
  "FEBRUARY",
  "MARCH",
  "APRIL",
  "MAY",
  "JUNE",
  "JULY",
  "AUGUST",
  "SEPTEMBER",
  "OCTOBER",
  "NOVEMBER",
  "DECEMBER",
];

export function getDefaultPromotionHeading(date = new Date()) {
  const year = date.getFullYear();
  const monthIndex = date.getMonth();
  const cnMonth = monthIndex + 1;
  const enMonth = EN_MONTHS[monthIndex] || "MONTHLY";
  return {
    CN: `${year}年${cnMonth}月促销`,
    EN: `${year} ${enMonth} PROMOTION`,
  };
}

export const brochureVehicles = {
  tiggo9: {
    label: "Tiggo9",
    showWarrantyTagline: true,
    copy: {
      CN: {
        title: "奇瑞Tiggo9 2026款（2.0T 四驱） / Tiggo9 PHEV（1.5T，3电机，四驱）",
        specs: {
          dimensions: "4810×1925×1741",
          tireSize: "235/55 R20",
          price: "50,000美金（2026款）\n58,000美金（PHEV）",
          warranty: "6年20万公里（先到为准）",
          maintenance: "6年或24次（先到为准）",
        },
      },
      EN: {
        title: "Chery Tiggo9 2026 (2.0T AWD) / Tiggo9 PHEV (1.5T, 3-Motor AWD)",
        specs: {
          dimensions: "4810×1925×1741",
          tireSize: "235/55 R20",
          price: "USD 50,000 (2026 AWD)\nUSD 58,000 (PHEV)",
          warranty: "6 years / 200,000 km (whichever comes first)",
          maintenance: "6 years or 24 services (whichever comes first)",
        },
      },
    },
    logo: "/logo.png",
    images: [
      {
        id: "hero",
        label: "Main visual",
        src: "/brochure-assets/tiggo9-1.webp",
        scale: 1.3,
        shiftY: 0.11,
      },
      {
        id: "front",
        label: "Front",
        src: "/brochure-assets/tiggo9-2.webp",
        scale: 1.28,
        shiftX: -0.04,
        shiftY: 0.1,
      },
      {
        id: "sideProfile",
        label: "Side profile",
        src: "/brochure-assets/tiggo9-3.webp",
        scale: 1.08,
        shiftY: 0.035,
      },
      {
        id: "rear",
        label: "Rear",
        src: "/brochure-assets/tiggo9-4.webp",
        scale: 1.32,
        shiftY: 0.11,
      },
      {
        id: "interior1",
        label: "Interior",
        src: "/brochure-assets/tiggo9-5.jpg",
      },
      {
        id: "interior2",
        label: "Interior detail",
        src: "/brochure-assets/tiggo9-6.webp",
      },
      {
        id: "cargo",
        label: "Cargo",
        src: "/brochure-assets/tiggo9-7.png",
      },
    ],
  },
  tiggo9_2wd: {
    label: "Tiggo 9 2WD",
    showWarrantyTagline: true,
    copy: {
      CN: {
        title: "奇瑞 Tiggo 9（2WD 两驱）",
        specs: {
          dimensions: "4817×1930×1741",
          wheelbase: "2770",
          price: "45000美金",
          warranty: "6年20万公里（先到为准）",
          maintenance: "6年或24次（先到为准）",
        },
      },
      EN: {
        title: "Chery Tiggo 9 (2WD)",
        specs: {
          dimensions: "4817×1930×1741",
          wheelbase: "2770",
          price: "USD 45,000",
          warranty: "6 years / 200,000 km (whichever comes first)",
          maintenance: "6 years or 24 services (whichever comes first)",
        },
      },
    },
    logo: "/logo.png",
    images: [
      { id: "hero", label: "Main visual", src: "/brochure-assets/tiggo9-2wd-1.png", fit: "contain", scale: 1.06 },
      { id: "sideProfile", label: "Side profile", src: "/brochure-assets/tiggo9-2wd-2.png", fit: "contain", scale: 1.02 },
      { id: "front", label: "Front", src: "/brochure-assets/tiggo9-2wd-3.png", fit: "contain", scale: 0.89 },
      { id: "rear", label: "Rear", src: "/brochure-assets/tiggo9-2wd-4.png", fit: "contain", scale: 0.9 },
      { id: "engine", label: "Engine bay", src: "/brochure-assets/tiggo9-2wd-5.jpg", fit: "cover" },
      { id: "interior", label: "Interior", src: "/brochure-assets/tiggo9-2wd-6.png", fit: "cover", shiftY: 0.04 },
      { id: "sunroof", label: "Panoramic sunroof", src: "/brochure-assets/tiggo9-2wd-7.png", fit: "cover" },
    ],
  },
  himla: {
    label: "Himla",
    showWarrantyTagline: false,
    copy: {
      CN: {
        title: "奇瑞Himla 皮卡（2.4L 四驱）",
        specs: {
          dimensions: "5330×1920×1865",
          tireSize: "245/70 R17",
          price: "27500美金",
          warranty: "6年20万公里（先到为准）",
          maintenance: "",
        },
      },
      EN: {
        title: "Chery Himla Pickup (2.4L 4WD)",
        specs: {
          dimensions: "5330×1920×1865",
          tireSize: "245/70 R17",
          price: "USD 27,500",
          warranty: "6 years / 200,000 km (whichever comes first)",
          maintenance: "",
        },
      },
    },
    logo: "/logo.png",
    images: [
      {
        id: "hero",
        label: "Main visual",
        src: "/brochure-assets/himla-exterior-1.png",
        scale: 1.14,
        shiftY: 0.03,
      },
      {
        id: "front",
        label: "Front",
        src: "/brochure-assets/himla-exterior-2.png",
        scale: 1.24,
        shiftX: -0.02,
        shiftY: 0.06,
      },
      {
        id: "sideProfile",
        label: "Side profile",
        src: "/brochure-assets/himla-exterior-3.png",
        scale: 0.94,
        shiftX: 0.03,
        shiftY: 0.05,
      },
      {
        id: "rear",
        label: "Rear",
        src: "/brochure-assets/himla-exterior-4.png",
        scale: 1.2,
        shiftY: 0.04,
      },
      {
        id: "interior1",
        label: "Interior",
        src: "/brochure-assets/himla-5.webp",
      },
      {
        id: "interior2",
        label: "Interior detail",
        src: "/brochure-assets/himla-6.webp",
      },
      {
        id: "cargo",
        label: "Cargo",
        src: "/brochure-assets/himla-7.png",
        scale: 0.9,
        shiftX: 0.03,
      },
    ],
  },
  tiggo8Pro: {
    label: "Tiggo8 Pro",
    showWarrantyTagline: true,
    copy: {
      CN: {
        title: "奇瑞Tiggo8 Pro（2.0T 2驱）",
        specs: {
          dimensions: "4722×1860×1705",
          tireSize: "235/55 R18",
          price: "33000美金",
          warranty: "6年20万公里（先到为准）",
          maintenance: "6年或24次（先到为准）",
        },
      },
      EN: {
        title: "Chery Tiggo8 Pro (2.0T 2WD)",
        specs: {
          dimensions: "4722×1860×1705",
          tireSize: "235/55 R18",
          price: "USD 33,000",
          warranty: "6 years / 200,000 km (whichever comes first)",
          maintenance: "6 years or 24 services (whichever comes first)",
        },
      },
    },
    logo: "/logo.png",
    images: [
      {
        id: "hero",
        label: "Main visual",
        src: "/brochure-assets/tiggo8pro-1.webp",
        scale: 1.38,
      },
      {
        id: "front",
        label: "Front",
        src: "/brochure-assets/tiggo8pro-2.webp",
        scale: 1.28,
      },
      {
        id: "sideProfile",
        label: "Side profile",
        src: "/brochure-assets/tiggo8pro-3.webp",
        scale: 1.03,
        shiftY: -0.01,
      },
      {
        id: "rear",
        label: "Rear",
        src: "/brochure-assets/tiggo8pro-4.webp",
        scale: 1.22,
        shiftY: -0.01,
      },
      {
        id: "interior1",
        label: "Interior",
        src: "/brochure-assets/tiggo8pro-5.webp",
      },
      {
        id: "interior2",
        label: "Interior detail",
        src: "/brochure-assets/tiggo8pro-6.webp",
      },
      {
        id: "cargo",
        label: "Cargo",
        src: "/brochure-assets/tiggo8pro-7.png",
        scale: 0.9,
        shiftX: 0.03,
        shiftY: 0.03,
      },
    ],
  },
  tiggo4: {
    label: "Tiggo4",
    showWarrantyTagline: true,
    copy: {
      CN: {
        title: "奇瑞Tiggo4（1.5T）",
        specs: {
          dimensions: "4320×1821×1652",
          tireSize: "215/55 R18",
          price: "27000美金",
          warranty: "6年20万公里（先到为准）",
          maintenance: "6年或24次（先到为准）",
        },
      },
      EN: {
        title: "Chery Tiggo4 (1.5T)",
        specs: {
          dimensions: "4320×1821×1652",
          tireSize: "215/55 R18",
          price: "USD 27,000",
          warranty: "6 years / 200,000 km (whichever comes first)",
          maintenance: "6 years or 24 services (whichever comes first)",
        },
      },
    },
    logo: "/logo.png",
    images: [
      {
        id: "hero",
        label: "Main visual",
        src: "/brochure-assets/tiggo4-1.png",
        scale: 1.48,
      },
      {
        id: "front",
        label: "Front",
        src: "/brochure-assets/tiggo4-2.png",
        scale: 1.48,
        shiftX: -0.03,
      },
      {
        id: "sideProfile",
        label: "Side profile",
        src: "/brochure-assets/tiggo4-3.png",
        scale: 1.18,
        shiftY: -0.01,
      },
      {
        id: "rear",
        label: "Rear",
        src: "/brochure-assets/tiggo4-4.png",
        scale: 1.3,
        shiftY: 0.03,
      },
      {
        id: "interior1",
        label: "Interior",
        src: "/brochure-assets/tiggo4-5.webp",
      },
      {
        id: "interior2",
        label: "Interior detail",
        src: "/brochure-assets/tiggo4-6.webp",
      },
      {
        id: "cargo",
        label: "Cargo",
        src: "/brochure-assets/tiggo4-7.webp",
      },
    ],
  },
  tiggo2Pro: {
    label: "Tiggo2 Pro",
    showWarrantyTagline: true,
    copy: {
      CN: {
        title: "奇瑞Tiggo2 Pro（1.5L）",
        specs: {
          dimensions: "4320×1760×1570",
          tireSize: "205/55 R16",
          price: "18700美金",
          warranty: "6年20万公里（先到为准）",
          maintenance: "6年或24次（先到为准）",
        },
      },
      EN: {
        title: "Chery Tiggo2 Pro (1.5L)",
        specs: {
          dimensions: "4320×1760×1570",
          tireSize: "205/55 R16",
          price: "USD 18,700",
          warranty: "6 years / 200,000 km (whichever comes first)",
          maintenance: "6 years or 24 services (whichever comes first)",
        },
      },
    },
    logo: "/logo.png",
    images: [
      {
        id: "hero",
        label: "Main visual",
        src: "/brochure-assets/tiggo2pro-1.jpg",
        scale: 1.38,
        shiftX: 0.02,
        shiftY: 0.02,
      },
      {
        id: "front",
        label: "Front",
        src: "/brochure-assets/tiggo2pro-2.jpg",
        scale: 1.44,
        shiftY: 0.02,
      },
      {
        id: "sideProfile",
        label: "Side profile",
        src: "/brochure-assets/tiggo2pro-3.jpg",
        scale: 1.16,
      },
      {
        id: "rear",
        label: "Rear",
        src: "/brochure-assets/tiggo2pro-4.jpg",
        scale: 1.16,
        shiftY: 0.03,
      },
      {
        id: "interior1",
        label: "Interior",
        src: "/brochure-assets/tiggo2pro-5.webp",
      },
      {
        id: "interior2",
        label: "Interior detail",
        src: "/brochure-assets/tiggo2pro-6.webp",
      },
      {
        id: "safety",
        label: "Safety",
        src: "/brochure-assets/tiggo2pro-7.webp",
      },
    ],
  },
  cheryQ: {
    label: "Chery Q",
    showWarrantyTagline: true,
    copy: {
      CN: {
        title: "奇瑞 Chery Q（纯电420KM版）",
        specs: {
          dimensions: "4195×1811×1573",
          tireSize: "16英寸钢轮毂",
          price: "25000美金",
          warranty: "6年20万公里（先到为准）",
          maintenance: "6年或24次（先到为准）",
        },
      },
      EN: {
        title: "Chery Q (Pure Electric 420KM Edition)",
        specs: {
          dimensions: "4195×1811×1573",
          tireSize: "16-inch steel wheels",
          price: "USD 25,000",
          warranty: "6 years / 200,000 km (whichever comes first)",
          maintenance: "6 years or 24 services (whichever comes first)",
        },
      },
    },
    logo: "/logo.png",
    images: [
      {
        id: "front",
        label: "Front view",
        src: "/brochure-assets/chery-q-1-front.jpg",
        scale: 1.24,
      },
      {
        id: "rear",
        label: "Rear view",
        src: "/brochure-assets/chery-q-2-rear.jpg",
        scale: 1.22,
      },
      {
        id: "sideProfile",
        label: "Side profile",
        src: "/brochure-assets/chery-q-3-side.jpg",
        scale: 1.16,
      },
      {
        id: "frontThreeQuarter",
        label: "Front three-quarter",
        src: "/brochure-assets/chery-q-4-front-three-quarter.jpg",
        scale: 1.26,
      },
      {
        id: "frontCabin",
        label: "Front cabin",
        src: "/brochure-assets/chery-q-5-front-cabin.jpeg",
      },
      {
        id: "rearSeats",
        label: "Rear seats",
        src: "/brochure-assets/chery-q-6-rear-seats.jpg",
      },
      {
        id: "platform",
        label: "Electric platform",
        src: "/brochure-assets/chery-q-7-platform.png",
      },
    ],
  },
};

export const defaultBrochureVehicleId = "tiggo9";

export const singleVehicleContactDefaults = {
  enabled: false,
  advisorName: { CN: "销售顾问：点击编辑姓名", EN: "Sales Advisor: Edit name" },
  advisorContact: { CN: "WhatsApp / 电话：+234 800 000 0000", EN: "WhatsApp / Tel: +234 800 000 0000" },
  showroomNote: { CN: "Carloha Nigeria 官方授权展厅 · 拉各斯 / 阿布贾", EN: "Carloha Nigeria Authorized Showroom · Lagos / Abuja" },
};

export const brochureImageCaptions = {
  "Main visual": { CN: "旗舰主视觉", EN: "Main visual" },
  Front: { CN: "前脸造型", EN: "Front" },
  "Front view": { CN: "正面造型", EN: "Front view" },
  "Side profile": { CN: "车身侧影", EN: "Side profile" },
  Rear: { CN: "车尾设计", EN: "Rear" },
  "Rear view": { CN: "车尾视角", EN: "Rear view" },
  "Front three-quarter": { CN: "前45度视角", EN: "Front 3/4" },
  Interior: { CN: "智能座舱", EN: "Interior" },
  "Interior detail": { CN: "内饰细节", EN: "Interior detail" },
  "Front cabin": { CN: "前排座舱", EN: "Front cabin" },
  "Rear seats": { CN: "后排空间", EN: "Rear seats" },
  Cargo: { CN: "宽适空间", EN: "Cargo" },
  Safety: { CN: "安全架构", EN: "Safety" },
  "Engine bay": { CN: "动力机舱", EN: "Engine bay" },
  "Panoramic sunroof": { CN: "全景天窗", EN: "Panoramic sunroof" },
  "Electric platform": { CN: "纯电平台", EN: "Electric platform" },
};

const cheryPromoLogo = { src: "/brochure-assets/chery-logo-black.png", alt: "Chery logo" };

export const promotionBrochureDefaults = {
  logo: "/logo.png",
  heading: getDefaultPromotionHeading(),
  subheading: {
    CN: "奇瑞汽车尼日利亚官方授权经销商 · 限时购车礼遇",
    EN: "OFFICIAL CHERY DEALER IN NIGERIA · LIMITED-TIME OFFERS",
  },
  trustBadge: {
    CN: "6年质保 · 6年免费保养 · 7天维修承诺",
    EN: "6-Yr Warranty · 6-Yr Free Service · 7-Day Repair Promise",
  },
  showOriginalPrice: true,
  footerNotes: [
    { CN: "价格有效期以库存为准", EN: "Prices valid while stocks last" },
    { CN: "车辆牌照及保险费用另计", EN: "Vehicle license and insurance charges are extra" },
    { CN: "价格如有变动，恕不另行通知", EN: "Prices are subject to change without prior notice" },
    { CN: "车辆交付可能产生额外费用", EN: "Vehicle delivery attracts extra charges" },
  ],
  contactLabel: { CN: "联系人：", EN: "CONTACT PERSON:" },
  contactValue: { CN: "编辑联系方式", EN: "Edit contact details" },
  locations: {
    CN: "总部：\nThird Axial Road, Beside Heyden gas Station, 105102 Ketu, Lagos.",
    EN: "HEADQUARTERS:\nThird Axial Road, Beside Heyden gas Station, 105102 Ketu, Lagos.",
  },
  website: { CN: "carloha.com.ng  |  chery.com.ng", EN: "carloha.com.ng  |  chery.com.ng" },
  vehicles: [
    {
      id: "promo-tiggo9",
      enabled: true,
      category: { CN: "旗舰四驱 SUV", EN: "Flagship AWD SUV" },
      name: { CN: "TIGGO 9", EN: "TIGGO 9" },
      brandLogo: cheryPromoLogo,
      image: { id: "promo-tiggo9-image", label: "Tiggo 9", src: "/vehicles/tiggo9.png", scale: 1.12 },
      specs: {
        CN: "✓ 2.0L TGDI · 187kW / 390Nm\n✓ 8AT + AWD · 4种越野模式\n✓ L2 ADAS · 540°全景影像\n✓ 15.6英寸屏幕 · Snapdragon 8155",
        EN: "✓ 2.0L TGDI · 187kW / 390Nm\n✓ 8AT + AWD · 4 off-road modes\n✓ L2 ADAS · 540° panoramic camera\n✓ 15.6\" screen · Snapdragon 8155",
      },
      price: { CN: "编辑原价", EN: "Edit price" },
      promoPrice: { CN: "编辑促销价", EN: "Edit promo price" },
    },
    {
      id: "promo-tiggo9-2wd",
      enabled: true,
      category: { CN: "两驱旗舰 SUV", EN: "2WD Flagship SUV" },
      name: { CN: "TIGGO 9 2WD", EN: "TIGGO 9 2WD" },
      brandLogo: cheryPromoLogo,
      image: { id: "promo-tiggo9-2wd-image", label: "Tiggo 9 2WD", src: "/brochure-assets/tiggo9-2wd-1.png", scale: 1.22 },
      specs: {
        CN: "✓ 两驱 · 4817×1930×1741mm\n✓ 2770mm轴距\n✓ 6年或20万公里质保（先到为准）\n✓ 6年或24次免费保养（先到为准）",
        EN: "✓ 2WD · 4817×1930×1741mm\n✓ 2,770mm wheelbase\n✓ Warranty: 6 years / 200,000 km, whichever first\n✓ Free service: 6 years / 24 visits, whichever first",
      },
      price: { CN: "45,000美金", EN: "USD 45,000" },
      promoPrice: { CN: "编辑促销价", EN: "Edit promo price" },
    },
    {
      id: "promo-tiggo8pro",
      enabled: true,
      category: { CN: "7座豪华 SUV", EN: "7-Seat SUV" },
      name: { CN: "TIGGO 8 PRO", EN: "TIGGO 8 PRO" },
      brandLogo: cheryPromoLogo,
      image: { id: "promo-tiggo8pro-image", label: "Tiggo 8 Pro", src: "/vehicles/tiggo8pro.png", scale: 1.18 },
      specs: {
        CN: "✓ 全球热销车型 · 7座布局\n✓ 889L后备厢 · 灵活家庭空间\n✓ 2.0TCI · 144kW / 250Nm\n✓ Sony音响 · 360° 3D影像",
        EN: "✓ Global best-seller · 7 seats\n✓ 889L boot · flexible family space\n✓ 2.0TCI · 144kW / 250Nm\n✓ Sony audio · 360° 3D camera",
      },
      price: { CN: "编辑原价", EN: "Edit price" },
      promoPrice: { CN: "编辑促销价", EN: "Edit promo price" },
    },
    {
      id: "promo-tiggo4",
      enabled: true,
      category: { CN: "智驾紧凑 SUV", EN: "Compact SUV" },
      name: { CN: "TIGGO 4", EN: "TIGGO 4" },
      brandLogo: cheryPromoLogo,
      image: { id: "promo-tiggo4-image", label: "Tiggo 4", src: "/vehicles/tiggo4.png", scale: 1.16 },
      specs: {
        CN: "✓ 1.5TCI · 108kW / 210Nm\n✓ 7安全气囊 · 全套L2 ADAS\n✓ 双10.25英寸屏幕\n✓ 360°高清全景影像",
        EN: "✓ 1.5TCI · 108kW / 210Nm\n✓ 7 airbags · full L2 ADAS\n✓ Dual 10.25\" screens\n✓ 360° HD panoramic camera",
      },
      price: { CN: "编辑原价", EN: "Edit price" },
      promoPrice: { CN: "编辑促销价", EN: "Edit promo price" },
    },
    {
      id: "promo-tiggo2pro",
      enabled: true,
      category: { CN: "都市入门 SUV", EN: "Urban SUV" },
      name: { CN: "TIGGO 2 PRO", EN: "TIGGO 2 PRO" },
      brandLogo: cheryPromoLogo,
      image: { id: "promo-tiggo2pro-image", label: "Tiggo 2 Pro", src: "/vehicles/tiggo2pro.png", scale: 1.22, shiftY: 0.03 },
      specs: {
        CN: "✓ 1.5L + CVT · 平顺高效\n✓ 9英寸高清触控屏\n✓ Apple CarPlay & Android Auto\n✓ 420L后备厢 · 倒车影像",
        EN: "✓ 1.5L + CVT · smooth efficiency\n✓ 9\" HD touchscreen\n✓ Apple CarPlay & Android Auto\n✓ 420L boot · reversing camera",
      },
      price: { CN: "编辑原价", EN: "Edit price" },
      promoPrice: { CN: "编辑促销价", EN: "Edit promo price" },
    },
    {
      id: "promo-arrizo5",
      enabled: true,
      category: { CN: "舒适家轿", EN: "Comfort Sedan" },
      name: { CN: "ARRIZO 5", EN: "ARRIZO 5" },
      brandLogo: cheryPromoLogo,
      image: { id: "promo-arrizo5-image", label: "Arrizo 5", src: "/vehicles/arrizo5.png", scale: 1.02, shiftY: 0.03 },
      specs: {
        CN: "✓ 1.5L发动机\n✓ 4572mm车长 · 2670mm轴距\n✓ 多功能方向盘\n✓ 舒适座椅 · 6向调节",
        EN: "✓ 1.5L engine\n✓ 4,572mm length · 2,670mm wheelbase\n✓ Multifunction steering wheel\n✓ Comfort seats · 6-way adjustment",
      },
      price: { CN: "编辑原价", EN: "Edit price" },
      promoPrice: { CN: "编辑促销价", EN: "Edit promo price" },
    },
    {
      id: "promo-himla",
      enabled: true,
      category: { CN: "硬派四驱皮卡", EN: "4WD Pickup" },
      name: { CN: "HIMLA", EN: "HIMLA" },
      brandLogo: cheryPromoLogo,
      image: { id: "promo-himla-image", label: "Himla", src: "/vehicles/himla.png", scale: 1.18 },
      specs: {
        CN: "✓ 1276L超大货箱空间\n✓ BorgWarner四驱 · 220mm离地间隙\n✓ 3000kg拖拽能力 · 600mm涉水深度\n✓ 15.6英寸2.5K屏 · 360°影像",
        EN: "✓ Best-in-class 1,276L cargo\n✓ BorgWarner 4WD · 220mm clearance\n✓ 3,000kg towing · 600mm wading\n✓ 15.6\" 2.5K screen · 360° camera",
      },
      price: { CN: "编辑原价", EN: "Edit price" },
      promoPrice: { CN: "编辑促销价", EN: "Edit promo price" },
    },
    {
      id: "promo-chery-q",
      enabled: true,
      category: { CN: "纯电都市两厢", EN: "Pure EV" },
      name: { CN: "CHERY Q", EN: "CHERY Q" },
      brandLogo: cheryPromoLogo,
      image: { id: "promo-chery-q-image", label: "Chery Q", src: "/vehicles/chery-q.png", scale: 1.06, shiftY: -0.03 },
      specs: {
        CN: "✓ 纯电后驱 · 420KM续航\n✓ 4195×1811×1573车身尺寸\n✓ 16英寸钢轮毂\n✓ 6年质保 · 6年免费保养",
        EN: "✓ Pure electric · rear-wheel drive\n✓ 420KM range · 4195×1811×1573 size\n✓ 16-inch steel wheels\n✓ 6-year warranty · 6-year free service",
      },
      price: { CN: "编辑原价", EN: "Edit price" },
      promoPrice: { CN: "编辑促销价", EN: "Edit promo price" },
    },
  ],
};

export const liAutoBrochureDefaults = {
  liL6Max: {
    id: "liL6Max",
    label: "Li L6 Max (24/25)",
    copy: {
      EN: {
        eyebrow: "CARLOHA NIGERIA × LI AUTO MIDDLE EAST · 24/25 FLAGSHIP",
        title: "Li L6 Max (5-Seat Flagship EREV)",
        tagline: "The Executive Sanctuary & First-Class Family Lounge — Electric Luxury, Zero Grid Anxiety",
        specs: {
          energy: "36.8 kWh LFP Battery + 60L Fuel Tank",
          range: "CLTC 1,390 km Total · 212 km EV (WLTC 182 km)",
          powertrain: "300 kW / 529 N·m · Dual-Motor AWD · 0–100 km/h in 5.4s",
          suspension: "CDC Variable Damping Suspension (No Air Suspension)",
          features: "Compressor Fridge · 19-Speaker 1920W Dolby Audio · 9 Airbags · 360° Transparent Chassis",
          benchmarks: "Benchmarked vs Mercedes-Benz GLE · Lexus RX · BMW X5",
          warranty: "5 Yrs / 100,000 km Vehicle · 8 Yrs / 160,000 km EV Powertrain (subject to HQ × Carloha contract)",
          price: "[Pending Official MSRP]",
          advisor: "Carloha Nigeria Flagship Desk · Edit Advisor / WhatsApp",
        },
      },
      CN: {
        eyebrow: "CARLOHA NIGERIA × 理想汽车中东总部 · 24/25 款旗舰",
        title: "Li L6 Max（五座顶配增程旗舰）",
        tagline: "移动行政行宫 + 家庭头等舱 — 纯电豪华，无惧电网焦虑",
        specs: {
          energy: "36.8 kWh 磷酸铁锂电池 + 60L 油箱",
          range: "CLTC 综合 1,390 km · 纯电 212 km（WLTC 182 km）",
          powertrain: "300 kW / 529 N·m · 双电机四驱 · 零百加速 5.4 秒",
          suspension: "CDC 可变阻尼减振器（明确无空气悬架）",
          features: "压缩机冷暖冰箱 · 19 扬 1920W 铂金杜比音响 · 全车 9 气囊 · 360° 透明底盘",
          benchmarks: "对标豪华阵营：Mercedes-Benz GLE · Lexus RX · BMW X5",
          warranty: "整车 5 年/10 万 km · 三电 8 年/16 万 km（以总部×Carloha 合同为准）",
          price: "[官方售价待公布]",
          advisor: "Carloha Nigeria 理想专席 · 点击编辑顾问姓名 / WhatsApp",
        },
      },
    },
    images: [
      { id: "liauto-l6-hero", label: "Exterior 4K", src: "/vehicles/li-l6.jpg" },
      { id: "liauto-l6-interior", label: "Cabin Lounge", src: "" },
      { id: "liauto-l6-detail", label: "Lifestyle / Scene", src: "" },
    ],
  },
  liL9Ultra: {
    id: "liL9Ultra",
    label: "Li L9 Ultra (24/25)",
    copy: {
      EN: {
        eyebrow: "CARLOHA NIGERIA × LI AUTO MIDDLE EAST · 24/25 FLAGSHIP",
        title: "Li L9 Ultra (6-Seat Flagship EREV)",
        tagline: "The Executive Sanctuary & First-Class Family Lounge — Electric Luxury, Zero Grid Anxiety",
        specs: {
          energy: "52.3 kWh NMC Battery + 65L Fuel Tank",
          range: "CLTC 1,412 km Total · 280 km EV (WLTC 235 km)",
          powertrain: "330 kW / 620 N·m · Dual-Motor AWD · 0–100 km/h in 5.18s",
          suspension: "Dual-Chamber Dual-Valve Air Suspension (+40mm wading / -40mm welcome / -50mm cargo)",
          features: "21.4\" 3K Rear Screen · 21-Speaker 2160W Dolby · 18-Point Hot Stone Massage · Queen Seat · 2.2kW 220V · Soft-Close Doors",
          benchmarks: "Benchmarked vs Toyota LC300 · Lexus LX 600 · Range Rover · Mercedes-Benz GLS",
          warranty: "5 Yrs / 100,000 km Vehicle · 8 Yrs / 160,000 km EV Powertrain (subject to HQ × Carloha contract)",
          price: "[Pending Official MSRP]",
          advisor: "Carloha Nigeria Flagship Desk · Edit Advisor / WhatsApp",
        },
      },
      CN: {
        eyebrow: "CARLOHA NIGERIA × 理想汽车中东总部 · 24/25 款旗舰",
        title: "Li L9 Ultra（六座全尺寸旗舰）",
        tagline: "移动行政行宫 + 家庭头等舱 — 纯电豪华，无惧电网焦虑",
        specs: {
          energy: "52.3 kWh 三元锂电池 + 65L 油箱",
          range: "CLTC 综合 1,412 km · 纯电 280 km（WLTC 235 km）",
          powertrain: "330 kW / 620 N·m · 双电机四驱 · 零百加速 5.18 秒",
          suspension: "魔毯双腔双阀空气悬架（+40mm 涉水抬升 / -40mm 迎宾 / -50mm 装物）",
          features: "21.4 寸 3K 后排巨幕 · 21 扬 2160W 杜比 · 18 点热石按摩 · 皇后座 · 2.2kW 外放电 · 四门电吸",
          benchmarks: "对标旗舰阵营：Toyota LC300 · Lexus LX 600 · Range Rover · Mercedes-Benz GLS",
          warranty: "整车 5 年/10 万 km · 三电 8 年/16 万 km（以总部×Carloha 合同为准）",
          price: "[官方售价待公布]",
          advisor: "Carloha Nigeria 理想专席 · 点击编辑顾问姓名 / WhatsApp",
        },
      },
    },
    images: [
      { id: "liauto-l9-hero", label: "Exterior 4K", src: "/vehicles/li-l9.jpg" },
      { id: "liauto-l9-interior", label: "Rear Lounge", src: "" },
      { id: "liauto-l9-detail", label: "Executive Scene", src: "" },
    ],
  },
};

export const vipVenuePresets = {
  ikoyi: {
    label: { EN: "Ikoyi Club 1938 (Lagos)", CN: "Ikoyi Club 1938（拉各斯）" },
    venueName: { EN: "Ikoyi Club 1938 — Private Executive Salon", CN: "Ikoyi Club 1938 私享行政沙龙" },
    venueAddress: { EN: "6 Ikoyi Club 1938 Road, Ikoyi, Lagos", CN: "6 Ikoyi Club 1938 Road, Ikoyi, Lagos" },
  },
  ibb: {
    label: { EN: "IBB Golf Club (Abuja)", CN: "IBB 高尔夫俱乐部（阿布贾）" },
    venueName: { EN: "IBB International Golf & Country Club", CN: "IBB 国际高尔夫乡村俱乐部" },
    venueAddress: { EN: "41 Udi Hills Street, Aso Drive, Maitama, Abuja", CN: "41 Udi Hills Street, Aso Drive, Maitama, Abuja" },
  },
  custom: {
    label: { EN: "Custom Venue", CN: "自定义场地" },
    venueName: { EN: "Carloha Flagship Private Gallery", CN: "Carloha 旗舰私享品鉴厅" },
    venueAddress: { EN: "Victoria Island, Lagos, Nigeria", CN: "Victoria Island, Lagos, Nigeria" },
  },
};

export const vipInvitationDefaults = {
  venuePreset: "ikoyi",
  kicker: { EN: "BY PERSONAL INVITATION ONLY", CN: "尊享闭门私密品鉴" },
  title: { EN: "Li Auto Nigeria\nVIP Private Preview", CN: "理想汽车尼日利亚\nVIP 私享品鉴会" },
  subtitle: {
    EN: "An intimate showcase of the 2024/2025 Li L6 Max & Li L9 Ultra — The Executive Sanctuary & First-Class Family Lounge.",
    CN: "2024/2025 款 Li L6 Max 与 Li L9 Ultra 闭门品鉴 — 移动行政行宫与家庭头等舱体验。",
  },
  guestName: { EN: "Distinguished Guest", CN: "尊贵的特邀嘉宾" },
  venueName: cloneLocalized(vipVenuePresets.ikoyi.venueName),
  venueAddress: cloneLocalized(vipVenuePresets.ikoyi.venueAddress),
  eventDate: { EN: "Saturday, December 12, 2026", CN: "2026 年 12 月 12 日（周六）" },
  eventTime: { EN: "16:00 – 20:00 WAT (Private Slots)", CN: "16:00 – 20:00（分时段专属品鉴）" },
  dressCode: { EN: "Smart Executive / Lounge Attire", CN: "商务休闲 / 优雅正装" },
  rsvpLabel: { EN: "CONCIERGE RSVP", CN: "专属席位确认" },
  rsvpAdvisor: { EN: "Senior Client Advisor — Edit Name", CN: "VIP 专属顾问 — 点击编辑姓名" },
  rsvpContact: { EN: "WhatsApp: +234 800 000 0000 · vip@carloha.com", CN: "WhatsApp: +234 800 000 0000 · vip@carloha.com" },
  footerNote: {
    EN: "Carloha Nigeria Official Authorized Partner · Strictly Private & Non-Transferable",
    CN: "Carloha Nigeria 官方授权总代理 · 仅限受邀本人出席",
  },
};

function cloneLocalized(obj) {
  return { EN: obj.EN, CN: obj.CN };
}
