import Link from 'next/link';
import { notFound } from 'next/navigation';
import ProductDetail from '@/components/ProductDetail';
import { ProductGrid } from '@/components/ProductSection';
import { EmptyState } from '@/components/ui';
import { categoryPath, shortDate } from '@/lib/format';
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

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const { product: p, reviews = [], related = [] } = await loadProduct(slug);
  const rating = reviews.length
    ? { average: Number((reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1)), count: reviews.length }
    : null;
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.description, image: p.images,
    offers: { '@type': 'Offer', priceCurrency: 'INR', price: p.price, availability: p.stock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' },
  };

  const breadcrumbs = (
    <div className="breadcrumbs">
      <Link href="/">Home</Link><span>›</span><Link href="/shop">Shop</Link>
      {p.category && <><span>›</span><Link href={categoryPath(p.category.slug)}>{p.category.name}</Link></>}
      <span>›</span><span>{p.name}</span>
    </div>
  );

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <ProductDetail product={p} rating={rating} breadcrumbs={breadcrumbs}>
        <div className="product-description-full">
          <p className="eyebrow">PRODUCT DETAILS</p>
          <h2>{p.name}</h2>
          {p.notes?.length > 0 && <>
            <span className="detail-label">Fragrance notes</span>
            <div className="product-notes">{p.notes.map(n => <span key={n} className="note-pill">{n}</span>)}</div>
          </>}
          <div className="product-detail-description" style={{ whiteSpace: 'pre-line' }}>{p.description || 'Rooman’s verified product information will appear here.'}</div>
        </div>
        <section className="section-tight">
          <div className="section-heading"><div><p className="eyebrow">VERIFIED CUSTOMER NOTES</p><h2>Customer Reviews</h2></div></div>
          {reviews.length ? (
            <div className="review-grid">
              {reviews.map((r, i) => (
                <article className="review-card" key={i}>
                  <div className="review-stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
                  <blockquote>{r.body}</blockquote>
                  <span className="review-author">{r.name} · {shortDate(r.createdAt)}</span>
                </article>
              ))}
            </div>
          ) : <EmptyState title="No customer reviews yet." description="Reviews from delivered purchases will appear here after moderation." link="" />}
        </section>
        {related.length > 0 && (
          <section className="section-tight">
            <div className="section-heading"><div><p className="eyebrow">MORE TO DISCOVER</p><h2>Related Fragrances</h2></div></div>
            <ProductGrid products={related} />
          </section>
        )}
      </ProductDetail>
    </>
  );
}
