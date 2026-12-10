'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import richProducts from '@/data/products.json';
import { ProductPageConfig } from '@/lib/productPageDefaults';
import ProductPurchaseShowcase, { ShowcaseProduct } from './ProductPurchaseShowcase';

export type Product = ShowcaseProduct;

interface ProductModalProps {
  product: Product | null;
  config?: ProductPageConfig;
  onClose: () => void;
}

export default function ProductModal({ product, config, onClose }: ProductModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const richProduct = product
    ? (richProducts as any[]).find(
        (p) => p.name.toLowerCase() === product.name.toLowerCase()
      )
    : null;

  useEffect(() => {
    const lenis = (window as any).lenis;
    if (product && panelRef.current && overlayRef.current) {
      lenis?.stop();
      document.body.style.overflow = 'hidden';

      gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' });
      gsap.fromTo(panelRef.current, { x: '100%', opacity: 0 }, { x: '0%', opacity: 1, duration: 0.5, ease: 'expo.out', delay: 0.04 });
    }

    return () => {
      const isCartOpen = document.querySelector('.cart-drawer.open');
      if (!isCartOpen) {
        lenis?.start();
        document.body.style.overflow = '';
      }
    };
  }, [product]);

  useEffect(() => {
    const panelEl = panelRef.current;
    if (!panelEl || !product) return;
    const onWheel = (e: WheelEvent) => {
      e.stopPropagation();
    };
    panelEl.addEventListener('wheel', onWheel, { passive: true, capture: true });
    return () => {
      panelEl.removeEventListener('wheel', onWheel, { capture: true });
    };
  }, [product]);

  const handleClose = () => {
    if (panelRef.current && overlayRef.current) {
      gsap.to(panelRef.current, { x: '100%', opacity: 0, duration: 0.32, ease: 'power2.in' });
      gsap.to(overlayRef.current, { opacity: 0, duration: 0.32, ease: 'power2.in', onComplete: onClose });
    } else {
      onClose();
    }
  };

  if (!product) return null;

  return (
    <div
      className="pm-overlay"
      ref={overlayRef}
      onClick={(e) => {
        if (e.target === overlayRef.current) handleClose();
      }}
    >
      <div className="pm-modal-sheet" ref={panelRef} data-lenis-prevent>
        <button className="pm-close" onClick={handleClose} aria-label="Close product view">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <ProductPurchaseShowcase
          product={product}
          richData={richProduct}
          config={config}
          mode="modal"
          onRequestClose={handleClose}
        />
      </div>

      <style jsx>{`
        .pm-modal-sheet {
          width: 94%;
          max-width: 1080px;
          height: 100vh;
          overflow-y: auto;
          background: #F2F9FF;
          border-left: 1px solid #DCECF9;
          position: relative;
          box-shadow: -12px 0 40px rgba(26, 22, 23, 0.12);
        }
        @media (max-width: 768px) {
          .pm-modal-sheet {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
