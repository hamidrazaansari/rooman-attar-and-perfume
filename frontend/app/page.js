import Link from 'next/link';
import Hero from '@/components/Hero';
import NewsletterForm from '@/components/NewsletterForm';
import ProductSection from '@/components/ProductSection';
import { EmptyState } from '@/components/ui';
import { categoryPath, withSearch } from '@/lib/format';
import { bottleForCategory } from '@/lib/bottles';
import { getSite, serverApi } from '@/lib/server-api';

export const metadata = { title: { absolute: 'ROOMAN PERFUMES — A Fragrance of Your Own' } };

const fetchProducts = filters => serverApi(`/api/products${withSearch({ limit: 12, ...filters })}`);
const NUMERALS = ['I', 'II', 'III', 'IV'];
// Photo for a home category card when that category has no product photo yet.
const CATEGORY_PHOTO_FALLBACK = [[/attar/i, '/media/products/kalimaa.webp']];

export default async function HomePage() {
  const [site, best, signature, newest, homeReviews] = await Promise.all([
    getSite(),
    fetchProducts({ sort: 'popular', bestSellers: 'true', limit: 4 }),
    fetchProducts({ sort: 'featured', limit: 4 }),
    fetchProducts({ sort: 'newest', limit: 4 }),
    serverApi('/api/reviews').then(r => r?.reviews || []).catch(() => []),
  ]);
  const hasBest = best.products.length > 0;
  const featured = hasBest ? best : signature;
  const categories = site.categories || [];
  // The home "Find Your Fragrance" row shows four core collections (sprays and gift sets stay in the menu and shop).
  const homeCategories = categories.filter(c => !/spray|gift/i.test(`${c.slug} ${c.name}`)).slice(0, 4);
  // Real bottle photo per category: the first featured product with an image (falls back to the illustrated bottle).
  const photoRequests = new Map();
  const photoFor = c => {
    if (!photoRequests.has(c.slug)) photoRequests.set(c.slug, fetchProducts({ category: c.slug, sort: 'featured', limit: 6 })
      .then(r => (r?.products || []).find(p => p.images?.length)?.images[0] || CATEGORY_PHOTO_FALLBACK.find(([re]) => re.test(c.slug))?.[1] || null)
      .catch(() => null));
    return photoRequests.get(c.slug);
  };
  const s = site.store || {};
  const giftCategory = categories.find(c => /gift/i.test(`${c.slug} ${c.name}`));
  const collections = [
    ['Premium Attars', categories.find(c => /attar/i.test(c.name)), 'A closer look at Rooman’s attar collection.'],
    ['Arabic Fragrances', categories.find(c => /arabic/i.test(c.name)), 'Explore fragrances from the Arabic tradition.'],
    ['Luxury Perfume Sprays', categories.find(c => /spray|perfume/i.test(`${c.slug} ${c.name}`)), 'Find your next everyday or occasion fragrance.'],
    ['Oud Collection', categories.find(c => /oud/i.test(c.name)), 'Explore the depth of oud.'],
  ].filter(([, c]) => c);
  const swatches = ['ع', '✧', 'R', 'O'];
  const [categoryPhotos, collectionPhotos] = await Promise.all([
    Promise.all(homeCategories.map(photoFor)),
    Promise.all(collections.map(([, c]) => photoFor(c))),
  ]);

  return (
    <div className="page-shell">
      <Hero />

      <section className="section luxe-categories" id="discover">
        <div className="container">
          <div className="section-heading section-title-center"><div>
            <p className="eyebrow">A WORLD OF NOTES</p><h2>Find Your Fragrance</h2>
            <p>Every collection has its own character. Start with the notes that draw you in.</p>
          </div></div>
          {homeCategories.length ? (
            <div className="classic-cat-grid">
              {homeCategories.map((c, i) => (
                <Link key={c.slug} className="classic-cat reveal" href={categoryPath(c.slug)} aria-label={`Explore ${c.name}`}>
                  <span className="classic-cat-frame" aria-hidden="true" />
                  <span className="classic-cat-numeral" aria-hidden="true">{NUMERALS[i]}</span>
                  {categoryPhotos[i]
                    ? <span className="classic-cat-media is-photo"><img src={categoryPhotos[i]} alt="" loading="lazy" /></span>
                    : <span className="classic-cat-media"><img src={bottleForCategory(c, i)} alt="" loading="lazy" /></span>}
                  <span className="classic-cat-ornament" aria-hidden="true">✦</span>
                  <h3>{c.name}</h3>
                  <span className="classic-cat-count">{c.productCount ? `${c.productCount} ${c.productCount === 1 ? 'fragrance' : 'fragrances'}` : 'Explore the range'}</span>
                  <span className="classic-cat-cta">Discover</span>
                </Link>
              ))}
            </div>
          ) : <EmptyState title="Collections are being prepared." description="Rooman’s categories will appear here once the assortment is ready." link="/shop" label="VIEW SHOP" />}
        </div>
      </section>

      <ProductSection id="best-sellers" center
        title={hasBest ? 'Best Sellers' : 'The Signature Collection'}
        kicker={hasBest ? 'FAVOURED FRAGRANCES' : 'THE ROOMAN EDIT'}
        products={featured.products} link={hasBest ? '/shop?sort=popular' : '/shop'}
        empty="Verified products from Rooman’s catalogue will appear here once the collection is added." emptyLink="SHOP ALL" />

      <section className="section-tight"><div className="container">
        <Link className="gift-image-banner" href={giftCategory ? categoryPath(giftCategory.slug) : '/shop'}>
          <img
            src="/banners/gift-sets.webp"
            srcSet="/banners/gift-sets-800.webp 800w, /banners/gift-sets.webp 1376w"
            sizes="(max-width: 1400px) 100vw, 1400px"
            width={1376} height={768} loading="lazy"
            alt="A thoughtful gesture: The Art of Gifting, Perfected. Explore gift sets."
          />
        </Link>
      </div></section>

      <section className="section luxe-collections"><div className="container">
        <div className="section-heading section-title-center"><div><p className="eyebrow">DISCOVER SOMETHING DISTINCTIVE</p><h2>Explore the Collections</h2></div></div>
        <div className="collection-grid">
          {collections.map(([name, c, desc], i) => (
            <Link key={name} className="collection-tile" href={categoryPath(c.slug)}>
              <span className="collection-tile-media" aria-hidden="true">
                {collectionPhotos[i] ? <img src={collectionPhotos[i]} alt="" loading="lazy" /> : <span className="collection-tile-mark">{swatches[i]}</span>}
              </span>
              <span className="collection-tile-copy">
                <span className="collection-tile-index">{String(i + 1).padStart(2, '0')}</span>
                <h3>{name}</h3>
                <p>{desc}</p>
                <span className="collection-tile-cta">Explore <span aria-hidden="true">→</span></span>
              </span>
            </Link>
          ))}
        </div>
      </div></section>

      <ProductSection id="new-arrivals" tight title="New Arrivals" kicker="JUST ADDED TO ROOMAN" products={newest.products}
        link="/shop?sort=newest" empty="Newly added products will appear here as soon as they are part of Rooman’s verified catalogue." emptyLink="EXPLORE SHOP" />

      <section className="section" id="our-story"><div className="container story-layout">
        <div className="story-art" aria-hidden="true">
          <span className="story-photo" style={{ backgroundImage: "url('/story/rooman-store-wall.webp')" }} />
          <span className="story-arch" /><span className="story-sun" /><span className="story-stem" /><span className="story-monogram">R</span>
        </div>
        <div className="story-copy">
          <p className="eyebrow">A NOTE FROM GORAKHPUR</p>
          <h2>{s.storyHeading || 'More Than a Fragrance. A Legacy.'}</h2>
          <p>{s.story || 'Rooman Perfumes is a fragrance business in Gorakhpur, Uttar Pradesh. The story belongs to Rooman; verified details about its journey will be added in its own words.'}</p>
          <Link className="text-link" href="/shop">DISCOVER ROOMAN <span className="arrow">→</span></Link>
        </div>
      </div></section>

      <section className="section-tight luxe-values"><div className="container">
        <div className="section-heading section-title-center"><div>
          <p className="eyebrow">THE ROOMAN DIFFERENCE</p><h2>A Fragrance House in Gorakhpur</h2>
          <p>Discover Rooman’s world of perfumes and attars, with a local address in Gorakhpur.</p>
        </div></div>
        <div className="values-grid">
          <article className="value-card"><span className="value-number">01</span><h3>Rooted in Gorakhpur</h3><p>Find Rooman Perfumes in Gorakhpur, Uttar Pradesh.</p></article>
          <article className="value-card"><span className="value-number">02</span><h3>Perfumes &amp; Attars</h3><p>Explore the fragrance categories Rooman is known for.</p></article>
          <article className="value-card"><span className="value-number">03</span><h3>A Story in the Making</h3><p>Rooman’s own story belongs here, told with verified details.</p></article>
        </div>
      </div></section>

      <section className="section-tight"><div className="container">
        <div className="section-heading section-title-center"><div><p className="eyebrow">NOTES FROM OUR CUSTOMERS</p><h2>Customer Reviews</h2></div></div>
        <div id="reviews-home">
          {homeReviews.length ? (
            <div className="review-grid">
              {homeReviews.slice(0, 3).map((r, i) => (
                <article className="review-card" key={i}>
                  <div className="review-stars" aria-label={`${r.rating} out of 5 stars`}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
                  <blockquote>“{r.body}”</blockquote>
                  <div className="review-author">{r.name} · <Link href={`/products/${r.product.slug}`}>{r.product.name}</Link></div>
                </article>
              ))}
            </div>
          ) : <EmptyState title="Every review should be real." description="Customer reviews will appear here after they have been submitted and approved." link="" />}
        </div>
      </div></section>

      <section className="section visit-section" id="visit"><div className="container visit-grid">
        <div className="visit-heading">
          <p className="eyebrow">FIND US IN GORAKHPUR</p><h2>Visit Rooman Perfumes</h2>
          <p>Come say hello in person. Confirmed store details are shown below.</p>
        </div>
        <div className="visit-card">
          <div className="visit-fact"><span className="visit-label">LOCATION</span><span className="visit-value">{s.location || 'Gorakhpur, Uttar Pradesh, India'}</span></div>
          {s.address && <div className="visit-fact"><span className="visit-label">ADDRESS</span><span className="visit-value">{s.address}</span></div>}
          {s.hours && <div className="visit-fact"><span className="visit-label">STORE HOURS</span><span className="visit-value">{s.hours}</span></div>}
          {s.phone && <div className="visit-actions"><a className="button button-outline button-small" href={`tel:${s.phone}`}>CALL THE STORE</a></div>}
          {s.mapsUrl && <div className="visit-actions"><a className="button button-outline button-small" href={s.mapsUrl} target="_blank" rel="noreferrer">OPEN MAPS ↗</a></div>}
          {!s.address && !s.hours && !s.phone && !s.mapsUrl && <p className="form-hint">A street address, contact number and store hours will be added when confirmed by Rooman.</p>}
        </div>
      </div></section>

      <section className="section newsletter"><div className="container newsletter-inner">
        <div><p className="eyebrow">A LETTER FROM ROOMAN</p><h2>Notes Worth Sharing.</h2><p>Subscribe for updates from Rooman Perfumes.</p></div>
        <NewsletterForm />
      </div></section>
    </div>
  );
}
