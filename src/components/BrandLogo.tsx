import builtInLogo from '../assets/brand/logo-horizontal.svg';
import { useSiteContent } from '../content/context';

/**
 * The store logo. Uses the logo uploaded in the admin (Content > Site settings) when there is
 * one, otherwise the built-in file in src/assets/brand. Size it with a height class, e.g. "h-10".
 */
export default function BrandLogo({ className = '' }: { className?: string }) {
  const { store } = useSiteContent().settings;
  return (
    <img
      src={store.logoUrl || builtInLogo}
      alt={store.name || 'enewa_collection'}
      className={`block w-auto max-w-none object-contain ${className}`}
    />
  );
}
