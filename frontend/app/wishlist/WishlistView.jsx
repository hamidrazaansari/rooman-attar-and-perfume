'use client';

import { useEffect, useState } from 'react';
import { useStore } from '@/components/StoreProvider';
import { ProductGrid } from '@/components/ProductSection';
import { EmptyState, Loading, PageTitle } from '@/components/ui';
import { api } from '@/lib/api';

export default function WishlistView() {
  const { wishlist, storageReady } = useStore();
  const [catalog, setCatalog] = useState(null);

  useEffect(() => {
    if (!storageReady) return;
    if (!wishlist.length) { setCatalog([]); return; }
    if (catalog) return;
    api('/api/products?limit=40').then(d => setCatalog(d.products)).catch(() => setCatalog([]));
  }, [storageReady, wishlist.length, catalog]);

  const products = (catalog || []).filter(p => wishlist.includes(p.id));

  return (
    <div className="page-shell">
      <PageTitle title="Your Wishlist" description="The fragrances you have saved for later." crumb="Wishlist" />
      <section className="section-tight"><div className="container">
        {!catalog ? <Loading /> : products.length
          ? <ProductGrid products={products} />
          : <EmptyState title="No saved fragrances yet." description="Tap the heart on a product to keep it close at hand." link="/shop" label="EXPLORE THE SHOP" />}
      </div></section>
    </div>
  );
}
