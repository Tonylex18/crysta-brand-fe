import { Fragment } from 'react';
import HeroSection from '../components/Hero';
import Features from '../components/Features';
import TopRatedProducts from '../components/TopRatedProducts';
import Products from '../components/Products';
import FlashSaleBanner from '../components/FlashSaleBanner';
import NewArrivals from '../components/NewArrivals';
import Banner from '../components/Banner';
import Collections from '../components/Collections';
import BrandStory from '../components/BrandStory';
import { BasedOnSearch, RecommendedForYou } from '../components/Suggestions';
import { useSiteContent } from '../content/context';
import type { HomeSection } from '../content/types';

const renderSection = (section: HomeSection) => {
  switch (section.type) {
    case 'HERO':
      return <HeroSection config={section.config} />;
    case 'FEATURES':
      return <Features config={section.config} />;
    case 'TOP_RATED':
      return <TopRatedProducts heading={section.config} />;
    case 'PRODUCTS':
      return <Products heading={section.config} />;
    case 'FLASH_SALE':
      return <FlashSaleBanner />;
    case 'NEW_ARRIVALS':
      return <NewArrivals heading={section.config} />;
    case 'BANNER':
      return <Banner config={section.config} />;
    case 'COLLECTIONS':
      return <Collections config={section.config} />;
    case 'BRAND_STORY':
      return <BrandStory config={section.config} />;
    case 'BASED_ON_SEARCH':
      return <BasedOnSearch heading={section.config} />;
    case 'RECOMMENDED':
      return <RecommendedForYou heading={section.config} />;
    default:
      return null; // a section type this build doesn't know yet
  }
};

/** The homepage: the sections set in the admin's Content → Homepage, in that order. */
export default function HomePage() {
  const { sections } = useSiteContent();
  return (
    <>
      {sections.map((section) => (
        <Fragment key={section.type}>{renderSection(section)}</Fragment>
      ))}
    </>
  );
}
