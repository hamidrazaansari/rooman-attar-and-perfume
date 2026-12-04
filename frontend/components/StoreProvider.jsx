'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import CartDrawer from './CartDrawer';
import Modal from './Modal';

const StoreContext = createContext(null);
export const useStore = () => useContext(StoreContext);

function readStorage(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
const saveStorage = (key, value) => localStorage.setItem(key, JSON.stringify(value));

export default function StoreProvider({ site, children }) {
  const pathname = usePathname();
  const [cart, setCartState] = useState([]);
  const [wishlist, setWishlistState] = useState([]);
  const [coupon, setCouponState] = useState(null);
  const [storageReady, setStorageReady] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [modal, setModal] = useState(null);
  const toastTimer = useRef();

  useEffect(() => {
    setCartState(readStorage('rooman_cart', []));
    setWishlistState(readStorage('rooman_wishlist', []));
    setCouponState(readStorage('rooman_coupon', null));
    setStorageReady(true);
  }, []);

  const setCart = useCallback(next => setCartState(prev => {
    const value = typeof next === 'function' ? next(prev) : next;
    saveStorage('rooman_cart', value);
    return value;
  }), []);
  const setCoupon = useCallback(value => { saveStorage('rooman_coupon', value); setCouponState(value); }, []);

  const toast = useCallback(message => {
    clearTimeout(toastTimer.current);
    setToastMessage(message);
    toastTimer.current = setTimeout(() => setToastMessage(''), 3100);
  }, []);

  const addCart = useCallback((product, variantId = '', quantity = 1) => {
    setCart(prev => {
      const existing = prev.find(i => i.productId === product.id && i.variantId === variantId);
      if (existing) return prev.map(i => i === existing ? { ...i, quantity: Math.min(25, i.quantity + quantity) } : i);
      return [...prev, { productId: product.id, variantId, quantity, slug: product.slug || '' }];
    });
    toast('Added to your bag.');
  }, [setCart, toast]);

  const updateCartItem = useCallback((productId, variantId, quantity) => {
    setCart(prev => quantity <= 0
      ? prev.filter(i => !(i.productId === productId && (i.variantId || '') === (variantId || '')))
      : prev.map(i => i.productId === productId && (i.variantId || '') === (variantId || '') ? { ...i, quantity: Math.min(25, quantity) } : i));
  }, [setCart]);

  const clearCart = useCallback(() => { setCart([]); setCoupon(null); }, [setCart, setCoupon]);

  const toggleWishlist = useCallback(id => {
    const next = wishlist.includes(id) ? wishlist.filter(x => x !== id) : [...wishlist, id];
    saveStorage('rooman_wishlist', next);
    setWishlistState(next);
    if (pathname !== '/wishlist') toast(next.includes(id) ? 'Saved to your wishlist.' : 'Removed from your wishlist.');
  }, [wishlist, pathname, toast]);

  const openModal = useCallback((title, content) => setModal({ title, content }), []);
  const closeModal = useCallback(() => setModal(null), []);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  // Close overlays on navigation and on Escape; lock page scroll while one is open.
  useEffect(() => { setDrawerOpen(false); setModal(null); }, [pathname]);
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') { setDrawerOpen(false); setModal(null); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => { document.body.classList.toggle('no-scroll', drawerOpen || Boolean(modal)); }, [drawerOpen, modal]);

  // Fade-in for elements marked .reveal on each page.
  useEffect(() => {
    const nodes = [...document.querySelectorAll('.reveal:not(.visible)')];
    if (!('IntersectionObserver' in window)) { nodes.forEach(n => n.classList.add('visible')); return; }
    const obs = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
    }), { threshold: 0.08 });
    nodes.forEach(n => obs.observe(n));
    return () => obs.disconnect();
  }, [pathname]);

  const value = useMemo(() => ({
    site, cart, storageReady, wishlist, coupon, setCoupon,
    addCart, updateCartItem, clearCart, toggleWishlist, toast, openModal, closeModal, openDrawer, closeDrawer,
    cartCount: cart.reduce((n, i) => n + (Number(i.quantity) || 0), 0),
  }), [site, cart, storageReady, wishlist, coupon, setCoupon, addCart, updateCartItem, clearCart, toggleWishlist, toast, openModal, closeModal, openDrawer, closeDrawer]);

  return (
    <StoreContext.Provider value={value}>
      {children}
      <div id="overlay-root">
        {drawerOpen && <CartDrawer />}
        {modal && <Modal title={modal.title} onClose={closeModal}>{modal.content}</Modal>}
      </div>
      <div id="toast-root" aria-live="polite" aria-atomic="true">
        {toastMessage && <div className="toast">{toastMessage}</div>}
      </div>
    </StoreContext.Provider>
  );
}
