import { useSiteContent } from '../content/context';

export default function AboutPage() {
  const { aboutPage: page } = useSiteContent().settings;
  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f8f7ff_0%,#ffffff_38%)]">
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
          <div>
            {page.eyebrow && <p className="text-sm font-semibold uppercase tracking-[0.35em] text-[#12108b]/70">{page.eyebrow}</p>}
            <h1 className="mt-4 text-4xl font-semibold leading-tight text-gray-900 sm:text-5xl">{page.heading}</h1>
            {page.intro && <p className="mt-6 max-w-3xl text-lg leading-8 text-gray-600">{page.intro}</p>}
          </div>

          {page.highlights.length > 0 && (
          <div className="rounded-[28px] border border-[#12108b]/10 bg-white p-6 shadow-[0_28px_90px_-48px_rgba(18,16,139,0.4)]">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gray-400">{page.highlightsTitle}</p>
            <div className="mt-5 space-y-5">
              {page.highlights.map(({ title, text: body }, index) => (
                <div key={`${index}-${title}`}>
                  <p className="font-semibold text-gray-900">{title}</p>
                  <p className="mt-1 text-sm leading-6 text-gray-600">{body}</p>
                </div>
              ))}
            </div>
          </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {page.cards.map(({ title, text: body }, index) => (
            <div key={`${index}-${title}`} className="rounded-[24px] border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
              <p className="mt-3 text-sm leading-7 text-gray-600">{body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
