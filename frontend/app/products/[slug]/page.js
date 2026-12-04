import Link from 'next/link';
import { notFound } from 'next/navigation';
import ProductDetail, { Stars } from '@/components/ProductDetail';
import { ProductGrid } from '@/components/ProductSection';
import { categoryPath, currency, shortDate } from '@/lib/format';
import { ApiError, serverApi } from '@/lib/server-api';

async function loadProduct(slug) {
  try { return await serverApi(`/api/products/${encodeURIComponent(slug)}`); }
  catch (e) { if (e instanceof ApiError && e.status === 404) notFound(); throw e; }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { product } = await loadProduct(slug);
  return {
    title: product.name,
    description: product.description || undefined,
    openGraph: { title: product.name, images: product.images?.slice(0, 1) },
  };
}

const TRUST = [
  ['✦', 'Rooman Original', 'From Rooman Perfumes & Attar'],
  ['◈', 'Extrait de Parfum', 'A concentrated perfume'],
  ['⌖', 'Visit Our Store', 'Gorakhpur, Uttar Pradesh'],
];

const HOW_TO_APPLY = [
  ['01', 'Choose pulse points', 'Wrists, the base of the neck and behind the ears, where the skin is warmest.'],
  ['02', 'Spray from a distance', 'Hold the bottle 15–20 cm away and spray once or twice on each point.'],
  ['03', 'Let it settle', 'Do not rub your wrists together; let the fragrance dry down on its own.'],
];

