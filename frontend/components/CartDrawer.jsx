'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { DEMO_MESSAGE } from '@/lib/catalog';
import { currency } from '@/lib/format';
import { useStore } from './StoreProvider';
import useCartProducts from './useCartProducts';
import { Icon, Loading, ProductPlaceholder } from './ui';

export default function CartDrawer() {
  const { cartCount, closeDrawer, updateCartItem, toast, cart } = useStore();
  const { rows, loading, subtotal } = useCartProducts();
  const [open, setOpen] = useState(false);
  useEffect(() => { const id = requestAnimationFrame(() => setOpen(true)); return () => cancelAnimationFrame(id); }, []);

  const checkout = () => {
    if (!cart.length) { toast('Your bag is empty.'); return; }
    toast(DEMO_MESSAGE);
  };

  return (
    <>
      <div className={`drawer-backdrop ${open ? 'open' : ''}`} onClick={closeDrawer} />
      <aside className={`drawer ${open ? 'open' : ''}`} aria-label="Shopping bag">
        <div className="drawer-head">
          <h2>Your bag <span style={{ font: '11px var(--sans)', color: 'var(--muted)' }}>({cartCount})</span></h2>
          <button className="icon-button" onClick={closeDrawer} aria-label="Close shopping bag"><Icon name="close" /></button>
        </div>
        <div className="drawer-items">
          {loading ? <Loading label="Gathering your bag" />
            : !rows.length ? <div className="drawer-empty">Your bag is empty. Your next fragrance is waiting to be discovered.</div>
            : rows.map(({ item, p, variant, price }) => (
              <div className="drawer-item" key={`${item.productId}:${item.variantId}`}>
                <div className="drawer-item-media">{p.images?.[0] ? <img src={p.images[0]} alt="" /> : <ProductPlaceholder />}</div>
                <div><h3>{p.name}</h3><p>{variant ? `${variant.label} · ` : ''}{currency(price)} · Qty {item.quantity}</p></div>
                <button className="cart-remove" onClick={() => { updateCartItem(item.productId, item.variantId, 0); toast('Removed from your bag.'); }}>×</button>
              </div>
            ))}
        </div>
        <div className="drawer-foot">
          {!loading && (rows.length ? (
            <>
              <div className="summary-line"><span>Subtotal</span><strong>{currency(subtotal)}</strong></div>
              <Link href="/cart" className="button button-full" style={{ margin: '8px 0' }} onClick={closeDrawer}>VIEW BAG</Link>
              <button className="button button-outline button-full" onClick={checkout}>CHECKOUT</button>
            </>
          ) : <Link href="/shop" className="button button-full" onClick={closeDrawer}>EXPLORE THE SHOP</Link>)}
        </div>
      </aside>
    </>
  );
}
