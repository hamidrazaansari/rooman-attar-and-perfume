'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { isUnavailable, productPath } from '@/lib/format';
import { useStore } from './StoreProvider';
import { Icon, Price, ProductPlaceholder } from './ui';

export default function ProductCard({ product: p }) {
  const { wishlist, toggleWishlist, addCart } = useStore();
  const router = useRouter();
  const wished = wishlist.includes(p.id);
  const unavailable = isUnavailable(p);
  const href = productPath(p.slug);

  // A single size goes straight into the bag; several sizes open the product page to choose.
  const add = () => {
    if (p.variants?.length > 1) { router.push(href); return; }
    addCart(p, p.variants?.[0]?.id || '');
  };

  return (
    <article className="product-card pc">
      <div className="product-media pc-media">
        <Link href={href} aria-label={`View ${p.name}`}>
          {p.images?.[0] ? <img className="product-image" src={p.images[0]} alt={p.name} loading="lazy" /> : <ProductPlaceholder />}
        </Link>
        {p.stock === 0 ? <span className="pc-badge pc-badge-muted">Sold out</span> : p.featured ? <span className="pc-badge">✦ Signature</span> : null}
        <button className={`pc-wish ${wished ? 'active' : ''}`} onClick={() => toggleWishlist(p.id)} aria-label={`${wished ? 'Remove from' : 'Add to'} wishlist`}><Icon name="heart" /></button>
      </div>
      <div className="pc-body">
        <div className="pc-meta">
          <span>{p.category?.name || 'Rooman'}</span>
          {p.rating ? <span className="pc-rating"><b>★</b> {p.rating} <i>|</i> {p.reviewCount}</span> : null}
        </div>
        <Link className="pc-name" href={href}>{p.name}</Link>
        <div className="pc-price"><Price product={p} /></div>
        <button className="pc-add" disabled={unavailable} onClick={add}>
          {unavailable ? 'Currently unavailable' : p.variants?.length > 1 ? 'Choose a size' : <>Add to cart <Icon name="bag" /></>}
        </button>
      </div>
    </article>
  );
}
