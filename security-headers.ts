import type { Plugin } from 'vite';

// Security headers for the storefront. One source of truth: served by `vite preview` and written to
// dist/_headers on build (Netlify / Cloudflare Pages format). Copy the same values into any other host.
//
// Allowed third parties, and why:
// - Our API (VITE_BACKEND_URL): data, auth and product images.
// - Paystack: inline checkout script and iframe. Checkout today is a full-page redirect to Paystack,
//   which CSP doesn't restrict; these entries keep the inline popup working too.
// - Cloudflare Turnstile: captcha on signup, OTP resend, contact and newsletter.
// - Unsplash / Pexels: a few static images on the home page.
// - Cloudinary: product and category images uploaded through the admin.
const PAYSTACK_SCRIPT = 'https://js.paystack.co';
const PAYSTACK_CHECKOUT = 'https://checkout.paystack.com';
const TURNSTILE = 'https://challenges.cloudflare.com';
const CLOUDINARY_IMAGES = 'https://res.cloudinary.com';
const STATIC_IMAGE_HOSTS = ['https://images.unsplash.com', 'https://images.pexels.com'];

type Env = Record<string, string | undefined>;

// scheme://host[:port] of a URL, or undefined. (No URL global here: this runs under the node tsconfig.)
const toOrigin = (value?: string) => value?.trim().match(/^(https?:\/\/[^/?#\s]+)/i)?.[1]?.toLowerCase();

const list = (value?: string) =>
  (value || '')
    .split(',')
    .map((entry) => toOrigin(entry.trim()))
    .filter((entry): entry is string => Boolean(entry));

export const buildSecurityHeaders = (env: Env): Record<string, string> => {
  const api = toOrigin(env.VITE_BACKEND_URL);
  // Extra image hosts, e.g. if images are ever served from a CDN or another API hostname.
  const extraImages = list(env.VITE_CSP_IMG_ORIGINS);
  const unique = (values: (string | undefined)[]) => Array.from(new Set(values.filter(Boolean)));

  const directives: Record<string, (string | undefined)[]> = {
    'default-src': ["'self'"],
    'script-src': ["'self'", PAYSTACK_SCRIPT, TURNSTILE],
    // Inline styles only (React/animation style attributes, toast styles). No inline scripts.
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'data:', 'blob:', api, CLOUDINARY_IMAGES, ...STATIC_IMAGE_HOSTS, ...extraImages],
    'font-src': ["'self'", 'data:'],
    'connect-src': ["'self'", api],
    'frame-src': [PAYSTACK_CHECKOUT, TURNSTILE],
    'frame-ancestors': ["'none'"],
    'form-action': ["'self'"],
    'base-uri': ["'self'"],
    'object-src': ["'none'"],
  };

  const csp = Object.entries(directives)
    .map(([name, values]) => `${name} ${unique(values).join(' ')}`)
    .join('; ');

  return {
    'Content-Security-Policy': csp,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    // For browsers that predate frame-ancestors.
    'X-Frame-Options': 'DENY',
  };
};

/**
 * Serves the headers from `vite preview` and writes dist/_headers. Not applied to `vite dev`:
 * its hot-reload runtime needs inline scripts, which the policy forbids.
 */
export const securityHeaders = (env: Env): Plugin => {
  const headers = buildSecurityHeaders(env);
  return {
    name: 'crysta-security-headers',
    configurePreviewServer(server) {
      server.middlewares.use((_req, res, next) => {
        for (const [name, value] of Object.entries(headers)) res.setHeader(name, value);
        next();
      });
    },
    generateBundle() {
      const lines = Object.entries(headers).map(([name, value]) => `  ${name}: ${value}`);
      this.emitFile({ type: 'asset', fileName: '_headers', source: ['/*', ...lines, ''].join('\n') });
    },
  };
};
