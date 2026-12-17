import { useEffect, useState } from "react";
import { contentAPI } from "./lib/api";
import { useSiteContent } from "../content/context";
import { DEFAULT_FAQS } from "../content/defaults";
import { RichText } from "../content/RichText";
import type { FaqEntry } from "../content/types";

export default function FaqPage() {
  const { settings, previewToken } = useSiteContent();
  const page = settings.faqPage;
  // Built-in questions until the API answers; also used if it fails or nothing is published.
  const [faqs, setFaqs] = useState<FaqEntry[]>(DEFAULT_FAQS);

  useEffect(() => {
    let cancelled = false;
    contentAPI
      .getFaqs(previewToken)
      .then((result) => !cancelled && setFaqs(result.data.length > 0 ? result.data : DEFAULT_FAQS))
      .catch(() => !cancelled && setFaqs(DEFAULT_FAQS));
    return () => {
      cancelled = true;
    };
  }, [previewToken]);

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#fffdf4_0%,#ffffff_36%)]">
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div className="rounded-[30px] bg-[#12108b] p-8 text-white shadow-[0_28px_90px_-48px_rgba(18,16,139,0.68)]">
            {page.eyebrow && <p className="text-sm font-semibold uppercase tracking-[0.35em] text-white/70">{page.eyebrow}</p>}
            <h1 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl">{page.heading}</h1>
            {page.intro && <p className="mt-5 max-w-xl text-base leading-7 text-white/80">{page.intro}</p>}
          </div>

          <div className="space-y-4">
            {faqs.map((item, index) => (
              <article
                key={item.id}
                className="rounded-[24px] border border-gray-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-start gap-4">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f5f3ff] text-sm font-semibold text-[#12108b]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">{item.question}</h2>
                    <RichText html={item.answer} className="mt-3 text-sm leading-7 text-gray-600" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
