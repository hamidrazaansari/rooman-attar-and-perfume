'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { categoryPath, withSearch } from '@/lib/format';
import { useStore } from './StoreProvider';
import { Brand, Icon } from './ui';

export default function Header() {
  const { site, wishlist, cartCount, openDrawer } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const searchInput = useRef(null);
  const pathname = usePathname();
  const router = useRouter();
  const categories = site?.categories || [];

  useEffect(() => { setMobileOpen(false); setSearchOpen(false); }, [pathname]);
  useEffect(() => { if (searchOpen) searchInput.current?.focus(); }, [searchOpen]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const search = e => {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get('q');
    setSearchOpen(false);
    router.push(`/shop${withSearch({ q })}`);
  };

  return (
    <header id="site-header" className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="header-top">
        <div className="header-left">
          <button className="icon-button mobile-menu-button" onClick={() => setMobileOpen(o => !o)} aria-label="Open navigation"><Icon name="menu" /></button>
          <Link className="header-locale" href="/#visit"><Icon name="pin" /><span>{site?.store?.location || 'Gorakhpur, India'}</span></Link>
        </div>
        <Link className="brand brand-luxe" href="/" aria-label="Rooman Perfumes home"><Brand /></Link>
        <div className="header-actions">
          <button className="icon-button" onClick={() => setSearchOpen(o => !o)} aria-label="Search products"><Icon name="search" /></button>
          <Link className="icon-button wishlist-action" href="/wishlist" aria-label="Wishlist">
            <Icon name="heart" />{wishlist.length > 0 && <span className="count-badge">{wishlist.length}</span>}
          </Link>
          <button className="icon-button" onClick={openDrawer} aria-label="Shopping bag">
            <Icon name="bag" />{cartCount > 0 && <span className="count-badge">{cartCount}</span>}
          </button>
        </div>
      </div>
      <div className="header-nav-row">
        <nav className="main-nav" aria-label="Main navigation">
          <Link className="nav-link" href="/">Home</Link>
          <div className="nav-menu-wrap">
            <Link className="nav-link" href="/shop">Shop all <span className="nav-menu-caret">⌄</span></Link>
            <div className="nav-dropdown">
              <Link href="/shop">View all fragrances</Link>
              {categories.map(c => <Link key={c.slug} href={categoryPath(c.slug)}>{c.name}</Link>)}
            </div>
          </div>
          {categories.map(c => <Link key={c.slug} className="nav-link" href={categoryPath(c.slug)}>{c.name}</Link>)}
          <Link className="nav-link" href="/#our-story">Our story</Link>
        </nav>
      </div>
      <nav className={`mobile-nav ${mobileOpen ? 'open' : ''}`} aria-label="Mobile navigation">
        <div className="mobile-nav-inner">
          <Link href="/">Home</Link>
          <Link href="/shop">Shop all</Link>
          {categories.map(c => <Link key={c.slug} href={categoryPath(c.slug)}>{c.name}</Link>)}
          <Link href="/#our-story">Our story</Link>
          <Link href="/wishlist">Wishlist{wishlist.length ? ` (${wishlist.length})` : ''}</Link>
        </div>
      </nav>
      {searchOpen && (
        <div className="search-panel">
          <form onSubmit={search}>
            <input ref={searchInput} name="q" placeholder="Search fragrances, attars, collections…" aria-label="Search products" />
            <button>SEARCH <Icon name="arrow" /></button>
          </form>
        </div>
      )}
    </header>
  );
}
