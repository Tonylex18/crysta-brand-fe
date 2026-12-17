// import feature1 from '../assets/features/f1.png';
import feature2 from '../assets/features/f2.png';
import feature3 from '../assets/features/f3.png';
// import feature4 from '../assets/features/f4.png';
import feature5 from '../assets/features/f5.png';
import feature6 from '../assets/features/f6.png';
import type { FeaturesConfig } from '../content/types';

// Built-in icons and badge colours, used by position.
const DEFAULT_IMAGES = [feature2, feature3, feature5, feature6];
const BADGE_STYLES = [
  { bg: 'bg-green-100', text: 'text-green-700' },
  { bg: 'bg-blue-100', text: 'text-blue-700' },
  { bg: 'bg-purple-100', text: 'text-purple-700' },
  { bg: 'bg-emerald-100', text: 'text-emerald-700' },
];

const Features = ({ config }: { config: FeaturesConfig }) => {
  if (config.items.length === 0) return null;
  return (
    <section className="pt-10 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
          {config.items.map((feature, index) => {
            const style = BADGE_STYLES[index % BADGE_STYLES.length];
            return (
              <div
                key={`${index}-${feature.label}`}
                className="flex flex-col items-center justify-center bg-white rounded-xl shadow border p-6"
              >
                <img
                  src={feature.imageUrl || DEFAULT_IMAGES[index % DEFAULT_IMAGES.length]}
                  alt=""
                  className="w-20 h-20 object-contain mb-4"
                />
                <span className={`px-3 py-1 rounded font-semibold ${style.bg} ${style.text} text-base`}>{feature.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Features;
