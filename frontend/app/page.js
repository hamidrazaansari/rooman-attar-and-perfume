import Link from 'next/link';
import Hero from '@/components/Hero';
import HomeCollection from '@/components/HomeCollection';
import HomeIcon from '@/components/HomeIcons';
import ProductCarousel from '@/components/ProductCarousel';
import { EmptyState } from '@/components/ui';
import { categoryPath, productPath, withSearch } from '@/lib/format';
import { bottleForCategory } from '@/lib/bottles';
import { getSite, serverApi } from '@/lib/server-api';

export const metadata = { title: { absolute: 'ROOMAN PERFUMES — A Fragrance of Your Own' } };

const fetchProducts = filters => serverApi(`/api/products${withSearch({ limit: 12, ...filters })}`);
// Photo for a home category card when that category has no product photo yet.
const CATEGORY_PHOTO_FALLBACK = [[/attar/i, '/media/products/kalimaa.webp']];

const FEATURES = [
  ['drop', 'Extrait de Parfum', 'Concentrated perfumes'],
  ['attar', 'Perfumes & Attars', 'Under one roof'],
  ['tag', '3 Extraits at ₹1899', 'No code needed'],
  ['store', 'Visit Our Store', 'Gorakhpur, U.P.'],
];

const WHY = [
  ['drop', 'Extrait', 'Strength'],
  ['layers', 'Variety of', 'Fragrances'],
  ['attar', 'Perfumes', '& Attars'],
  ['gift', 'Gift-worthy', 'Bottles'],
  ['store', 'Try Before', 'You Buy'],
  ['sparkle', 'Rooted in', 'Gorakhpur'],
];

// Scalloped badge outline (like a stamped seal) for the "Why Rooman" row.
function scallop(lobes = 14, r = 46, depth = 5) {
  const pts = [];
  for (let i = 0; i < lobes; i++) {
    const a0 = (i / lobes) * Math.PI * 2, a1 = ((i + 0.5) / lobes) * Math.PI * 2, a2 = ((i + 1) / lobes) * Math.PI * 2;
    const p = (a, rad) => `${(50 + rad * Math.cos(a)).toFixed(2)} ${(50 + rad * Math.sin(a)).toFixed(2)}`;
    if (!i) pts.push(`M${p(a0, r - depth)}`);
    pts.push(`Q${p(a1, r + depth)} ${p(a2, r - depth)}`);
  }
  return `${pts.join(' ')}Z`;
}
const SEAL = scallop();

