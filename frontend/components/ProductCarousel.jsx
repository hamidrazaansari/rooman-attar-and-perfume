'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import ProductCard from './ProductCard';

// Horizontal, swipeable row of product cards with previous / next arrows.
export default function ProductCarousel({ products, arrows = 'side', label = 'Products' }) {
  const track = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  }, []);
  useEffect(() => {
    update();
    const el = track.current;
    el?.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { el?.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, [update, products]);
  useEffect(() => { track.current?.scrollTo({ left: 0 }); }, [products]);

  const move = dir => {
    const el = track.current;
    const card = el?.querySelector('.carousel-slide');
    if (!card) return;
    el.scrollBy({ left: dir * (card.offsetWidth + 18), behavior: 'smooth' });
  };

  return (
    <div className={`carousel carousel-arrows-${arrows}`}>
      <div className="carousel-track" ref={track} role="region" aria-label={label} tabIndex={0}>
        {products.map(p => <div className="carousel-slide" key={p.id}><ProductCard product={p} /></div>)}
      </div>
      <div className="carousel-nav">
        <button className="carousel-btn" onClick={() => move(-1)} disabled={edges.start} aria-label="Previous products">←</button>
        <button className="carousel-btn" onClick={() => move(1)} disabled={edges.end} aria-label="Next products">→</button>
      </div>
    </div>
  );
}
