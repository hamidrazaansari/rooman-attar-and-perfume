'use client';

import Link from 'next/link';
import { useStore } from '@/components/StoreProvider';
import useCartProducts from '@/components/useCartProducts';
import { EmptyState, Loading, PageTitle, ProductPlaceholder } from '@/components/ui';
import { postJson } from '@/lib/api';
import { DEMO_MESSAGE } from '@/lib/catalog';
import { currency, productPath } from '@/lib/format';

export default function CartView() {
  const { site, cart, coupon, setCoupon, updateCartItem, toast } = useStore();
  const { rows, loading, subtotal } = useCartProducts();
  const discount = Number(coupon?.discount || 0);
  const ship = site?.checkout?.shippingPaise;
  const hasCheckout = site?.checkout?.shippingConfigured && (site.checkout.codEnabled || site.checkout.onlineEnabled);

  const applyCoupon = async e => {
    e.preventDefault();
    try {
      const code = new FormData(e.currentTarget).get('code');
      const items = cart.map(i => ({ productId: i.productId, variantId: i.variantId, quantity: i.quantity }));
      const result = await postJson('/api/coupons/validate', { code, items });
      setCoupon({ code: result.code, discount: result.discount });
      toast(`Coupon applied: ${currency(result.discount)} off.`);
    } catch (err) { toast(err.message); }
  };
  const checkout = () => {
    if (!cart.length) { toast('Your bag is empty.'); return; }
    toast(DEMO_MESSAGE);
  };

  return (
    <div className="page-shell">
      <PageTitle title="Your Shopping Bag" description="A closer look at the fragrances you have chosen." crumb="Shopping bag" />
      <section className="section-tight"><div className="container">
        {loading ? <Loading /> : rows.length ? (
          <div className="cart-layout">
            <div className="cart-items">
              {rows.map(({ item, p, variant, price, subtotal: lineTotal }) => (
                <article className="cart-item" key={`${item.productId}:${item.variantId}`}>
                  <Link className="cart-item-media" href={productPath(p.slug)}>{p.images?.[0] ? <img src={p.images[0]} alt={p.name} /> : <ProductPlaceholder />}</Link>
                  <div>
                    <Link href={productPath(p.slug)} className="cart-item-title">{p.name}</Link>
                    <p className="cart-item-meta">{variant ? `${variant.label} · ` : ''}{currency(price)}</p>
                    <div className="cart-item-actions">
                      <div className="quantity-control">
                        <button onClick={() => updateCartItem(item.productId, item.variantId, item.quantity - 1)}>−</button>
                        <span>{item.quantity}</span>
                        <button onClick={() => updateCartItem(item.productId, item.variantId, item.quantity + 1)}>+</button>
                      </div>
                      <button className="cart-remove" onClick={() => { updateCartItem(item.productId, item.variantId, 0); toast('Removed from your bag.'); }}>REMOVE</button>
                    </div>
                  </div>
                  <strong>{currency(lineTotal)}</strong>
                </article>
              ))}
            </div>
            <aside className="cart-summary">
              <h2>Order Summary</h2>
              <div className="summary-line"><span>Subtotal</span><span>{currency(subtotal)}</span></div>
              {discount > 0 && <div className="summary-line"><span>Coupon · {coupon.code}</span><span>−{currency(discount)}</span></div>}
              <div className="summary-line"><span>Shipping</span><span>{ship == null ? 'Calculated at checkout' : ship === 0 ? 'As configured' : currency(ship / 100)}</span></div>
              <div className="summary-line total"><span>Total</span><span>{ship == null ? '—' : currency(subtotal - discount + ship / 100)}</span></div>
              <form className="coupon-form" onSubmit={applyCoupon}>
                <input name="code" placeholder="Coupon code" defaultValue={coupon?.code || ''} aria-label="Coupon code" />
                <button className="button button-small button-outline">APPLY</button>
              </form>
              {coupon && <p className="coupon-note">Coupon applied. {currency(discount)} discount.</p>}
              <button className="button button-full" disabled={!hasCheckout} onClick={checkout}>{hasCheckout ? 'PROCEED TO CHECKOUT' : 'CHECKOUT NOT YET AVAILABLE'}</button>
              {!hasCheckout && <p className="form-hint" style={{ margin: '13px 0 0' }}>Checkout opens after Rooman configures shipping and at least one payment method.</p>}
            </aside>
          </div>
        ) : <EmptyState title="Your bag is waiting." description="Take a look at the verified Rooman collection and add a fragrance you love." link="/shop" label="EXPLORE THE SHOP" />}
      </div></section>
    </div>
  );
}
