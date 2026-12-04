import Link from 'next/link';
import ProductCard from './ProductCard';
import { EmptyState } from './ui';

export function ProductGrid({ products, className = 'product-grid' }) {
  return <div className={className}>{products.map(p => <ProductCard key={p.id} product={p} />)}</div>;
}

export default function ProductSection({ id, title, kicker, products, tight, center, link, empty, emptyTitle, emptyLink }) {
  return (
    <section className={`section ${tight ? 'section-tight' : ''}`} id={id}>
      <div className="container">
        <div className={`section-heading ${center ? 'section-title-center' : ''}`}>
          <div><p className="eyebrow">{kicker}</p><h2>{title}</h2></div>
          {link && <Link className="text-link" href={link}>VIEW THE COLLECTION <span className="arrow">→</span></Link>}
        </div>
        {products.length
          ? <ProductGrid products={products} />
          : <EmptyState
              title={emptyTitle || 'The collection is taking shape.'}
              description={empty || 'Rooman’s current assortment will appear here once verified products and product photography have been added.'}
              link={link || '/shop'} label={emptyLink || 'EXPLORE SHOP'} />}
      </div>
    </section>
  );
}
