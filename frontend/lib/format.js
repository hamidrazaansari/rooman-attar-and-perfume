export const currency = amount =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(amount) || 0);

export const shortDate = value =>
  value ? new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(value)) : '';

export const categoryPath = slug => `/collections/${encodeURIComponent(slug)}`;
export const productPath = slug => `/products/${encodeURIComponent(slug)}`;

export function withSearch(filters) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(filters)) if (v !== '' && v != null) q.set(k, v);
  const text = q.toString();
  return text ? `?${text}` : '';
}

export const isUnavailable = p => p.stock <= 0 && !p.variants?.some(v => v.stock > 0);
