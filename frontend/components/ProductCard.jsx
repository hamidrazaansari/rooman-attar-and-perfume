'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { currency, isUnavailable, productPath } from '@/lib/format';
import { useStore } from './StoreProvider';
import { Icon, Price, ProductPlaceholder } from './ui';

function QuickView({ product: p }) {
  const { addCart, closeModal } = useStore();
  const router = useRouter();
  const add = () => {
    if (p.variants?.length) { closeModal(); router.push(productPath(p.slug)); return; }
    addCart(p);
  };
  return (
    <div className="quick-view-layout">
      <div className="quick-image">{p.images?.[0] ? <img src={p.images[0]} alt={p.name} /> : <ProductPlaceholder />}</div>
      <div>
        <p className="eyebrow">{p.category?.name || 'ROOMAN PERFUMES'}</p>
        <h2 className="serif" style={{ fontSize: 34 }}>{p.name}</h2>
        <p>{currency(p.price)}</p>
        <p className="form-hint">{p.description || 'Product information will be added after verification.'}</p>
        <Link href={productPath(p.slug)} className="text-link" onClick={closeModal}>VIEW DETAILS →</Link>
        <button className="button button-full" style={{ marginTop: 18 }} disabled={!p.stock} onClick={add}>ADD TO BAG</button>
      </div>
    </div>
  );
}

export default function ProductCard({ product: p }) {
  const { wishlist, toggleWishlist, addCart, openModal, toast } = useStore();
  const router = useRouter();
  const wished = wishlist.includes(p.id);
  const unavailable = isUnavailable(p);
  const href = productPath(p.slug);

  const quickView = async () => {
    try {
      const { product } = await api(`/api/products/${encodeURIComponent(p.slug)}`);
      openModal('Quick view', <QuickView product={product} />);
    } catch (e) { toast(e.message); }
  };
  const add = () => { if (p.variants?.length) router.push(href); else addCart(p); };

  return (
    <article className="product-card">
      <div className="product-media">
        <Link href={href} aria-label={`View ${p.name}`}>
          {p.images?.[0] ? <img className="product-image" src={p.images[0]} alt={p.name} loading="lazy" /> : <ProductPlaceholder />}
        </Link>
        {p.stock === 0 ? <span className="product-tag">Sold out</span> : p.featured ? <span className="product-tag">Selected</span> : null}
        <div className="product-tools">
          <button className="icon-button" onClick={() => toggleWishlist(p.id)} aria-label={`${wished ? 'Remove from' : 'Add to'} wishlist`}><Icon name="heart" /></button>
        </div>
        <button className="quick-view" onClick={quickView}>Quick view</button>
      </div>
      <div className="product-info">
        <p className="product-category">{p.category?.name || 'Rooman'}</p>
        <Link className="product-name" href={href}>{p.name}</Link>
        <div className="product-bottom">
          <Price product={p} />
          {p.rating ? <span className="rating">★ {p.rating} <span style={{ color: '#999' }}>({p.reviewCount})</span></span> : null}
        </div>
        <button className="add-button" disabled={unavailable} onClick={add}>
          {unavailable ? 'Currently unavailable' : p.variants?.length ? 'Choose a size' : 'Add to bag'}
        </button>
      </div>
    </article>
  );
}
