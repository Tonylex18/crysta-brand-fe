import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import image1 from '../assets/products/f1.jpg';
import image2 from '../assets/products/f2.jpg';
import image3 from '../assets/products/f7.jpg';
import image4 from '../assets/products/n4.jpg';
import type { CollectionsConfig } from '../content/types';
import { isInternalLink } from '../content/context';

// Built-in images, used for collections without an uploaded image (by position).
const DEFAULT_IMAGES = [image1, image2, image3, image4];
const buttonClass = 'w-fit px-4 py-2 rounded-full border text-black font-semibold hover:bg-gray-200 transition-all flex items-center gap-2';

export default function Collections({ config }: { config: CollectionsConfig }) {
  if (config.items.length === 0 && !config.heading) return null;

  return (
    <section id="collections" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          {config.heading && <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">{config.heading}</h2>}
          {config.intro && <p className="text-xl text-gray-600 max-w-2xl mx-auto">{config.intro}</p>}
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {config.items.map((collection, index) => (
            <motion.div
              key={`${index}-${collection.name}`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group rounded-2xl transition-all"
            >
              <div className="relative aspect-square rounded-2xl overflow-hidden mb-4 flex items-center justify-center">
                <img
                  src={collection.imageUrl || DEFAULT_IMAGES[index % DEFAULT_IMAGES.length]}
                  alt={collection.name}
                  className="w-full h-full object-contain transition-transform duration-500"
                />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1 text-lg">{collection.name}</h3>
              {collection.description && <p className="text-gray-500 text-sm mb-4">{collection.description}</p>}
              {collection.link &&
                (isInternalLink(collection.link) ? (
                  <Link to={collection.link} className={buttonClass}>
                    Shop Now
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <a href={collection.link} className={buttonClass} rel="noopener noreferrer">
                    Shop Now
                    <ArrowRight className="w-4 h-4" />
                  </a>
                ))}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
