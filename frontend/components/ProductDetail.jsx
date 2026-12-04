'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { currency, productPath } from '@/lib/format';
import { useStore } from './StoreProvider';
import { Icon, ProductPlaceholder } from './ui';

const stockNote = (stock, variant) => stock > 0 ? (stock <= 3 ? 'Only a few left' : 'In stock') : variant ? 'Sold out in this size' : 'Currently unavailable';
const dayLabel = date => date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

export function Stars({ value, size }) {
  const pct = Math.max(0, Math.min(100, (Number(value) || 0) / 5 * 100));
  return (
    <span className={`pd-stars ${size === 'lg' ? 'pd-stars-lg' : ''}`} aria-label={`${value} out of 5 stars`}>
      <span className="pd-stars-base">★★★★★</span>
      <span className="pd-stars-fill" style={{ width: `${pct}%` }}>★★★★★</span>
    </span>
  );
}

// Estimated dates shown as a simple order → dispatch → delivery timeline.
function DeliveryTimeline() {
  const [dates, setDates] = useState(null);
  useEffect(() => {
    const add = n => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
    setDates({ order: add(0), ship: add(1), from: add(4), to: add(6) });
  }, []);
  if (!dates) return <div className="pd-timeline pd-timeline-empty" />;
  return (
    <div className="pd-timeline" aria-label="Estimated delivery">
      <div><span className="pd-timeline-dot"><Icon name="bag" /></span><strong>{dayLabel(dates.order)}</strong><small>Order today</small></div>
      <div><span className="pd-timeline-dot">✦</span><strong>{dayLabel(dates.ship)}</strong><small>Dispatch</small></div>
      <div><span className="pd-timeline-dot"><Icon name="pin" /></span><strong>{dayLabel(dates.from)} – {dayLabel(dates.to)}</strong><small>Estimated delivery</small></div>
    </div>
  );
}

