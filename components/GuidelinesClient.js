"use client";

import { useState } from "react";
import useLanguage from "./useLanguage";
import { siteCopy } from "../lib/siteCopy";

export default function GuidelinesClient({ liAutoGuardrails = [] }) {
  const language = useLanguage();
  const [activeBrand, setActiveBrand] = useState("carloha");

  const tabs = [
    ["carloha", language === "CN" ? "Carloha & Chery 通用规范" : "Carloha & Chery"],
    ["liauto", language === "CN" ? "理想汽车 Li Auto Nigeria 红线" : "Li Auto Nigeria"],
  ];

  const rules = activeBrand === "liauto"
    ? liAutoGuardrails.map(item => ({
        label: item.label[language],
        title: item.title[language],
        detail: item.detail[language],
      }))
    : siteCopy.guidelines.rules[language];

  return (
    <section className="support-section highlight guidelines-section">
      <div className="guidelinesSectionHeader">
        <h2>
          {activeBrand === "liauto"
            ? (language === "CN" ? "理想汽车品牌与合规红线" : "Li Auto Nigeria Brand & Compliance Guardrails")
            : siteCopy.guidelines.rulesTitle[language]}
        </h2>
        <div className="brandFilterTabs" role="tablist" aria-label={language === "CN" ? "品牌规范切换" : "Brand guidelines"}>
          {tabs.map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeBrand === id}
              className={`brandFilterTab ${activeBrand === id ? "active" : ""} ${id === "liauto" ? "liAutoTab" : ""}`}
              onClick={() => setActiveBrand(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="guidelinesGrid">
        {rules.map((item, index) => (
          <article className="guidelineCard" key={item.title}>
            <div className="guidelineCardTop">
              <span className="guidelineNumber">{String(index + 1).padStart(2, "0")}</span>
              <span className="guidelineLabel">{item.label}</span>
            </div>
            <h3>{item.title}</h3>
            <p>{item.detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
