'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import gsap from 'gsap';
import richProducts from '@/data/products.json';
import { ProductPageConfig } from '@/lib/productPageDefaults';
import { resolveProductTheme } from '@/lib/bottleTheme';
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
  const pushedHistoryRef = useRef(false);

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
      gsap.fromTo(panelRef.current, { x: '100%', opacity: 0 }, { x: '0%', opacity: 1, duration: 0.5, ease: 'expo.out', delay: 0.04, clearProps: 'transform' });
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

  const closeWithAnimation = (fromPopState = false) => {
    if (!fromPopState && pushedHistoryRef.current) {
      pushedHistoryRef.current = false;
      window.history.back();
    }
    if (panelRef.current && overlayRef.current) {
      gsap.to(panelRef.current, { x: '100%', opacity: 0, duration: 0.32, ease: 'power2.in' });
      gsap.to(overlayRef.current, { opacity: 0, duration: 0.32, ease: 'power2.in', onComplete: onClose });
    } else {
      onClose();
    }
  };

  useEffect(() => {
    if (!product) {
      pushedHistoryRef.current = false;
      return;
    }

    if (!pushedHistoryRef.current) {
      window.history.pushState({ eternyxProductModal: true }, '', window.location.href);
      pushedHistoryRef.current = true;
    }

    const handlePopState = () => {
      if (pushedHistoryRef.current) {
        pushedHistoryRef.current = false;
        closeWithAnimation(true);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [product]);

  const handleClose = () => closeWithAnimation(false);

  if (!product) return null;

  const theme = resolveProductTheme(
    product.name,
    product.page_bg_color,
    product.page_text_color
  );

  return (
    <div
      className="pm-overlay"
      ref={overlayRef}
      onClick={(e) => {
        if (e.target === overlayRef.current) handleClose();
      }}
    >
      <div
        className={`pm-modal-sheet ${theme.isDark ? 'is-dark-theme' : ''}`}
        ref={panelRef}
        data-lenis-prevent
        style={
          {
            '--pps-bg': theme.bg,
            '--pps-text': theme.text,
            background: theme.bg,
            color: theme.text,
          } as CSSProperties
        }
      >
        <header className="pm-modal-header">
          <button type="button" className="pm-back-btn" onClick={handleClose} aria-label="Go back">
            ← Back
          </button>
          <span className="pm-header-brand">ETERNYX</span>
          <button type="button" className="pm-header-close" onClick={handleClose} aria-label="Close product view">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </header>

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
          height: 100dvh;
          overflow-y: auto;
          overflow-x: hidden;
          box-sizing: border-box;
          background: #F2F9FF;
          border-left: 1px solid rgba(128, 128, 128, 0.22);
          position: relative;
          box-shadow: -12px 0 40px rgba(26, 22, 23, 0.12);
        }
        .pm-modal-header {
          position: sticky;
          top: 0;
          z-index: 25;
          height: 58px;
          padding: 0 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: var(--pps-bg, #F2F9FF);
          border-bottom: 1px solid rgba(128, 128, 128, 0.18);
          backdrop-filter: blur(12px);
        }
        .pm-back-btn {
          background: transparent;
          border: 1px solid rgba(128, 128, 128, 0.25);
          color: var(--pps-text, #1A1617);
          border-radius: 999px;
          padding: 6px 14px;
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .pm-back-btn:hover {
          border-color: #D99458;
          color: #D99458;
        }
        .pm-header-brand {
          font-family: var(--font-sans, 'Inter', sans-serif);
          font-size: 1.08rem;
          font-weight: 900;
          letter-spacing: 0.16em;
          color: var(--pps-text, #1A1617);
        }
        .pm-header-close {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1px solid rgba(128, 128, 128, 0.25);
          background: transparent;
          color: var(--pps-text, #1A1617);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .pm-header-close:hover {
          border-color: #D99458;
          color: #D99458;
        }
        @media (max-width: 768px) {
          .pm-modal-sheet {
            width: 100%;
            max-width: 100vw;
            border-left: none;
          }
          .pm-modal-header {
            padding: 0 14px;
          }
        }
      `}</style>
    </div>
  );
}