export default function ProductDetail({ product: p, rating, breadcrumbs, range = [], children }) {
  const { site, addCart, toast, wishlist, toggleWishlist } = useStore();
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
  const wished = wishlist.includes(p.id);
  const tags = [p.category?.name, 'Extrait de Parfum', selected?.label || p.variants?.[0]?.label, 'Perfume spray'].filter(Boolean);

  const add = buyNow => {
    if (selected && selected.stock <= 0) { toast('That size is currently unavailable.'); return; }
    addCart(p, variantId, qty);
    if (buyNow) router.push('/cart');
    else if (window.innerWidth < 681) document.querySelector('.sticky-atc')?.scrollIntoView({ block: 'nearest' });
  };
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(shareUrl); toast('Link copied.'); } catch { toast(shareUrl); }
  };
  const shareText = encodeURIComponent(`${p.name} from Rooman Perfumes — ${shareUrl}`);

  return (
    <div className="page-shell product-detail-page pd-page">
      <section className="pd-hero"><div className="container">
        {breadcrumbs}
        <div className="pd-layout">
          <div className="pd-gallery">
            <div className="pd-gallery-main">
              <span className="pd-gallery-frame" aria-hidden="true" />
              {image ? <img src={image} alt={p.name} loading="eager" /> : <ProductPlaceholder />}
              {p.featured && <span className="pd-badge">✦ Signature</span>}
            </div>
            {p.images?.length > 1 && (
              <div className="pd-thumbs">
                {p.images.map((img, i) => (
                  <button key={img} className={`pd-thumb ${img === image ? 'active' : ''}`} onClick={() => setImage(img)} aria-label={`Show view ${i + 1}`}>
                    <img src={img} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pd-info">
            {rating && (
              <a className="pd-rating-chip" href="#reviews">
                <span className="pd-rating-star">★</span>{rating.average}<i />{rating.count} {rating.count === 1 ? 'rating' : 'ratings'}
              </a>
            )}
            <h1 className="pd-title">{p.name}</h1>
            <div className="pd-tags">{tags.map(t => <span key={t}>✓ {t}</span>)}</div>

            <div className="pd-price-row">
              <span className="pd-price">{currency(price)}</span>
              {p.compareAtPrice > price && <><span className="pd-compare">{currency(p.compareAtPrice)}</span><span className="pd-off">{discount}% off</span></>}
            </div>
            <span className="pd-tax">MRP inclusive of all taxes</span>

            {range.length > 1 && (
              <div className="pd-field">
                <span className="pd-label">Fragrance: <b>{p.name}</b></span>
                <div className="pd-range">
                  {range.map(r => (
                    <Link key={r.id} href={productPath(r.slug)} className={`pd-range-tile ${r.id === p.id ? 'active' : ''}`} aria-current={r.id === p.id ? 'page' : undefined}>
                      <span className="pd-range-media">{r.images?.[0] ? <img src={r.images[0]} alt="" loading="lazy" /> : <ProductPlaceholder />}</span>
                      <span className="pd-range-name">{r.name}</span>
                      <span className="pd-range-price">{currency(r.price)}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {p.variants?.length > 0 && (
              <div className="pd-field">
                <span className="pd-label">Size: <b>{selected?.label}</b></span>
                <div className="pd-variants">
                  {p.variants.map(v => (
                    <button key={v.id} className={`pd-variant ${v.id === variantId ? 'selected' : ''}`} disabled={v.stock <= 0} onClick={() => setVariantId(v.id)}>
                      <strong>{v.label}</strong><small>{currency(v.price || p.price)}{v.stock <= 0 ? ' · Sold out' : ''}</small>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pd-buy-row">
              <div className="pd-qty">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
                <span>{qty}</span>
                <button onClick={() => setQty(q => Math.min(25, q + 1))} aria-label="Increase quantity">+</button>
              </div>
              <button className="pd-btn pd-btn-gold" disabled={soldOut} onClick={() => add(false)}>Add to cart <Icon name="bag" /></button>
              <button className={`pd-wish ${wished ? 'active' : ''}`} onClick={() => toggleWishlist(p.id)} aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}><Icon name="heart" /></button>
            </div>
            <button className="pd-btn pd-btn-dark pd-buy-now" disabled={soldOut} onClick={() => add(true)}>Buy it now</button>
            <span className={`pd-stock ${soldOut ? 'out' : stock <= 3 ? 'low' : ''}`}><i />{stockNote(stock, selected)}</span>

            <DeliveryTimeline />

            <div className="pd-offers">
              <span className="pd-label">Offers for you</span>
              <Link href="/shop" className="pd-offer"><span className="pd-offer-icon">%</span><span>Get any <b>3 Rooman Extraits at ₹1899</b>. No code needed.</span><em>Shop now</em></Link>
              <div className="pd-offer"><span className="pd-offer-icon">✦</span><span>Try this fragrance at our store in <b>{site?.store?.location || 'Gorakhpur'}</b></span></div>
            </div>

            <div className="pd-share">
              <span>Share</span>
              <a href={`https://wa.me/?text=${shareText}`} target="_blank" rel="noreferrer" aria-label="Share on WhatsApp">WhatsApp</a>
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noreferrer" aria-label="Share on Facebook">Facebook</a>
              <a href={`https://twitter.com/intent/tweet?text=${shareText}`} target="_blank" rel="noreferrer" aria-label="Share on X">X</a>
              <button onClick={copyLink}>Copy link</button>
            </div>
            {whatsapp && (
              <a className="pd-whatsapp" target="_blank" rel="noreferrer"
                href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hello, I would like to know more about ${p.name} — ${shareUrl}`)}`}>
                Ask about this fragrance on WhatsApp <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </div>
      </div></section>
      {children}
      <div className="sticky-atc">
        <span className="sticky-atc-price">{currency(price)}</span>
        <button className="button" disabled={soldOut} onClick={() => add(false)}>ADD TO CART</button>
      </div>
    </div>
  );
}
