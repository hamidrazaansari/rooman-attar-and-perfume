'use client';

import { useMemo, useState } from 'react';
import ProductCarousel from './ProductCarousel';

// "Collection" block on the homepage: tabs per category, then a product slider.
export default function HomeCollection({ products, categories }) {
  const tabs = useMemo(() => [
    { slug: 'all', name: 'All Fragrances' },
    ...categories.filter(c => products.some(p => p.category?.slug === c.slug)),
  ], [products, categories]);
  const [active, setActive] = useState('all');
  const shown = active === 'all' ? products : products.filter(p => p.category?.slug === active);

  return (
    <>
      <div className="collection-tabs" role="tablist" aria-label="Choose a collection">
        {tabs.map(t => (
          <button key={t.slug} role="tab" aria-selected={active === t.slug} className={active === t.slug ? 'active' : ''} onClick={() => setActive(t.slug)}>
            {t.name}
          </button>
        ))}
      </div>
      <ProductCarousel products={shown} label="Rooman collection" />
    </>
  );
}
