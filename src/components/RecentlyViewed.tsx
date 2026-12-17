import { useEffect, useState } from 'react';
import { matchPath, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { productsAPI, type Product } from '../pages/lib/api';
import { clearHistory, setConsent } from '../personalisation/storage';
import { usePersonalisation } from '../personalisation/usePersonalisation';
import ProductRail from './ProductRail';

// Not shown on the account dashboard, during checkout or on the sign-in pages.
const HIDDEN_ON = ['/dashboard', '/checkout', '/checkout/*', '/auth', '/forgot-password', '/verify-email', '/verify-phone'];

/**
 * "Recently viewed": the visitor's last viewed products on this device, shown above the
 * newsletter band. The server returns only products that are still visible and in stock.
 */
export default function RecentlyViewed() {
  const { pathname } = useLocation();
  const { recentlyViewed } = usePersonalisation();
  const [products, setProducts] = useState<Product[]>([]);

  const hidden = HIDDEN_ON.some((pattern) => matchPath(pattern, pathname));
  const currentProduct = matchPath('/product/:id', pathname)?.params.id;
  const ids = recentlyViewed.filter((id) => id !== currentProduct).slice(0, 12);
  const idsKey = ids.join(',');

  useEffect(() => {
    if (hidden || !idsKey) {
      setProducts([]);
      return;
    }
    let cancelled = false;
    productsAPI
      .getByIds(idsKey.split(','))
      .then((res) => {
        if (!cancelled) setProducts(Array.isArray(res?.data) ? res.data : []);
      })
      .catch(() => {
        if (!cancelled) setProducts([]);
      });
    return () => {
      cancelled = true;
    };
  }, [hidden, idsKey]);

  if (hidden || products.length === 0) return null;

  const linkClass = 'font-medium text-gray-600 underline-offset-4 hover:text-gray-900 hover:underline';
  return (
    <ProductRail
      title="Recently viewed"
      products={products}
      className="bg-[#f5f4f1]"
      actions={
        <>
          <button
            type="button"
            className={linkClass}
            onClick={() => {
              clearHistory();
              toast.info('Your browsing history on this device was cleared.');
            }}
          >
            Clear history
          </button>
          <button
            type="button"
            className={linkClass}
            onClick={() => {
              setConsent('denied');
              toast.info('Personalisation is off and your history was cleared.');
            }}
          >
            Turn off
          </button>
        </>
      }
    />
  );
}
