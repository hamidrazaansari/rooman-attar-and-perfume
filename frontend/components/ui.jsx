// Small presentational pieces that work in both server and client components.
import Link from 'next/link';
import { currency } from '@/lib/format';

const ICON_PATHS = {
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  heart: <path d="M20.8 8.7c0 4.4-8.8 10-8.8 10s-8.8-5.6-8.8-10a4.7 4.7 0 0 1 8.8-2.2 4.7 4.7 0 0 1 8.8 2.2Z" />,
  bag: <><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 8a3 3 0 0 1 6 0" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.3" /></>,
};

export function Icon({ name }) {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">{ICON_PATHS[name]}</svg>;
}

export function Loading({ label = 'Preparing your experience' }) {
  return <div className="page-loading"><span className="loader" /><span>{label}</span></div>;
}

export function EmptyState({ title, description, link = '/shop', label = 'EXPLORE THE COLLECTION' }) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      <p>{description}</p>
      {link && <Link className="text-link" href={link}>{label} <span className="arrow">→</span></Link>}
    </div>
  );
}

export function PageTitle({ title, description = '', crumb = 'Shop' }) {
  return (
    <div className="collection-header">
      <div className="container">
        <div className="breadcrumbs"><Link href="/">Home</Link><span>›</span><span>{crumb}</span></div>
        <p className="eyebrow">ROOMAN PERFUMES</p>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
    </div>
  );
}

export function ProductPlaceholder() {
  return (
    <div className="product-placeholder" aria-label="Product photo not yet provided">
      <img className="product-placeholder-bottle" src="/bottles/signature.png" alt="" loading="lazy" />
      <span className="product-placeholder-label">PRODUCT PHOTO PENDING</span>
    </div>
  );
}

export function Price({ product }) {
  return (
    <span className="product-price">
      {currency(product.price)}
      {product.compareAtPrice > product.price && <span className="compare-price">{currency(product.compareAtPrice)}</span>}
    </span>
  );
}

export function Brand() {
  return (
    <>
      <span className="brand-mark"><span>R</span></span>
      <span className="brand-text"><span className="brand-name">ROOMAN</span><span className="brand-sub">PERFUMES &amp; ATTARS</span></span>
    </>
  );
}

export function OrderLines({ items }) {
  return (
    <div className="collection-list">
      {items.map((i, n) => (
        <div className="summary-line" key={n}>
          <span>{i.name}{i.variant ? ` · ${i.variant}` : ''} × {i.quantity}</span>
          <span>{currency(i.price * i.quantity)}</span>
        </div>
      ))}
    </div>
  );
}
