import { Leaf, Recycle, Heart, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { BrandStoryConfig } from '../content/types';
import { isInternalLink } from '../content/context';

// Built-in image and icons, used when none are set (icons by position).
const DEFAULT_IMAGE = 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg';
const ICONS = [Leaf, Recycle, Heart, Shield];
const buttonClass = 'inline-block px-8 py-4 bg-gray-900 text-white font-semibold rounded-full hover:bg-gray-800 transition-colors';

export default function BrandStory({ config }: { config: BrandStoryConfig }) {
  return (
    <section id="about" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="relative">
            <div className="aspect-[4/5] rounded-2xl overflow-hidden">
              <img src={config.imageUrl || DEFAULT_IMAGE} alt="" className="w-full h-full object-cover" />
            </div>
          </div>

          <div className="space-y-8">
            <div>
              <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">{config.heading}</h2>
              {config.intro && <p className="text-xl text-gray-600 leading-relaxed">{config.intro}</p>}
            </div>

            <div className="space-y-6">
              {config.points.map((point, index) => {
                const Icon = ICONS[index % ICONS.length];
                return (
                  <div key={`${index}-${point.title}`} className="flex items-start space-x-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-[#00CFFF]/10 rounded-xl flex items-center justify-center">
                      <Icon className="w-6 h-6 text-[#00CFFF]" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">{point.title}</h3>
                      {point.description && <p className="text-gray-600 text-sm">{point.description}</p>}
                    </div>
                  </div>
                );
              })}
            </div>

            {config.ctaLabel && config.ctaLink &&
              (isInternalLink(config.ctaLink) ? (
                <Link to={config.ctaLink} className={buttonClass}>
                  {config.ctaLabel}
                </Link>
              ) : (
                <a href={config.ctaLink} className={buttonClass} rel="noopener noreferrer">
                  {config.ctaLabel}
                </a>
              ))}
          </div>
        </div>
      </div>
    </section>
  );
}
