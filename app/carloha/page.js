import Link from "next/link";
import { CARLOHA_WIKI_URL } from "../../lib/config";
import { getGeneralMaterials } from "../../lib/data";
import { translateValue } from "../../lib/translations";

export const metadata = {
  title: "Carloha Hub — Brand Tools, Guidelines & Dealer Support",
  description:
    "Carloha Nigeria dealer tools, usage guidelines, Brochure & VIP Studio, Carloha Wiki, and material request support.",
};

function DirectoryIcon({ kind }) {
  const props = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.75",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
  };
  if (kind === "guidelines") {
    return (
      <svg {...props}>
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
      </svg>
    );
  }
  if (kind === "studio") {
    return (
      <svg {...props}>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M3 9h18" />
        <path d="M9 21V9" />
      </svg>
    );
  }
  if (kind === "wiki") {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="9" />
        <path d="M3.6 9h16.8" />
        <path d="M3.6 15h16.8" />
        <path d="M12 3a14.5 14.5 0 0 1 0 18" />
        <path d="M12 3a14.5 14.5 0 0 0 0 18" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

export default async function CarlohaHubPage() {
  const materials = await getGeneralMaterials();
  const readyMaterials = materials.filter(
    item =>
      item.Status === "Ready" &&
      Boolean(item["Google Drive Link"]) &&
      item["Google Drive Link"] !== "Coming Soon"
  );
  const upcomingMaterials = materials.filter(
    item =>
      item.Status === "Coming Soon" ||
      !item["Google Drive Link"] ||
      item["Google Drive Link"] === "Coming Soon"
  );

  const activeTools = [
    {
      href: "/guidelines",
      external: false,
      icon: "guidelines",
      tagEn: "Compliance",
      tagCn: "合规必读",
      titleEn: "Brand & Usage Guidelines",
      titleCn: "品牌与合规使用规范",
      descEn: "Logo discipline, Li Auto HQ-VI P62 rules, and approved benchmark boundaries.",
      descCn: "卡洛哈、奇瑞及理想汽车 VI 红线、配置边界与对外宣传口径。",
    },
    {
      href: "/chinese-dealer-brochure",
      external: false,
      icon: "studio",
      tagEn: "Live Studio",
      tagCn: "在线工具",
      titleEn: "Brochure & VIP Invitation Studio",
      titleCn: "经销商宣传单与 VIP 邀请函工坊",
      descEn: "Customize pricing & dealer contacts, then export crisp PNG or A4/A5 PDF.",
      descCn: "在线修改报价与门店信息，一键导出高清 PNG 转发 WhatsApp 或 A4/A5 PDF。",
    },
    {
      href: CARLOHA_WIKI_URL,
      external: true,
      icon: "wiki",
      tagEn: "Knowledge Base",
      tagCn: "企业百科",
      titleEn: "Carloha Wiki",
      titleCn: "Carloha Wiki 知识库",
      descEn: "Company background, aftersales service network, warranty terms & market FAQ.",
      descCn: "公司背景、尼日利亚售后网络、质保政策与市场常见问题汇编。",
    },
    {
      href: "/request",
      external: false,
      icon: "request",
      tagEn: "Support Form",
      tagCn: "需求直通",
      titleEn: "Q&A / Material Request",
      titleCn: "新资料申请与失效链接报修",
      descEn: "Report Drive access issues or request localized marketing collateral.",
      descCn: "提交缺失物料需求，或反馈无法打开的 Google Drive 权限链接。",
    },
  ];

  return (
    <div className="portalPage">
      <div className="compactPageHeader">
        <div>
          <span className="compactBreadcrumb">
            <Link href="/">
              <span className="en">Home</span>
              <span className="cn">返回首页</span>
            </Link>
          </span>
          <h1>
            <span className="en">Carloha Tools &amp; Brand Rules</span>
            <span className="cn">卡洛哈品牌与一线支持工具</span>
          </h1>
          <p>
            <span className="en">
              Ready-to-use brand tools and compliance guides upfront; upcoming shared folders are tucked below.
            </span>
            <span className="cn">
              优先展示立即可用的规范、工坊与知识库；尚在上传中的通用文件夹已折叠收纳在页面下方。
            </span>
          </p>
        </div>
        <div className="compactHeaderActions">
          <Link href="/chery" className="back-btn small-btn">
            <span className="en">Chery Lineup</span>
            <span className="cn">奇瑞车型库</span>
          </Link>
          <Link href="/liauto" className="back-btn small-btn portalSwitchLiAuto">
            <span className="en">Li Auto Hub</span>
            <span className="cn">理想专区</span>
          </Link>
        </div>
      </div>

      <section className="carlohaDirectoryGrid" aria-label="Carloha tools">
        {activeTools.map(tool => {
          const inner = (
            <>
              <span className="carlohaDirectoryIcon">
                <DirectoryIcon kind={tool.icon} />
              </span>
              <div className="carlohaDirectoryCopy">
                <div className="carlohaDirectoryTop">
                  <h2>
                    <span className="en">{tool.titleEn}</span>
                    <span className="cn">{tool.titleCn}</span>
                  </h2>
                  <span className="carlohaToolTag">
                    <span className="en">{tool.tagEn}</span>
                    <span className="cn">{tool.tagCn}</span>
                  </span>
                </div>
                <p>
                  <span className="en">{tool.descEn}</span>
                  <span className="cn">{tool.descCn}</span>
                </p>
              </div>
              <span className="carlohaDirectoryArrow" aria-hidden="true">
                {tool.external ? "↗" : "›"}
              </span>
            </>
          );
          return tool.external ? (
            <a key={tool.href} href={tool.href} target="_blank" rel="noreferrer" className="carlohaDirectoryItem">
              {inner}
            </a>
          ) : (
            <Link key={tool.href} href={tool.href} className="carlohaDirectoryItem">
              {inner}
            </Link>
          );
        })}
      </section>

      {readyMaterials.length ? (
        <section className="upcomingAccordion">
          <h2>
            <span className="en">Available Brand Folders ({readyMaterials.length})</span>
            <span className="cn">已上线的品牌文件夹 ({readyMaterials.length})</span>
          </h2>
          <div className="vehicleCompactList">
            {readyMaterials.map(item => (
              <div className="vehicleCompactRow" key={item.Category}>
                <div className="vehicleCompactInfo">
                  <strong>
                    <span className="en">{item.Category}</span>
                    <span className="cn">{translateValue(item.Category)}</span>
                  </strong>
                  <span>{item.Description}</span>
                </div>
                <a
                  href={item["Google Drive Link"]}
                  target="_blank"
                  rel="noreferrer"
                  className="vehicleCompactBtn"
                >
                  <span className="en">Open Folder</span>
                  <span className="cn">打开目录</span>
                </a>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {upcomingMaterials.length ? (
        <details className="upcomingDetailsBox">
          <summary>
            <span>
              <span className="en">Upcoming General Asset Folders ({upcomingMaterials.length}) — Pending Upload</span>
              <span className="cn">待上传的卡洛哈通用文件夹 ({upcomingMaterials.length}) — 点击展开</span>
            </span>
            <em>Coming Soon</em>
          </summary>
          <div className="upcomingDetailsList">
            {upcomingMaterials.map(item => (
              <div className="upcomingDetailsRow" key={item.Category}>
                <span>
                  <span className="en">{item.Category}</span>
                  <span className="cn">{translateValue(item.Category)}</span>
                </span>
                <Link
                  href={`/request?requestType=New+material+request&materialType=${encodeURIComponent(item.Category)}`}
                  className="vehicleDetailTextLink"
                >
                  <span className="en">Request →</span>
                  <span className="cn">催更 / 申请 →</span>
                </Link>
              </div>
            ))}
          </div>
        </details>
      ) : null}
    </div>
  );
}
