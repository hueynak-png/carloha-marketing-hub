import { siteCopy } from "../../lib/siteCopy";
import { LI_AUTO_GUARDRAILS } from "../../lib/liAutoData";
import GuidelinesClient from "../../components/GuidelinesClient";
import Link from "next/link";

export const metadata = {
  title: "Usage Guidelines — Marketing Materials",
  description: "Usage rules and guidelines for Carloha marketing materials. Learn how to properly use vehicle images, brand assets, and dealer resources.",
};

export default function GuidelinesPage() {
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
            <span className="en">{siteCopy.guidelines.title.EN}</span>
            <span className="cn">{siteCopy.guidelines.title.CN}</span>
          </h1>
          <p>
            <span className="en">{siteCopy.guidelines.intro.EN}</span>
            <span className="cn">{siteCopy.guidelines.intro.CN}</span>
          </p>
        </div>
      </div>

      <GuidelinesClient liAutoGuardrails={LI_AUTO_GUARDRAILS} />

      <section className="guidelinesRequestCallout">
        <div>
          <h2><span className="en">{siteCopy.guidelines.noteTitle.EN}</span><span className="cn">{siteCopy.guidelines.noteTitle.CN}</span></h2>
          <p className="en">{siteCopy.guidelines.noteBody.EN}</p>
          <p className="cn">{siteCopy.guidelines.noteBody.CN}</p>
        </div>
        <Link className="primaryLink" href="/request">
          <span className="en">{siteCopy.guidelines.noteAction.EN}</span>
          <span className="cn">{siteCopy.guidelines.noteAction.CN}</span>
        </Link>
      </section>
    </div>
  );
}
