type ProductImageSource = {
  image_url?: string | null;
  images?: (string | null | undefined)[] | null;
};

// Compare images by path only: ignore surrounding whitespace, the query string,
// the hash and the origin, so "/uploads/a.jpg" and "http://api/uploads/a.jpg?v=2"
// count as the same picture.
const imageKey = (url: string) =>
  url
    .trim()
    .split(/[?#]/)[0]
    .replace(/^[a-z][a-z0-9+.-]*:\/\/[^/]+/i, '')
    .replace(/^\/+/, '');

/**
 * Main image first, then the gallery images, without duplicates.
 * Returns the URLs as given (trimmed); only the comparison is normalised.
 */
export const buildProductGallery = (product?: ProductImageSource | null): string[] => {
  if (!product) return [];
  const seen = new Set<string>();
  const gallery: string[] = [];
  for (const raw of [product.image_url, ...(product.images || [])]) {
    const url = typeof raw === 'string' ? raw.trim() : '';
    if (!url) continue;
    const key = imageKey(url);
    if (seen.has(key)) continue;
    seen.add(key);
    gallery.push(url);
  }
  return gallery;
};

/** The image to show on hover: the first gallery image that isn't the main one. */
export const getSecondaryProductImage = (product?: ProductImageSource | null): string => {
  const gallery = buildProductGallery(product);
  return gallery[1] || gallery[0] || '';
};
