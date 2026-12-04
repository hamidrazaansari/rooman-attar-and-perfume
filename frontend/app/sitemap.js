import { handle } from '@/lib/catalog';
import { SITE_URL } from '@/lib/site-url';
import { categoryPath, productPath } from '@/lib/format';

export default async function sitemap() {
  const site = await handle('/api/site');
  const { products } = await handle('/api/products?limit=40');
  const pages = ['/', '/shop', '/policies/shipping', '/policies/returns', '/policies/privacy', '/policies/terms'];
  return [
    ...pages.map(p => ({ url: `${SITE_URL}${p}` })),
    ...site.categories.map(c => ({ url: `${SITE_URL}${categoryPath(c.slug)}` })),
    ...products.map(p => ({ url: `${SITE_URL}${productPath(p.slug)}` })),
  ];
}
