// Static demo catalogue: answers the storefront's /api/... requests from catalog-data.json,
// so the site runs with no backend. Products, categories and reviews are edited in that file.
// The reviews in catalog-data.json are SAMPLE DATA for the demo, not real customer reviews.
import data from './catalog-data.json';

const { site, products, reviews } = data;
const DEMO_MESSAGE = 'This is a demo store: online ordering is not available yet.';

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

function withRatings(p) {
  const list = reviews[p.slug] || [];
  const rating = list.length ? Math.round(list.reduce((s, r) => s + r.rating, 0) / list.length * 10) / 10 : null;
  return { ...p, published: true, rating, reviewCount: list.length };
}
const catalog = products.map(withRatings);
const categoryCounts = Object.fromEntries(site.categories.map(c => [c.slug, catalog.filter(p => p.category?.slug === c.slug).length]));
const siteData = { ...site, categories: site.categories.map(c => ({ ...c, productCount: categoryCounts[c.slug] || 0, product_count: categoryCounts[c.slug] || 0 })) };

const SORTS = {
  price_asc: (a, b) => a.price - b.price,
  price_desc: (a, b) => b.price - a.price,
  newest: (a, b) => b.created_at.localeCompare(a.created_at),
  name: (a, b) => a.name.localeCompare(b.name),
  popular: (a, b) => (b.sold - a.sold) || b.created_at.localeCompare(a.created_at),
  featured: (a, b) => (Number(b.featured) - Number(a.featured)) || b.created_at.localeCompare(a.created_at),
};

function listProducts(params) {
  let list = catalog;
  const q = (params.get('q') || '').trim().toLowerCase();
  if (q) list = list.filter(p => `${p.name} ${p.description} ${p.category?.name || ''}`.toLowerCase().includes(q));
  const category = params.get('category');
  if (category) list = list.filter(p => p.category?.slug === category);
  if (params.get('bestSellers') === 'true') list = list.filter(p => p.sold > 0);
  if (params.get('available') === 'true') list = list.filter(p => p.stock > 0);
  if (params.get('available') === 'false') list = list.filter(p => p.stock === 0);
  const min = params.get('minPrice'), max = params.get('maxPrice');
  if (min && Number.isFinite(Number(min))) list = list.filter(p => p.price >= Number(min));
  if (max && Number.isFinite(Number(max))) list = list.filter(p => p.price <= Number(max));
  list = [...list].sort(SORTS[params.get('sort')] || SORTS.featured);
  const page = Math.max(1, Number(params.get('page') || 1) || 1);
  const limit = Math.min(40, Math.max(1, Number(params.get('limit') || 12) || 12));
  return { products: list.slice((page - 1) * limit, page * limit), page, limit, total: list.length, pages: Math.ceil(list.length / limit) };
}

const findProduct = slug => {
  const product = catalog.find(p => p.slug === slug);
  if (!product) throw new ApiError(404, 'Product not found.');
  return product;
};

const latestReviews = () => Object.entries(reviews)
  .flatMap(([slug, list]) => list.map(r => ({ ...r, product: { name: findProduct(slug).name, slug } })))
  .filter(r => r.rating >= 4)
  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  .slice(0, 6);

// Same paths and response shapes the backend API used to serve.
export async function handle(path, { method = 'GET' } = {}) {
  const url = new URL(path, 'http://local');
  const route = url.pathname;
  if (method === 'GET') {
    if (route === '/api/site') return siteData;
    if (route === '/api/products') return listProducts(url.searchParams);
    if (route.startsWith('/api/products/')) {
      const product = findProduct(decodeURIComponent(route.slice('/api/products/'.length)));
      const related = catalog.filter(p => p.category?.slug === product.category?.slug && p.id !== product.id).slice(0, 4);
      return { product, reviews: reviews[product.slug] || [], related };
    }
    if (route === '/api/reviews') return { reviews: latestReviews() };
    if (route.startsWith('/api/reviews/')) return { reviews: reviews[decodeURIComponent(route.slice('/api/reviews/'.length))] || [] };
  }
  if (method === 'POST' && route === '/api/newsletter') return { ok: true };
  throw new ApiError(501, DEMO_MESSAGE);
}

export { DEMO_MESSAGE };
