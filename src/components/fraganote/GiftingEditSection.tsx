'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import FraganoteProductCard from './FraganoteProductCard';

interface GiftingEditProps {
  products?: any[];
  title?: string;
  onQuickView?: (product: any) => void;
}

export default function GiftingEditSection({
  products = [],
  title = 'THE GIFTING EDIT',
  onQuickView,
}: GiftingEditProps) {
  const [activeTab, setActiveTab] = useState<'GIFT BOX' | 'COMBOS'>('GIFT BOX');
  const [isPaused, setIsPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  const displayProducts = useMemo(() => {
    const giftingProducts = products.filter((p) => {
      const isGift =
        p.is_gifting ||
        p.category?.toUpperCase().includes('GIFT') ||
        p.name?.toUpperCase().includes('GIFT') ||
        p.name?.toUpperCase().includes('SET');
      const cat = (p.gifting_category || p.category || '').toUpperCase();

      if (activeTab === 'GIFT BOX') {
        return isGift && (cat.includes('BOX') || cat.includes('GIFT') || !p.gifting_category);
      }
      if (activeTab === 'COMBOS') {
        return isGift && (cat.includes('COMBO') || cat.includes('PAIR'));
      }
      return isGift;
    });

    if (giftingProducts.length >= 3) {
      return giftingProducts;
    }

    // Build a distinct showcase order starting away from the top hero/Candy row
    const nonCandy = products.filter((p) => p.name?.trim().toUpperCase() !== 'CANDY');
    const pool = nonCandy.length >= 3 ? nonCandy : products;
    if (pool.length === 0) return [];

    const tabOffsets: Record<typeof activeTab, number> = {
      'GIFT BOX': Math.min(3, Math.max(0, pool.length - 3)),
      COMBOS: Math.min(5, Math.max(0, pool.length - 3)),
    };
    const offset = tabOffsets[activeTab] % pool.length;
    return [...pool.slice(offset), ...pool.slice(0, offset)];
  }, [products, activeTab]);

  // Reset scroll when switching tabs
  useEffect(() => {
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  }, [activeTab]);

  const scrollByOneCard = (direction: 'prev' | 'next') => {
    const track = trackRef.current;
    if (!track) return;
    const firstCard = track.querySelector('.carousel-card-slot') as HTMLElement | null;
    const step = firstCard ? firstCard.offsetWidth + 28 : track.clientWidth / 3;

    if (direction === 'next') {
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 20;
      if (atEnd) {
        track.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: step, behavior: 'smooth' });
      }
    } else {
      const atStart = track.scrollLeft <= 10;
      if (atStart) {
        track.scrollTo({ left: track.scrollWidth, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: -step, behavior: 'smooth' });
      }
    }
  };

  // Gentle auto-scroll every 3.6s (pauses on hover/touch)
  useEffect(() => {
    if (isPaused || displayProducts.length <= 3) return;
    const timer = setInterval(() => {
      scrollByOneCard('next');
    }, 3600);
    return () => clearInterval(timer);
  }, [isPaused, displayProducts.length, activeTab]);

  return (
    <section
      className="genz-gifting-section"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
    >
      {/* Ambient Perfume Aura Glows */}
      <div className="aura-orb aura-orb-left" aria-hidden="true" />
      <div className="aura-orb aura-orb-right" aria-hidden="true" />

      <div className="container">
        {/* Modern Gen-Z Split Editorial Header */}
        <div className="genz-header-bar">
          <div className="genz-header-left">
            <span className="genz-drop-pill">
              <span className="pulse-dot" />
              MAIN CHARACTER GIFTING
            </span>
            <h2 className="section-title">{title}</h2>
            <p className="genz-subcopy">
              Scented keepsakes that hit different — high-projection extraits wrapped &amp; ready to unbox.
            </p>
          </div>

          <div className="genz-controls-cluster">
            {/* Frosted Glass Segmented Switcher */}
            <div className="genz-tabs-dock">
              <button
                type="button"
                className={`genz-tab ${activeTab === 'GIFT BOX' ? 'active' : ''}`}
                onClick={() => setActiveTab('GIFT BOX')}
              >
                GIFT BOX
              </button>
              <button
                type="button"
                className={`genz-tab ${activeTab === 'COMBOS' ? 'active' : ''}`}
                onClick={() => setActiveTab('COMBOS')}
              >
                COMBOS
              </button>
            </div>

            {/* Carousel Arrow Controls */}
            <div className="carousel-nav-btns">
              <button
                type="button"
                className="carousel-nav-btn"
                onClick={() => scrollByOneCard('prev')}
                aria-label="Previous fragrance"
              >
                ←
              </button>
              <button
                type="button"
                className="carousel-nav-btn"
                onClick={() => scrollByOneCard('next')}
                aria-label="Next fragrance"
              >
                →
              </button>
            </div>
          </div>
        </div>

        {/* 3-Up Scrollable Carousel Track with Corner Perfume PNG Ornaments */}
        <div className="carousel-viewport">
          <div className="products-carousel-track" ref={trackRef}>
            {displayProducts.map((product) => (
              <div key={product.id} className="carousel-card-slot">
                <FraganoteProductCard
                  product={product}
                  onQuickView={onQuickView}
                  variant="gifting"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .genz-gifting-section {
          background: #FFF5F6;
          padding: 76px 0 68px 0;
          position: relative;
          overflow: hidden;
        }
        .aura-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(90px);
          pointer-events: none;
          z-index: 0;
        }
        .aura-orb-left {
          width: 460px;
          height: 460px;
          top: -80px;
          left: -120px;
          background: radial-gradient(circle, rgba(125, 211, 252, 0.2) 0%, rgba(125, 211, 252, 0) 70%);
        }
        .aura-orb-right {
          width: 500px;
          height: 500px;
          bottom: -100px;
          right: -120px;
          background: radial-gradient(circle, rgba(165, 180, 252, 0.14) 0%, rgba(165, 180, 252, 0) 70%);
        }
        .container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 22px;
          position: relative;
          z-index: 2;
        }
        .genz-header-bar {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 24px;
          flex-wrap: wrap;
          margin-bottom: 24px;
        }
        .genz-header-left {
          max-width: 500px;
        }
        .genz-controls-cluster {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
        }
        .genz-drop-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: #141112;
          color: #FFE0C2;
          font-family: var(--font-sans, system-ui);
          font-size: 0.68rem;
          font-weight: 800;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          padding: 6px 14px;
          border-radius: 9999px;
          margin-bottom: 14px;
        }
        .pulse-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #F59E6C;
          box-shadow: 0 0 10px #F59E6C;
        }
        .section-title {
          font-family: var(--font-sans, system-ui);
          font-size: 2.4rem;
          font-weight: 900;
          color: #141112;
          letter-spacing: -0.04em;
          text-transform: uppercase;
          line-height: 1.02;
          margin: 0 0 10px 0;
        }
        .genz-subcopy {
          font-family: var(--font-sans, system-ui);
          font-size: 0.92rem;
          font-weight: 500;
          color: #6B5C57;
          line-height: 1.5;
          margin: 0;
        }
        .genz-tabs-dock {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
          background: rgba(255, 255, 255, 0.78);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border: 1px solid rgba(26, 22, 23, 0.08);
          border-radius: 9999px;
          padding: 6px;
          box-shadow: 0 8px 24px rgba(26, 22, 23, 0.05);
        }
        .genz-tab {
          background: transparent;
          color: #4A403E;
          border: none;
          border-radius: 9999px;
          padding: 9px 18px;
          font-family: var(--font-sans, system-ui);
          font-size: 0.74rem;
          font-weight: 800;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .genz-tab:hover {
          color: #141112;
          background: rgba(217, 148, 88, 0.14);
        }
        .genz-tab.active {
          background: #141112;
          color: #F4FAFF;
          box-shadow: 0 4px 12px rgba(20, 17, 18, 0.22);
        }
        .carousel-nav-btns {
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .carousel-nav-btn {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          border: 1px solid rgba(26, 22, 23, 0.12);
          background: rgba(255, 255, 255, 0.9);
          color: #141112;
          font-size: 1.05rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(26, 22, 23, 0.06);
          transition: all 0.2s ease;
        }
        .carousel-nav-btn:hover {
          background: #141112;
          color: #F4FAFF;
          border-color: #141112;
          transform: translateY(-1px);
        }
        .carousel-viewport {
          margin: 0 -20px;
        }
        .products-carousel-track {
          display: flex;
          gap: 28px;
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          scroll-behavior: smooth;
          /* Generous padding prevents clipping of floating top-left/bottom-right corner PNG stickers */
          padding: 28px 24px 26px 24px;
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .products-carousel-track::-webkit-scrollbar {
          display: none;
        }
        .carousel-card-slot {
          flex: 0 0 calc((100% - 56px) / 3);
          scroll-snap-align: start;
        }
        @media (max-width: 1024px) {
          .carousel-card-slot {
            flex: 0 0 calc((100% - 24px) / 2);
          }
        }
        @media (max-width: 768px) {
          .genz-gifting-section {
            padding: 52px 0 46px 0;
          }
          .section-title {
            font-size: 1.75rem;
          }
          .genz-controls-cluster {
            width: 100%;
            justify-content: space-between;
          }
          .genz-tabs-dock {
            border-radius: 18px;
            flex: 1;
            justify-content: center;
          }
          .carousel-viewport {
            margin: 0 -16px;
          }
          .products-carousel-track {
            gap: 18px;
            padding: 20px 18px 20px 18px;
          }
          .carousel-card-slot {
            flex: 0 0 82%;
          }
        }
      `}</style>
    </section>
  );
}

