"use client";

import Link from "next/link";
import { CONTACT } from "../lib/config";
import useLanguage from "./useLanguage";

export default function Footer() {
  const language = useLanguage();
  const isChinese = language === "CN";

  return (
    <footer className="globalFooter">
      <div className="footerGrid">
        <div className="footerBrand">
          <strong>{isChinese ? "Carloha 营销资料中心" : "Carloha Marketing Hub"}</strong>
          <small>
            {isChinese
              ? "Carloha Nigeria 车型资料、品牌规范与经销商一线支持平台。"
              : "Official vehicle materials, brand rules, and dealer asset room for Carloha Nigeria."}
          </small>
        </div>
        <div className="footerLinks">
          <span className="footerLabel">{isChinese ? "快速入口" : "Quick Links"}</span>
          <Link href="/chery">{isChinese ? "奇瑞与 iCAUR 车型库" : "Chery & iCAUR Lineup"}</Link>
          <Link href="/liauto">{isChinese ? "理想汽车专区" : "Li Auto Nigeria Hub"}</Link>
          <Link href="/carloha">{isChinese ? "卡洛哈支持工具" : "Carloha Brand Tools"}</Link>
          <Link href="/chinese-dealer-brochure">{isChinese ? "宣传单与邀请函工坊" : "Brochure Studio"}</Link>
          <Link href="/guidelines">{isChinese ? "品牌合规规范" : "Usage Guidelines"}</Link>
        </div>
        <div className="footerLinks">
          <span className="footerLabel">{isChinese ? "直接支持" : "Support"}</span>
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          <a href={`https://wa.me/${CONTACT.whatsapp.replace(/[\s+]/g, "")}`} target="_blank" rel="noopener noreferrer">
            WhatsApp: {CONTACT.whatsapp}
          </a>
          <Link href="/request">{isChinese ? "需求申请或链接报修" : "Request or Report Link"}</Link>
        </div>
      </div>
      <div className="footerBottom">
        <span>{isChinese ? `© ${new Date().getFullYear()} Carloha Nigeria 版权所有` : `© ${new Date().getFullYear()} Carloha Nigeria. All rights reserved.`}</span>
        <span>{isChinese ? "尼日利亚经销商资料室" : "Lagos & Abuja, Nigeria"}</span>
      </div>
    </footer>
  );
}
