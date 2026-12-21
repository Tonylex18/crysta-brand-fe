// Shapes of the content the API serves (/api/content/*). They mirror the server's schemas
// (crysta-fashion-be/src/modules/content/content.schemas.ts).

export type TitledText = { title: string; text: string };
export type FooterLink = { label: string; url: string };

export type SiteSettings = {
  store: { name: string; tagline: string; logoUrl: string; faviconUrl: string };
  contact: { email: string; phone: string; whatsapp: string; address: string; hours: string };
  announcement: { enabled: boolean; text: string; linkLabel: string; linkUrl: string };
  notices: { delivery: string; returns: string };
  footer: {
    blurb: string;
    columns: Array<{ title: string; links: FooterLink[] }>;
    newsletterHeading: string;
    newsletterText: string;
    copyright: string;
  };
  social: { links: Array<{ platform: 'facebook' | 'instagram' | 'x' | 'tiktok' | 'youtube' | 'whatsapp'; url: string }> };
  faqPage: { eyebrow: string; heading: string; intro: string };
  aboutPage: { eyebrow: string; heading: string; intro: string; highlightsTitle: string; highlights: TitledText[]; cards: TitledText[] };
};

export type SectionHeading = { eyebrow: string; heading: string; intro: string };

export type HeroConfig = {
  slides: Array<{ eyebrow: string; title: string; accent: string; description: string; ctaLabel: string; ctaLink: string; imageUrl: string }>;
};
export type FeaturesConfig = { items: Array<{ label: string; imageUrl: string }> };
export type BannerConfig = { eyebrow: string; heading: string; highlight: string; ctaLabel: string; ctaLink: string; imageUrl: string };
export type CollectionsConfig = {
  heading: string;
  intro: string;
  items: Array<{ name: string; description: string; imageUrl: string; link: string }>;
};
export type BrandStoryConfig = {
  heading: string;
  intro: string;
  imageUrl: string;
  points: Array<{ title: string; description: string }>;
  ctaLabel: string;
  ctaLink: string;
};

export type HomeSection =
  | { type: 'HERO'; config: HeroConfig }
  | { type: 'FEATURES'; config: FeaturesConfig }
  | { type: 'TOP_RATED'; config: SectionHeading }
  | { type: 'PRODUCTS'; config: SectionHeading }
  | { type: 'FLASH_SALE'; config: Record<string, never> }
  | { type: 'NEW_ARRIVALS'; config: SectionHeading }
  | { type: 'BANNER'; config: BannerConfig }
  | { type: 'COLLECTIONS'; config: CollectionsConfig }
  | { type: 'BRAND_STORY'; config: BrandStoryConfig }
  | { type: 'BASED_ON_SEARCH'; config: SectionHeading }
  | { type: 'RECOMMENDED'; config: SectionHeading & { fallbackHeading: string } };

export type FaqEntry = { id: string; question: string; /** Server-sanitised HTML. */ answer: string };

export type ContentPageData = { slug: string; title: string; /** Server-sanitised HTML. */ body: string; updatedAt: string | null };
