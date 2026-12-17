import { useEffect, useState } from 'react';
import { matchPath, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { personalisationAPI, productsAPI, type Product } from '../pages/lib/api';
import { usePersonalisation } from '../personalisation/usePersonalisation';
import ProductRail from './ProductRail';

// Not shown on the account dashboard, during checkout or on the sign-in pages.
const HIDDEN_ON = ['/dashboard', '/checkout', '/checkout/*', '/auth', '/forgot-password', '/verify-email', '/verify-phone'];

const FAILED = "We couldn't update your history right now. Please try again.";

/**
 * "Recently viewed": the visitor's last viewed products, from this device for guests and from
 * the account when signed in, shown above the newsletter band. The server returns only products
 * that are still visible and in stock.
 */
export default function RecentlyViewed() {
  const { pathname } = useLocation();
  const { accountBacked, localIds, version, clear, turnOff } = usePersonalisation();
  const [products, setProducts] = useState<Product[]>([]);

  const hidden = HIDDEN_ON.some((pattern) => matchPath(pattern, pathname));
  const currentProduct = matchPath('/product/:id', pathname)?.params.id;
  const idsKey = localIds.filter((id) => id !== currentProduct).slice(0, 12).join(',');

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

  const linkClass = 'font-medium text-gray-600 underline-offset-4 hover:text-gray-900 hover:underline';
  return (
    <ProductRail
      title="Recently viewed"
      products={shown}
      className="bg-[#f5f4f1]"
      actions={
        <>
          <button
            type="button"
            className={linkClass}
            onClick={() => {
              clear().then(
                () => toast.info(accountBacked ? 'Your recently viewed history was cleared.' : 'Your browsing history on this device was cleared.'),
                () => toast.error(FAILED),
              );
            }}
          >
            Clear history
          </button>
          <button
            type="button"
            className={linkClass}
            onClick={() => {
              turnOff().then(
                () => toast.info('Personalisation is off and your history was cleared.'),
                () => toast.error(FAILED),
              );
            }}
          >
            Turn off
          </button>
        </>
      }
    />
  );
}
