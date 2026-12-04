import Link from 'next/link';
import CollectionFilters from './CollectionFilters';
import { ProductGrid } from './ProductSection';
import { EmptyState, PageTitle } from './ui';
import { withSearch } from '@/lib/format';
import { getSite, serverApi } from '@/lib/server-api';

const one = v => (Array.isArray(v) ? v[0] : v) || '';

export default async function CollectionView({ slug = '', searchParams = {} }) {
  const site = await getSite();
  const cat = slug ? site.categories?.find(c => c.slug === slug) : null;
  const filters = {
    q: one(searchParams.q), sort: one(searchParams.sort) || 'featured', page: one(searchParams.page) || '1',
    minPrice: one(searchParams.minPrice), maxPrice: one(searchParams.maxPrice), available: one(searchParams.available),
  };
  const data = await serverApi(`/api/products${withSearch({ ...(slug ? { category: slug } : {}), ...filters, limit: 12 })}`);
  const title = cat?.name || 'Shop All';
  const description = cat?.description || `Browse ${cat?.name || 'Rooman Perfumes'} and find a fragrance that feels like your own.`;
  const basePath = slug ? `/collections/${encodeURIComponent(slug)}` : '/shop';

  return (
    <div className="page-shell">
      <PageTitle title={title} description={description} crumb={cat?.name || 'Shop all'} />
      <section className="section-tight"><div className="container">
        <CollectionFilters filters={filters} total={data.total} />
        {data.products.length
          ? <ProductGrid products={data.products} className="product-grid product-grid-shop" />
          : <EmptyState title="No fragrances found." description="There are no matching published products yet. Adjust the filters or check back as Rooman’s collection grows." link="/shop" label="RESET FILTERS" />}
        {data.pages > 1 && (
          <nav className="pagination" aria-label="Product pages">
            {Array.from({ length: data.pages }, (_, i) => (
              <Link key={i} className="page-button" aria-current={data.page === i + 1} href={`${basePath}${withSearch({ ...filters, page: i + 1 })}`}>{i + 1}</Link>
            ))}
          </nav>
        )}
      </div></section>
    </div>
  );
}
