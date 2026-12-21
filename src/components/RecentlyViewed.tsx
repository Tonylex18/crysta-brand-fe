import { useEffect, useState } from 'react';
import { matchPath, useLocation } from 'react-router-dom';
import { personalisationAPI, productsAPI, type Product } from '../pages/lib/api';
import { usePersonalisation } from '../personalisation/usePersonalisation';
import ProductRail from './ProductRail';

// Not shown on the account dashboard, during checkout or on the sign-in pages.
const HIDDEN_ON = ['/dashboard', '/checkout', '/checkout/*', '/auth', '/forgot-password', '/verify-email', '/verify-phone'];

/**
 * "Recently viewed": the visitor's last viewed products, from this device for guests and from
 * the account when signed in, shown above the newsletter band. The server returns only products
 * that are still visible and in stock.
 */
export default function RecentlyViewed() {
  const { pathname } = useLocation();
  const { accountBacked, local, version } = usePersonalisation();
  const [products, setProducts] = useState<Product[]>([]);

  const hidden = HIDDEN_ON.some((pattern) => matchPath(pattern, pathname));
  const currentProduct = matchPath('/product/:id', pathname)?.params.id;
  const idsKey = local.views
    .map((entry) => entry.id)
    .filter((id) => id !== currentProduct)
    .slice(0, 12)
    .join(',');

  useEffect(() => {
    if (hidden || (!accountBacked && !idsKey)) {
      setProducts([]);
      return;
    }
    let cancelled = false;
    const request = accountBacked ? personalisationAPI.getRecentlyViewed() : productsAPI.getByIds(idsKey.split(','));
    request
      .then((res) => {
        if (!cancelled) setProducts(Array.isArray(res?.data) ? res.data : []);
      })
      .catch(() => {
        if (!cancelled) setProducts([]);
      });
    return () => {
      cancelled = true;
    };
  }, [hidden, accountBacked, idsKey, version]);

  const shown = products.filter((product) => String(product.id || product._id) !== currentProduct).slice(0, 12);
  if (hidden || shown.length === 0) return null;

  return <ProductRail title="Recently viewed" products={shown} className="bg-[#f5f4f1]" />;
}