const FAQS = [
  ['What is the difference between a perfume and an attar?', 'A perfume (like these Extrait de Parfum sprays) is a blend of fragrance oils in a spray. An attar is a concentrated fragrance oil applied directly to the skin with a roll-on or dabber.'],
  ['What does “Extrait de Parfum” mean?', 'It is the most concentrated type of perfume, so a small amount goes a long way. How long it lasts still depends on your skin, the weather and how much you apply.'],
  ['Can I try a fragrance before buying?', 'Yes. Visit the Rooman store in Gorakhpur, Uttar Pradesh, to experience any fragrance in person.'],
  ['How should I store my perfume?', 'Keep the cap closed and store the bottle in a cool, dry place away from direct sunlight and heat.'],
  ['How do I place an order?', 'Online ordering is coming soon. Until then, add fragrances to your bag to keep a list and visit the store in Gorakhpur.'],
];

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const [{ product: p, reviews = [], related = [] }, { products: all = [] }] = await Promise.all([
    loadProduct(slug),
    serverApi('/api/products?limit=40'),
  ]);
  const rating = reviews.length
    ? { average: Number((reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1)), count: reviews.length }
    : null;
  const breakdown = [5, 4, 3, 2, 1].map(star => ({ star, count: reviews.filter(r => r.rating === star).length }));
  const alsoLike = [...related, ...all.filter(x => x.id !== p.id && !related.some(r => r.id === x.id))].slice(0, 4);
  const size = p.variants?.[0]?.label || '50 ml';
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.description, image: p.images,
    offers: { '@type': 'Offer', priceCurrency: 'INR', price: p.price, availability: p.stock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' },
  };

  const breadcrumbs = (
    <nav className="breadcrumbs pd-breadcrumbs" aria-label="Breadcrumb">
      <Link href="/">Home</Link><span>/</span><Link href="/shop">Shop</Link>
      {p.category && <><span>/</span><Link href={categoryPath(p.category.slug)}>{p.category.name}</Link></>}
      <span>/</span><span>{p.name}</span>
    </nav>
  );

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <ProductDetail product={p} rating={rating} breadcrumbs={breadcrumbs} range={all}>

        <section className="pd-trust" aria-label="Why Rooman"><div className="container pd-trust-row">
          {TRUST.map(([icon, title, text]) => (
            <div className="pd-trust-item" key={title}><span>{icon}</span><div><strong>{title}</strong><small>{text}</small></div></div>
          ))}
        </div></section>

        <section className="pd-story"><div className="container pd-story-grid">
          <div className="pd-story-media">{p.images?.[0] && <img src={p.images[0]} alt="" loading="lazy" />}</div>
          <div className="pd-story-body">
            <p className="pd-eyebrow">The fragrance</p>
            <h2>About {p.name}</h2>
            <span className="pd-ornament" aria-hidden="true">✦</span>
            <p style={{ whiteSpace: 'pre-line' }}>{p.description || 'Rooman’s verified product information will appear here.'}</p>
            {p.notes?.length > 0 && (
              <div className="pd-notes">
                <span className="pd-label">Fragrance notes</span>
                <div>{p.notes.map(n => <span key={n} className="pd-note">{n}</span>)}</div>
              </div>
            )}
          </div>
        </div></section>

        <section className="pd-apply"><div className="container">
          <div className="pd-section-head"><p className="pd-eyebrow">The ritual</p><h2>How to Wear Your Perfume</h2></div>
          <div className="pd-apply-grid">
            {HOW_TO_APPLY.map(([n, title, text]) => (
              <article className="pd-apply-step" key={n}><span>{n}</span><h3>{title}</h3><p>{text}</p></article>
            ))}
          </div>
        </div></section>

        <section className="pd-reviews" id="reviews"><div className="container">
          <div className="pd-reviews-top">
            <div className="pd-reviews-title">
              <h2>Customer Reviews</h2>
              {rating && <div className="pd-reviews-meta"><Stars value={rating.average} size="lg" /><strong>{rating.average}</strong><span>{rating.count} {rating.count === 1 ? 'review' : 'reviews'}</span></div>}
            </div>
            {rating && (
              <div className="pd-bars">
                {breakdown.map(b => (
                  <div className="pd-bar" key={b.star}>
                    <span>{b.star} ★</span>
                    <i><b style={{ width: `${(b.count / reviews.length) * 100}%` }} /></i>
                    <span>{b.count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          {reviews.length ? (
            <div className="pd-review-wall">
              {reviews.map((r, i) => (
                <article className="pd-review" key={i}>
                  <div className="pd-review-top">
                    <span className="pd-avatar" aria-hidden="true">{r.name?.[0] || 'R'}</span>
                    <div><strong>{r.name}</strong><small>{shortDate(r.createdAt)}</small></div>
                  </div>
                  <Stars value={r.rating} />
                  {r.title && <h3>{r.title}</h3>}
                  <p>{r.body}</p>
                </article>
              ))}
            </div>
          ) : <p className="pd-empty">No reviews yet for this fragrance.</p>}
        </div></section>

        {alsoLike.length > 0 && (
          <section className="pd-related"><div className="container">
            <div className="pd-section-head"><p className="pd-eyebrow">More to discover</p><h2>You May Also Like</h2></div>
            <ProductGrid products={alsoLike} />
          </div></section>
        )}

        <section className="pd-more"><div className="container">
          <details className="pd-info-block" open>
            <summary><h2>Additional Information</h2><span aria-hidden="true">⌃</span></summary>
            <dl className="pd-info-grid">
              <div><dt>Price</dt><dd>MRP {currency(p.price)} <small>inclusive of all taxes</small></dd></div>
              <div><dt>Size</dt><dd>{size}</dd></div>
              <div><dt>Type</dt><dd>Extrait de Parfum (perfume spray)</dd></div>
              <div><dt>Collection</dt><dd>{p.category?.name || 'Rooman Perfumes'}</dd></div>
              <div><dt>Brand</dt><dd>Rooman Perfumes &amp; Attar</dd></div>
              <div><dt>Store</dt><dd>Gorakhpur, Uttar Pradesh, India</dd></div>
            </dl>
          </details>

          <div className="pd-faq">
            <div className="pd-faq-intro">
              <h2>Frequently Asked Questions</h2>
              <p>Have another question? Visit us at the Rooman store in Gorakhpur.</p>
              <Link className="pd-btn pd-btn-dark" href="/#visit">Find the store</Link>
            </div>
            <div className="pd-faq-list">
              {FAQS.map(([q, a]) => (
                <details className="pd-faq-item" key={q}>
                  <summary>{q}<span aria-hidden="true">+</span></summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </div></section>
      </ProductDetail>
    </>
  );
}
