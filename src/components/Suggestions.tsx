import { useEffect, useState } from 'react';
import { personalisationAPI, productsAPI, type Product, type SuggestedProducts } from '../pages/lib/api';
import { usePersonalisation } from '../personalisation/usePersonalisation';
import { MAX_SUGGESTION_TERMS } from '../personalisation/storage';
import type { SectionHeading } from '../content/types';
import ProductRail from './ProductRail';

// The two history-based homepage rows. Signed in, the server reads the account's history;
// guests send this device's history in a POST body (search terms never go in a URL).

type GuestHistory = { terms: string[]; categories: string[]; viewed: string[] };
type Row = 'based-on-search' | 'recommended';
type Result = { products: Product[]; personalised: boolean };

/** The request for a row, or null when a guest has nothing to base it on yet. */
const requestFor = (row: Row, signedIn: boolean, guest: GuestHistory): Promise<SuggestedProducts> | null => {
  if (row === 'recommended') {
    return signedIn ? personalisationAPI.getRecommended() : productsAPI.getRecommended(guest);
  }
  if (signedIn) return personalisationAPI.getBasedOnSearch();
  if (guest.terms.length === 0 && guest.categories.length === 0) return null;
  return productsAPI.getSuggestions({ terms: guest.terms, categories: guest.categories, exclude: guest.viewed });
};

/** Loads one row and reloads it when the history changes. Null while loading or after an error. */
function useSuggested(row: Row): Result | null {
  const { accountBacked, local, version } = usePersonalisation();
  // A stable key for the guest's history, so an unrelated re-render doesn't fetch again.
  const guestKey = accountBacked
    ? ''
    : JSON.stringify({
        terms: local.searches.slice(0, MAX_SUGGESTION_TERMS).map((entry) => entry.term),
        categories: local.categories.map((entry) => entry.id),
        viewed: local.views.map((entry) => entry.id),
      } satisfies GuestHistory);
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    const guest: GuestHistory = guestKey ? JSON.parse(guestKey) : { terms: [], categories: [], viewed: [] };
    const request = requestFor(row, accountBacked, guest);
    if (!request) {
      setResult({ products: [], personalised: false });
      return;
    }
    let cancelled = false;
    request
      .then((res) => {
        if (!cancelled) setResult({ products: Array.isArray(res?.data) ? res.data : [], personalised: res?.personalised !== false });
      })
      .catch(() => {
        if (!cancelled) setResult(null);
      });
    return () => {
      cancelled = true;
    };
  }, [row, accountBacked, guestKey, version]);

  return result;
}

/** "Based on your search": hidden until the shopper has searched or browsed a category. */
export function BasedOnSearch({ heading }: { heading: SectionHeading }) {
  const result = useSuggested('based-on-search');
  if (!result || result.products.length === 0) return null;
  return <ProductRail title={heading.heading} eyebrow={heading.eyebrow} intro={heading.intro} products={result.products} className="bg-white" />;
}

/**
 * "Recommended for you": from the shopper's history. With no history at all the server returns
 * popular picks (personalised: false), shown under the fallback heading without eyebrow or intro.
 */
export function RecommendedForYou({ heading }: { heading: SectionHeading & { fallbackHeading: string } }) {
  const result = useSuggested('recommended');
  if (!result || result.products.length === 0) return null;
  if (!result.personalised) {
    return <ProductRail title={heading.fallbackHeading || 'Popular picks'} products={result.products} className="bg-white" />;
  }
  return <ProductRail title={heading.heading} eyebrow={heading.eyebrow} intro={heading.intro} products={result.products} className="bg-white" />;
}
