import Link from 'next/link';
import { categoryPath } from '@/lib/format';
import { Brand } from './ui';

export default function Footer({ site }) {
  const store = site?.store || {};
  const categories = site?.categories || [];
  return (
    <footer id="site-footer" className="site-footer">
      <div className="footer-crest" aria-hidden="true"><span /><i>R</i><span /></div>
      <div className="container footer-grid">
        <div className="footer-about">
          <Link className="brand brand-luxe" href="/"><Brand /></Link>
          <p>A fragrance business based in {store.location || 'Gorakhpur, Uttar Pradesh, India'}.</p>
        </div>
        <div>
          <h3 className="footer-title">Explore</h3>
          <div className="footer-links">
            <Link href="/shop">Shop all</Link>
            {categories.slice(0, 5).map(c => <Link key={c.slug} href={categoryPath(c.slug)}>{c.name}</Link>)}
          </div>
        </div>
        <div>
          <h3 className="footer-title">Your picks</h3>
          <div className="footer-links">
            <Link href="/wishlist">Wishlist</Link>
            <Link href="/cart">Shopping bag</Link>
          </div>
        </div>
        <div className="footer-contact">
          <h3 className="footer-title">Get in touch</h3>
          <div className="footer-links">
            {store.address && <span>{store.address}</span>}
            {store.phone && <a href={`tel:${store.phone}`}>{store.phone}</a>}
            {store.whatsapp && <a href={`https://wa.me/${store.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a>}
            {store.instagram && <a href={store.instagram} target="_blank" rel="noreferrer">Instagram</a>}
            {!store.address && !store.phone && !store.whatsapp && <span>Contact details will appear here when they are confirmed.</span>}
          </div>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Rooman Perfumes. Gorakhpur, Uttar Pradesh.</span>
        <div className="footer-policies">
          <Link href="/policies/shipping">Shipping</Link>
          <Link href="/policies/returns">Returns &amp; refunds</Link>
          <Link href="/policies/privacy">Privacy</Link>
          <Link href="/policies/terms">Terms</Link>
        </div>
      </div>
    </footer>
  );
}
