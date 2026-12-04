import Link from 'next/link';

// Homepage hero: the current campaign banner (public/banners). The whole banner links to the shop.
const BANNER = {
  href: '/shop',
  alt: 'Get 3 Rooman Extraits at ₹1899. No code needed. Limited time only.',
  large: '/banners/offer-3-extraits-wide.webp',
  small: '/banners/offer-3-extraits-wide-800.webp',
  width: 1600,
  height: 731,
};

export default function Hero() {
  return (
    <section className="hero-banner" aria-label="Current offer">
      <Link href={BANNER.href} className="hero-banner-link">
        <img
          src={BANNER.large}
          srcSet={`${BANNER.small} 800w, ${BANNER.large} 1600w`}
          sizes="100vw"
          width={BANNER.width}
          height={BANNER.height}
          alt={BANNER.alt}
          fetchPriority="high"
        />
      </Link>
    </section>
  );
}
