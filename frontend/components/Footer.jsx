import Link from 'next/link';
import { categoryPath } from '@/lib/format';
import NewsletterForm from './NewsletterForm';
import { Brand, Icon } from './ui';

export default function Footer({ site }) {
  const store = site?.store || {};
  const categories = site?.categories || [];
  return (
    <footer id="site-footer" className="site-footer rf">
      <div className="container rf-grid">
        <div className="rf-about">
          <Link className="brand brand-luxe rf-brand" href="/"><Brand /></Link>
          <p>Perfumes and attars from {store.location || 'Gorakhpur, Uttar Pradesh, India'}.</p>
          <div className="rf-contact">
            <span><Icon name="pin" />{store.address || store.location || 'Gorakhpur, Uttar Pradesh, India'}</span>
            {store.phone && <a href={`tel:${store.phone}`}>☏ {store.phone}</a>}
          </div>
          {(store.instagram || store.facebook || store.whatsapp) && (
            <div className="rf-social">
              {store.instagram && <a href={store.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">IG</a>}
              {store.facebook && <a href={store.facebook} target="_blank" rel="noreferrer" aria-label="Facebook">f</a>}
              {store.whatsapp && <a href={`https://wa.me/${store.whatsapp}`} target="_blank" rel="noreferrer" aria-label="WhatsApp">WA</a>}
            </div>
          )}
        </div>
        <div>
          <h3 className="rf-title">Categories</h3>
          <div className="rf-links">
            <Link href="/shop">Shop all</Link>
            {categories.map(c => <Link key={c.slug} href={categoryPath(c.slug)}>{c.name}</Link>)}
          </div>
        </div>
        <div>
          <h3 className="rf-title">Quick Links</h3>
          <div className="rf-links">
            <Link href="/#our-story">Our story</Link>
            <Link href="/#visit">Visit the store</Link>
            <Link href="/wishlist">Wishlist</Link>
            <Link href="/cart">Shopping bag</Link>
            <Link href="/policies/shipping">Shipping policy</Link>
            <Link href="/policies/returns">Returns &amp; refunds</Link>
          </div>
        </div>
        <div className="rf-news">
          <h3 className="rf-title">Newsletter</h3>
          <p>New fragrances and offers from Rooman, straight to your inbox.</p>
          <NewsletterForm />
        </div>
      </div>
      <div className="container rf-bottom">
        <span>© {new Date().getFullYear()} Rooman Perfumes &amp; Attars. All rights reserved.</span>
        <div className="rf-policies">
          <Link href="/policies/privacy">Privacy</Link>
          <Link href="/policies/terms">Terms</Link>
        </div>
      </div>
    </footer>
  );
}
