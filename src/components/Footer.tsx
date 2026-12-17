import type { ComponentType } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Mail, MessageCircle, Music2, Phone, Twitter, Youtube } from 'lucide-react';
import { useNewsletterSignup } from '../utils/useNewsletterSignup';
import BrandLogo from './BrandLogo';
import { resetConsent } from '../personalisation/storage';
import { useAuth } from '../contexts/AuthContext';
import { isInternalLink, useSiteContent, withYear } from '../content/context';
import type { SiteSettings } from '../content/types';

type Platform = SiteSettings['social']['links'][number]['platform'];

const SOCIAL: Record<Platform, { label: string; Icon: ComponentType<{ className?: string }> }> = {
  facebook: { label: 'Facebook', Icon: Facebook },
  instagram: { label: 'Instagram', Icon: Instagram },
  x: { label: 'X (Twitter)', Icon: Twitter },
  tiktok: { label: 'TikTok', Icon: Music2 },
  youtube: { label: 'YouTube', Icon: Youtube },
  whatsapp: { label: 'WhatsApp', Icon: MessageCircle },
};

/** wa.me link for a +234… number. */
const whatsappLink = (phone: string) => `https://wa.me/${phone.replace(/[^0-9]/g, '')}`;

const linkClass = 'hover:text-[#00CFFF] transition-colors';

export default function Footer() {
  const newsletter = useNewsletterSignup();
  const { footer, social, contact } = useSiteContent().settings;
  const { user } = useAuth();

  return (
    <footer className="bg-white text-gray-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          <div>
            <Link to="/" className="mb-5 inline-block" aria-label="Go to homepage">
              <BrandLogo className="h-14" />
            </Link>
            {footer.blurb && <p className="text-gray-400 mb-6">{footer.blurb}</p>}
            {(contact.email || contact.phone || contact.whatsapp) && (
              <ul className="mb-6 space-y-2 text-sm text-gray-400">
                {contact.email && (
                  <li>
                    <a href={`mailto:${contact.email}`} className={`inline-flex items-center gap-2 ${linkClass}`}>
                      <Mail className="h-4 w-4" /> {contact.email}
                    </a>
                  </li>
                )}
                {contact.phone && (
                  <li>
                    <a href={`tel:${contact.phone}`} className={`inline-flex items-center gap-2 ${linkClass}`}>
                      <Phone className="h-4 w-4" /> {contact.phone}
                    </a>
                  </li>
                )}
                {contact.whatsapp && (
                  <li>
                    <a href={whatsappLink(contact.whatsapp)} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-2 ${linkClass}`}>
                      <MessageCircle className="h-4 w-4" /> WhatsApp {contact.whatsapp}
                    </a>
                  </li>
                )}
              </ul>
            )}
            {social.links.length > 0 && (
              <div className="flex space-x-4">
                {social.links.map(({ platform, url }, index) => {
                  const { label, Icon } = SOCIAL[platform] ?? SOCIAL.instagram;
                  return (
                    <a
                      key={`${index}-${platform}`}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="w-10 h-10 bg-gray-800 text-white rounded-full flex items-center justify-center hover:bg-[#00CFFF] transition-colors"
                    >
                      <Icon className="w-5 h-5" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {footer.columns.map((column, columnIndex) => (
            <div key={`${columnIndex}-${column.title}`}>
              <h4 className="font-semibold mb-4">{column.title}</h4>
              <ul className="space-y-2 text-gray-400">
                {column.links.map((item, linkIndex) => (
                  <li key={`${linkIndex}-${item.label}`}>
                    {item.url && isInternalLink(item.url) ? (
                      <Link to={item.url} className={linkClass}>
                        {item.label}
                      </Link>
                    ) : item.url ? (
                      <a href={item.url} className={linkClass} rel="noopener noreferrer">
                        {item.label}
                      </a>
                    ) : (
                      <span>{item.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            {footer.newsletterHeading && <h4 className="font-semibold mb-4">{footer.newsletterHeading}</h4>}
            {footer.newsletterText && <p className="text-gray-400 mb-4">{footer.newsletterText}</p>}
            <form onSubmit={newsletter.submit} className="space-y-3">
              <div className="relative">
                <input
                  type="email"
                  value={newsletter.email}
                  onChange={(e) => newsletter.setEmail(e.target.value)}
                  placeholder="Enter your email"
                  aria-label="Email address"
                  required
                  className="w-full px-4 py-3 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00CFFF] placeholder-gray-500"
                />
                <button
                  type="submit"
                  aria-label={newsletter.submitting ? 'Subscribing' : 'Subscribe'}
                  disabled={!newsletter.canSubmit}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-[#00CFFF] rounded-lg flex items-center justify-center hover:bg-[#00CFFF]/90 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Mail className="w-4 h-4" />
                </button>
              </div>
              {newsletter.captchaWidget}
            </form>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 text-center text-gray-400 text-sm">
          {footer.copyright && <p>{withYear(footer.copyright)}</p>}
          {/* Signed in, the choice lives on the account (dashboard); guests get the notice again. */}
          {user ? (
            <Link to="/dashboard?section=privacy" className={`mt-2 inline-block underline-offset-4 hover:underline ${linkClass}`}>
              Privacy choices
            </Link>
          ) : (
            <button type="button" onClick={resetConsent} className={`mt-2 underline-offset-4 hover:underline ${linkClass}`}>
              Privacy choices
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
