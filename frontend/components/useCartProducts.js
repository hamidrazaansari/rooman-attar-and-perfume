'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useStore } from './StoreProvider';

// Loads current product data for every line in the bag (prices and stock come from the API,
// never from localStorage). Quantity changes reuse the loaded products.
export default function useCartProducts() {
  const { cart, storageReady } = useStore();
  const [products, setProducts] = useState({});
  const [loading, setLoading] = useState(true);
  const key = cart.map(i => `${i.productId}:${i.slug}`).join('|');

  useEffect(() => {
    if (!storageReady) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      let catalog = null;
      const found = await Promise.all(cart.map(async item => {
        try {
          let slug = item.slug;
          if (!slug) {
            catalog ??= (await api('/api/products?limit=40')).products;
            slug = catalog.find(x => x.id === item.productId)?.slug;
            if (!slug) return null;
          }
          return (await api(`/api/products/${encodeURIComponent(slug)}`)).product;
        } catch { return null; }
      }));
      if (cancelled) return;
      setProducts(Object.fromEntries(found.filter(Boolean).map(p => [p.id, p])));
      setLoading(false);
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, storageReady]);

  const rows = cart.filter(item => products[item.productId]).map(item => {
    const p = products[item.productId];
    const variant = p.variants?.find(v => v.id === item.variantId);
    const price = variant?.price || p.price;
    return { item, p, variant, price, subtotal: price * item.quantity };
  });
  return { rows, loading: loading || !storageReady, subtotal: rows.reduce((s, r) => s + r.subtotal, 0) };
}
