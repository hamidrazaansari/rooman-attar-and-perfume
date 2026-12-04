'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { currency } from '@/lib/format';
import { useStore } from './StoreProvider';
import { ProductPlaceholder } from './ui';

const stockNote = (stock, variant) => stock > 0 ? (stock <= 3 ? 'Only a few left' : 'In stock') : variant ? 'Sold out in this size' : 'Currently unavailable';

export default function ProductDetail({ product: p, rating, breadcrumbs, children }) {
  const { site, addCart, toast } = useStore();
  const router = useRouter();
  const [variantId, setVariantId] = useState(p.variants?.[0]?.id || '');
  const [qty, setQty] = useState(1);
  const [image, setImage] = useState(p.images?.[0] || '');
  const [shareUrl, setShareUrl] = useState('');
  useEffect(() => { setShareUrl(`${window.location.origin}/products/${p.slug}`); }, [p.slug]);

  const selected = p.variants?.find(v => v.id === variantId);
  const price = Number(selected?.price) || p.price;
  const stock = selected ? selected.stock : p.stock;
  const soldOut = stock <= 0;
  const discount = p.compareAtPrice > p.price ? Math.round((1 - p.price / p.compareAtPrice) * 100) : 0;
  const whatsapp = site?.whatsapp;

  const add = buyNow => {
    if (selected && selected.stock <= 0) { toast('That size is currently unavailable.'); return; }
    addCart(p, variantId, qty);
    if (buyNow) router.push('/cart');
    else if (window.innerWidth < 681) document.querySelector('.sticky-atc')?.scrollIntoView({ block: 'nearest' });
  };

  return (
    <div className="page-shell product-detail-page">
      <section className="section-tight"><div className="container">
        {breadcrumbs}
        <div className="product-layout">
          <div>
            <div className="gallery-main">{image ? <img src={image} alt={p.name} loading="eager" /> : <ProductPlaceholder />}</div>
            {p.images?.length > 1 && (
              <div className="gallery-thumbs">
                {p.images.map((img, i) => (
                  <button key={img} className={`gallery-thumb ${img === image ? 'active' : ''}`} onClick={() => setImage(img)}>
                    <img src={img} alt={`${p.name} view ${i + 1}`} loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="product-detail-copy">
            <p className="eyebrow">{p.category?.name || 'ROOMAN PERFUMES'}</p>
            <h1>{p.name}</h1>
            {rating && <div className="rating">★ {rating.average} <span style={{ color: '#999' }}>({rating.count} {rating.count === 1 ? 'review' : 'reviews'})</span></div>}
            <div className="detail-prices">
              <span className="detail-price">{currency(price)}</span>
              {p.compareAtPrice > price && <><span className="detail-compare">{currency(p.compareAtPrice)}</span><span className="discount-note">{discount}% OFF</span></>}
            </div>
            <div className="product-detail-description" style={{ whiteSpace: 'pre-line' }}>{p.description || 'Product details will appear here once verified information is added.'}</div>
            {p.variants?.length > 0 && <>
              <span className="detail-label">Choose a size</span>
              <div className="variant-options">
                {p.variants.map(v => (
                  <button key={v.id} className={`variant-option ${v.id === variantId ? 'selected' : ''}`} onClick={() => setVariantId(v.id)}>
                    {v.label}{v.stock <= 0 ? ' · Sold out' : ''}
                  </button>
                ))}
              </div>
            </>}
            <span className="detail-label">Quantity</span>
            <div className="quantity-row">
              <div className="quantity-control">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
                <span>{qty}</span>
                <button onClick={() => setQty(q => Math.min(25, q + 1))} aria-label="Increase quantity">+</button>
              </div>
              <span className="form-hint">{stockNote(stock, selected)}</span>
            </div>
            <div className="detail-actions">
              <button className="button" disabled={soldOut} onClick={() => add(false)}>ADD TO BAG</button>
              <button className="button button-outline" disabled={soldOut} onClick={() => add(true)}>BUY NOW</button>
            </div>
            <div className="product-assurances"><span>↗ Direct product enquiry</span><span>⌖ {site?.store?.location || 'Gorakhpur, Uttar Pradesh'}</span></div>
            {whatsapp && (
              <a className="text-link" style={{ marginTop: 18 }} target="_blank" rel="noreferrer"
                href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hello, I would like to know more about ${p.name} — ${shareUrl}`)}`}>
                ASK ABOUT THIS FRAGRANCE ON WHATSAPP <span className="arrow">↗</span>
              </a>
            )}
          </div>
        </div>
        {children}
      </div></section>
      <div className="sticky-atc">
        <span className="sticky-atc-price">{currency(price)}</span>
        <button className="button" disabled={soldOut} onClick={() => add(false)}>ADD TO BAG</button>
      </div>
    </div>
  );
}