export default async function HomePage() {
  const [site, catalog, homeReviews] = await Promise.all([
    getSite(),
    fetchProducts({ sort: 'featured', limit: 40 }),
    serverApi('/api/reviews').then(r => r?.reviews || []).catch(() => []),
  ]);
  const products = catalog.products || [];
  const bestSellers = [...products].sort((a, b) => (b.sold - a.sold) || (b.rating || 0) - (a.rating || 0) || (b.reviewCount - a.reviewCount));
  const categories = site.categories || [];
  // "Shop by Category" shows four core collections (sprays and gift sets stay in the menu and shop).
  const homeCategories = categories.filter(c => !/spray|gift/i.test(`${c.slug} ${c.name}`)).slice(0, 4);
  const categoryPhotos = homeCategories.map(c =>
    products.find(p => p.category?.slug === c.slug && p.images?.length)?.images[0]
    || CATEGORY_PHOTO_FALLBACK.find(([re]) => re.test(c.slug))?.[1] || null);
  const s = site.store || {};
  const giftCategory = categories.find(c => /gift/i.test(`${c.slug} ${c.name}`));

  return (
    <div className="page-shell home">
      <Hero />

      <section className="home-features" aria-label="Why shop Rooman"><div className="container home-features-row">
        {FEATURES.map(([icon, title, text]) => (
          <div className="home-feature" key={title}><span className="home-feature-icon"><HomeIcon name={icon} /></span><div><strong>{title}</strong><small>{text}</small></div></div>
        ))}
      </div></section>

      <section className="home-section home-collection"><div className="container">
        <div className="home-heading"><p className="home-kicker">The Rooman Edit</p><h2>Our Collection</h2></div>
        {products.length
          ? <HomeCollection products={products} categories={categories} />
          : <EmptyState title="The collection is taking shape." description="Rooman’s fragrances will appear here soon." link="/shop" label="EXPLORE SHOP" />}
      </div></section>

      <section className="home-section luxe-categories" id="discover"><div className="container">
        <div className="home-heading"><p className="home-kicker">A World of Notes</p><h2>Shop By Category</h2></div>
        {homeCategories.length ? (
          <div className="lux-cat-grid">
            {/* Shared gold gradient (also used by the "Why Choose Rooman" seals) */}
            <svg className="lux-cat-defs" aria-hidden="true" focusable="false">
              <defs>
                <linearGradient id="archGold" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#8a6a2f" /><stop offset=".3" stopColor="#e2c27f" /><stop offset=".5" stopColor="#f6e3b4" />
                  <stop offset=".7" stopColor="#c39c55" /><stop offset="1" stopColor="#9b7a3a" />
                </linearGradient>
              </defs>
            </svg>
            {homeCategories.map((c, i) => (
              <Link key={c.slug} className="lux-cat reveal" href={categoryPath(c.slug)} aria-label={`Explore ${c.name}`}>
                <span className="lux-cat-corner lux-cat-corner-tl" aria-hidden="true" />
                <span className="lux-cat-corner lux-cat-corner-br" aria-hidden="true" />
                <span className="lux-cat-window">
                  <svg viewBox="0 0 240 300" aria-hidden="true">
                    <defs>
                      <clipPath id={`catArch${i}`}><path d="M14 300V128C14 78 74 56 120 10c46 46 106 68 106 118v172Z" /></clipPath>
                    </defs>
                    <path className="lux-cat-arch-outer" d="M4 300V124C4 70 66 46 120 0c54 46 116 70 116 124v176" />
                    <g clipPath={`url(#catArch${i})`}>
                      <rect className="lux-cat-arch-bg" x="0" y="0" width="240" height="300" />
                      <image className="lux-cat-img" href={categoryPhotos[i] || bottleForCategory(c, i)} x="14" y="10" width="212" height="290"
                        preserveAspectRatio={categoryPhotos[i] ? 'xMidYMid slice' : 'xMidYMax meet'} />
                    </g>
                    <path className="lux-cat-arch-inner" d="M14 300V128C14 78 74 56 120 10c46 46 106 68 106 118v172" />
                  </svg>
                </span>
                <span className="lux-cat-body">
                  <span className="lux-cat-index">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{c.name}</h3>
                  <span className="lux-cat-count">{c.productCount ? `${c.productCount} ${c.productCount === 1 ? 'fragrance' : 'fragrances'}` : 'Explore the range'}</span>
                  <span className="lux-cat-cta">Explore <span aria-hidden="true">→</span></span>
                </span>
              </Link>
            ))}
          </div>
        ) : <EmptyState title="Collections are being prepared." description="Rooman’s categories will appear here once the assortment is ready." link="/shop" label="VIEW SHOP" />}
      </div></section>

      {bestSellers.length > 0 && (
        <section className="home-section home-bestsellers"><div className="container">
          <div className="home-heading"><p className="home-kicker">Most Loved</p><h2>Explore Our Best Sellers</h2></div>
          <ProductCarousel products={bestSellers} arrows="top" label="Best sellers" />
          <div className="home-viewall-row"><Link href="/shop?sort=popular" className="home-viewall">View all fragrances →</Link></div>
        </div></section>
      )}

      <section className="home-section home-gift"><div className="container">
        <div className="lux-frame">
        <span className="lux-corner lux-corner-tl" aria-hidden="true" /><span className="lux-corner lux-corner-br" aria-hidden="true" />
        <Link className="gift-image-banner" href={giftCategory ? categoryPath(giftCategory.slug) : '/shop'}>
          <img
            src="/banners/gift-sets.webp"
            srcSet="/banners/gift-sets-800.webp 800w, /banners/gift-sets.webp 1376w"
            sizes="(max-width: 1400px) 100vw, 1400px"
            width={1376} height={768} loading="lazy"
            alt="A thoughtful gesture: The Art of Gifting, Perfected. Explore gift sets."
          />
        </Link>
        </div>
      </div></section>

      <section className="home-section home-story" id="our-story"><div className="container home-story-grid">
        <div className="home-story-copy">
          <span className="lux-corner lux-corner-tl" aria-hidden="true" /><span className="lux-corner lux-corner-br" aria-hidden="true" />
          <p className="home-kicker">A note from Gorakhpur</p>
          <h2>{s.storyHeading || 'More Than a Fragrance. A Legacy.'}</h2>
          <p>{s.story || 'Rooman Perfumes is a fragrance house in Gorakhpur, Uttar Pradesh.'}</p>
          <p>From concentrated Extrait de Parfum sprays to traditional attars, every bottle on our shelves is chosen to be worn, remembered and shared.</p>
          <div className="home-story-sign"><span>Rooman Perfumes &amp; Attars</span><small>Gorakhpur · Uttar Pradesh</small></div>
          <Link className="home-btn" href="/shop">Discover Rooman</Link>
        </div>
        <div className="home-story-art">
          <svg viewBox="0 0 400 500" aria-hidden="true">
            <defs>
              <clipPath id="storyArch"><path d="M20 490V190C20 120 110 96 200 18c90 78 180 102 180 172v300Z" /></clipPath>
              <linearGradient id="storyGold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#8a6a2f" /><stop offset=".35" stopColor="#efd59a" /><stop offset=".6" stopColor="#c39c55" /><stop offset="1" stopColor="#8f7036" />
              </linearGradient>
            </defs>
            <path d="M6 496V186C6 108 104 82 200 2c96 80 194 106 194 184v310Z" fill="none" stroke="url(#storyGold)" strokeWidth="5" />
            <image href="/story/rooman-store-wall.webp" x="20" y="18" width="360" height="472" preserveAspectRatio="xMidYMid slice" clipPath="url(#storyArch)" />
            <path d="M20 490V190C20 120 110 96 200 18c90 78 180 102 180 172v300Z" fill="none" stroke="url(#storyGold)" strokeWidth="2" />
          </svg>
        </div>
      </div></section>

      <section className="home-why" aria-label="Why choose Rooman"><div className="container">
        <div className="home-heading"><p className="home-kicker">The Rooman Promise</p><h2>Why Choose Rooman?</h2></div>
        <div className="why-grid">
          {WHY.map(([icon, a, b]) => (
            <div className="why-item" key={a + b}>
              <span className="why-seal">
                <svg viewBox="0 0 100 100" aria-hidden="true"><path d={SEAL} /></svg>
                <HomeIcon name={icon} />
              </span>
              <span className="why-label">{a}<br />{b}</span>
            </div>
          ))}
        </div>
      </div></section>

      {homeReviews.length > 0 && (
        <section className="home-section home-reviews"><div className="container">
          <div className="home-heading"><p className="home-kicker">Testimonials</p><h2>Loved by Our Customers</h2></div>
          <div className="home-review-grid">
            {homeReviews.slice(0, 3).map((r, i) => (
              <article className="home-review" key={i}>
                <span className="lux-corner lux-corner-tl" aria-hidden="true" /><span className="lux-corner lux-corner-br" aria-hidden="true" />
                <span className="home-review-quote" aria-hidden="true">“</span>
                <div className="home-review-stars" aria-label={`${r.rating} out of 5 stars`}>{'★'.repeat(r.rating)}<span>{'★'.repeat(5 - r.rating)}</span></div>
                <p>{r.body}</p>
                <div className="home-review-author">
                  <span className="home-review-avatar" aria-hidden="true">{r.name?.[0]}</span>
                  <div><strong>{r.name}</strong><Link href={productPath(r.product.slug)}>{r.product.name}</Link></div>
                </div>
              </article>
            ))}
          </div>
        </div></section>
      )}

      <section className="home-visit" id="visit"><div className="container"><div className="home-visit-inner">
        <span className="lux-corner lux-corner-tl" aria-hidden="true" /><span className="lux-corner lux-corner-br" aria-hidden="true" />
        <div>
          <p className="home-kicker">Find us in Gorakhpur</p>
          <h2>Visit Rooman Perfumes</h2>
          <p>Experience every perfume and attar in person at our store.</p>
        </div>
        <div className="home-visit-facts">
          <div><small>Location</small><strong>{s.location || 'Gorakhpur, Uttar Pradesh, India'}</strong></div>
          {s.address && <div><small>Address</small><strong>{s.address}</strong></div>}
          {s.hours && <div><small>Store hours</small><strong>{s.hours}</strong></div>}
          {s.phone && <a className="home-btn" href={`tel:${s.phone}`}>Call the store</a>}
          {s.mapsUrl && <a className="home-btn" href={s.mapsUrl} target="_blank" rel="noreferrer">Open maps ↗</a>}
          <Link className="home-btn home-btn-outline" href="/shop">Shop online</Link>
        </div>
      </div></div></section>
    </div>
  );
}
