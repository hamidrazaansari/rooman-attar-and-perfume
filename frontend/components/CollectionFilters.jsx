'use client';

import { usePathname, useRouter } from 'next/navigation';
import { withSearch } from '@/lib/format';

export default function CollectionFilters({ filters, total }) {
  const router = useRouter();
  const pathname = usePathname();
  const submit = e => {
    e.preventDefault();
    router.push(`${pathname}${withSearch(Object.fromEntries(new FormData(e.currentTarget)))}`);
  };
  return (
    <form onSubmit={submit} key={JSON.stringify(filters)}>
      <div className="shop-toolbar">
        <span className="product-count">{total} {total === 1 ? 'fragrance' : 'fragrances'}</span>
        <div className="shop-tools">
          <input className="filter-input" type="search" name="q" defaultValue={filters.q} placeholder="Search" aria-label="Search products" />
          <input className="filter-input" type="number" min="0" name="minPrice" defaultValue={filters.minPrice} placeholder="Min ₹" aria-label="Minimum price" />
          <input className="filter-input" type="number" min="0" name="maxPrice" defaultValue={filters.maxPrice} placeholder="Max ₹" aria-label="Maximum price" />
          <select className="filter-select" name="available" defaultValue={filters.available} aria-label="Availability">
            <option value="">All availability</option><option value="true">In stock</option><option value="false">Sold out</option>
          </select>
          <select className="filter-select" name="sort" defaultValue={filters.sort} aria-label="Sort products">
            <option value="featured">Featured</option><option value="popular">Popularity</option>
            <option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option>
            <option value="newest">Newest</option>
          </select>
          <button className="button button-small" type="submit">FILTER</button>
        </div>
      </div>
    </form>
  );
}
