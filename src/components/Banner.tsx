import { Link } from 'react-router-dom';
import bannerImg from '../assets/banner/b1.jpg';
import type { BannerConfig } from '../content/types';
import { isInternalLink } from '../content/context';

const buttonClass = 'px-6 py-2 bg-white text-black font-semibold rounded shadow hover:bg-gray-100 transition';

const Banner = ({ config }: { config: BannerConfig }) => {
  return (
    <section className="relative w-full h-[300px] md:h-[350px] flex items-center justify-center overflow-hidden">
      <img src={config.imageUrl || bannerImg} alt="" className="absolute inset-0 w-full h-full object-cover z-0" />
      <div className="absolute inset-0 bg-black/70 z-10" />
      <div className="relative z-20 flex flex-col items-center justify-center w-full h-full px-4 text-center">
        {config.eyebrow && <p className="text-white text-lg md:text-xl mb-2 font-medium">{config.eyebrow}</p>}
        <h2 className="text-white text-2xl md:text-4xl font-bold mb-4">
          {config.heading}
          {config.highlight && <span className="text-red-600"> {config.highlight}</span>}
        </h2>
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
    </section>
  );
};

export default Banner;
