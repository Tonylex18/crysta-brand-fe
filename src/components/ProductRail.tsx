import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  getProductCompareAtPrice,
  getProductDisplayPrice,
  isProductOnSale,
  resolveImageUrl,
  type Product,
} from '../pages/lib/api';

const formatNaira = (value: number) => `₦${value.toFixed(2)}`;

type Props = {
  title: string;
  eyebrow?: string;
  products: Product[];
  /** Shown at the right of the heading (e.g. "Clear history"). */
  actions?: ReactNode;
  className?: string;
};

/**
 * A horizontally scrolling row of compact product cards. Prices are the server's display
 * prices (the same flash-sale pricing checkout uses); nothing is recalculated here.
 */
export default function ProductRail({ title, eyebrow, products, actions, className = '' }: Props) {
  if (products.length === 0) return null;

  return (
    <section className={`py-10 ${className}`} aria-label={title}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            {eyebrow && <p className="text-xs uppercase tracking-[0.3em] text-gray-500">{eyebrow}</p>}
            <h2 className="text-2xl font-semibold text-gray-900">{title}</h2>
          </div>
          {actions && <div className="flex items-center gap-4 text-sm">{actions}</div>}
        </div>
        <ul className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-3">
          {products.map((product) => {
            const id = String(product.id || product._id || '');
            const onSale = isProductOnSale(product);
            return (
              <li key={id} className="w-40 shrink-0 snap-start sm:w-48">
                <Link to={`/product/${id}`} className="group block rounded-2xl bg-white p-3 shadow-sm transition hover:shadow-md">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-xl">
                    {product.image_url && (
                      <img
                        src={resolveImageUrl(product.image_url)}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                    {onSale && (
                      <span className="absolute left-2 top-2 z-10 rounded-full bg-[#991b1b] px-2 py-0.5 text-[11px] font-semibold text-white">Sale</span>
                    )}
                  </div>
                  <h3 className="mt-3 line-clamp-2 text-sm font-medium text-gray-900">{product.name}</h3>
                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {formatNaira(getProductDisplayPrice(product))}
                    {onSale && (
                      <span className="ml-2 text-xs font-normal text-gray-400 line-through">
                        {formatNaira(getProductCompareAtPrice(product) || 0)}
                      </span>
                    )}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
