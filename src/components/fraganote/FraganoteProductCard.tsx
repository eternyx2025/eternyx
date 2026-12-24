'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { formatImageUrl } from '@/lib/formatImageUrl';

export interface ProductCardProps {
  product: {
    id: string;
    name: string;
    description?: string;
    price: number | string;
    compare_at_price?: number;
    volume?: string;
    image_url: string;
    additional_images?: string[];
    badge?: string | null;
    gender?: string;
    note_profile?: string;
    top_notes?: string[];
    rating?: number;
    review_count?: number;
    sizes?: { size: string; stock: number }[];
    is_trending?: boolean;
    is_new_launch?: boolean;
    is_bestseller?: boolean;
    is_gifting?: boolean;
    gifting_category?: string;
  };
  onQuickView?: (product: any) => void;
  variant?: 'default' | 'gifting';
}

export default function FraganoteProductCard({
  product,
  onQuickView,
  variant = 'default',
}: ProductCardProps) {
  const router = useRouter();
  const isGiftingCard = variant === 'gifting';
  const { addToCart, setIsCartOpen } = useCart();
  const [isHovered, setIsHovered] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  // Compute numerical price
  const numericPrice = typeof product.price === 'string'
    ? parseFloat(product.price.replace(/[^0-9.]/g, '')) || 0
    : Number(product.price) || 0;

  // Compare at price / MRP calculation (only when set in Admin)
  const comparePrice = product.compare_at_price && Number(product.compare_at_price) > numericPrice
    ? Number(product.compare_at_price)
    : 0;

  const discountPercent = comparePrice > numericPrice
    ? Math.round(((comparePrice - numericPrice) / comparePrice) * 100)
    : 0;

  // Rating & Review count defaults
  const ratingValue = product.rating ? Number(product.rating).toFixed(1) : '4.7';
  const reviewsCount = product.review_count || 128;

  // Top notes or tags
  const noteTags: string[] = [];
  if (product.note_profile) {
    noteTags.push(product.note_profile);
  }
  if (Array.isArray(product.top_notes) && product.top_notes.length > 0) {
    product.top_notes.slice(0, 2).forEach((n) => {
      if (!noteTags.includes(n)) noteTags.push(n);
    });
  }
  if (noteTags.length === 0) {
    noteTags.push('Luxury Blend', 'Eau De Parfum');
  }

  // Stock check
  const isOutOfStock = Array.isArray(product.sizes) && product.sizes.length > 0
    ? product.sizes.every((s) => s.stock <= 0)
    : false;

  // Primary and hover image with fallback
  const fallbackProductImg = 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=600&q=80';
  const primaryImg = formatImageUrl(product.image_url) || fallbackProductImg;
  const hoverImg = Array.isArray(product.additional_images) && product.additional_images[0]
    ? (formatImageUrl(product.additional_images[0]) || primaryImg)
    : primaryImg;

  // Campaign Badge determination
  const campaignBadge = product.badge
    ? product.badge
    : product.is_new_launch
    ? 'NEW LAUNCH'
    : product.is_trending
    ? 'TRENDING'
    : product.is_bestseller
    ? 'BESTSELLER'
    : null;

  const genderBadge = (product.gender || 'UNISEX').toUpperCase();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) {
      alert(`We will notify you when ${product.name} is back in stock!`);
      return;
    }

    setIsAdding(true);
    addToCart(
      {
        name: product.name,
        category: (product as any).category || 'Eau De Parfum',
        price: numericPrice,
        image: primaryImg,
      },
      product.volume || (product.sizes?.[0]?.size || '50ML'),
      1
    );

    setTimeout(() => {
      setIsAdding(false);
      setIsCartOpen(true);
    }, 250);
  };

  return (
    <div
      className={`fraganote-card-shell ${isGiftingCard ? 'is-gifting' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => {
        const slug = encodeURIComponent(
          product.name.toLowerCase().trim().replace(/\s+/g, '-')
        );
        router.push(`/shop/${slug}`);
      }}
    >
      {isGiftingCard && (
        <>
          <img
            src="/images/perfume-corner-top-genz.png"
            alt=""
            aria-hidden="true"
            className="atelier-corner-png atelier-corner-top"
          />
          <img
            src="/images/perfume-corner-bottom-genz.png"
            alt=""
            aria-hidden="true"
            className="atelier-corner-png atelier-corner-bottom"
          />
        </>
      )}

      <div className={`fraganote-card ${isGiftingCard ? 'gifting-card' : ''}`}>
        {/* Media Box with Badges */}
        <div className="card-media-wrapper">
          {/* Top Badges */}
          <div className={`card-badge-row ${isGiftingCard ? 'gifting-badge-row' : ''}`}>
            {campaignBadge ? (
              <span className="card-campaign-badge">{campaignBadge}</span>
            ) : (
              !isGiftingCard && <span />
            )}
            <span className="card-gender-badge">{genderBadge}</span>
          </div>

          {/* Product Image */}
          <div className="card-image-container">
            <img
              src={isHovered && hoverImg !== primaryImg ? hoverImg : primaryImg}
              alt={product.name}
              className="card-image"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Gen-Z Frosted Glass Note Chip Over Image */}
          {isGiftingCard && (
            <div className="genz-scent-glass-bar">
              <span className="genz-scent-dot" />
              <span className="genz-scent-notes">{noteTags.slice(0, 2).join(' • ')}</span>
            </div>
          )}
        </div>

        {/* Info Details */}
        <div className="card-body">
          {isGiftingCard ? (
            <>
              <div className="genz-title-row">
                <h3 className="card-title">{product.name}</h3>
                <span className="genz-rating-chip">★ {ratingValue}</span>
              </div>
              <div className="genz-meta-line">
                <span>{(product.volume || '100 ML').toUpperCase()}</span>
                <span>•</span>
                <span>{reviewsCount} Reviews</span>
              </div>
            </>
          ) : (
            <>
              <h3 className="card-title">{product.name}</h3>

              {/* Rating & Social Proof */}
              <div className="card-rating-row">
                <span className="rating-star">★ {ratingValue}</span>
                <span className="rating-divider">|</span>
                <span className="verified-check">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="#1877f2">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                  </svg>
                </span>
                <span className="reviews-count">({reviewsCount} Reviews)</span>
              </div>

              {/* Note Profile Pills */}
              <div className="card-notes-row">
                {noteTags.slice(0, 2).map((note, idx) => (
                  <span key={idx} className="note-pill">
                    {note}
                  </span>
                ))}
              </div>
            </>
          )}

          {/* Pricing */}
          <div className="card-price-row">
            <span className="current-price">₹{numericPrice.toLocaleString('en-IN')}</span>
            {comparePrice > numericPrice && (
              <span className="original-price">₹{comparePrice.toLocaleString('en-IN')}</span>
            )}
            {discountPercent > 0 && (
              <span className="save-badge">{isGiftingCard ? `${discountPercent}% OFF` : `SAVE ${discountPercent}%`}</span>
            )}
          </div>

          {/* CTA Button */}
          <button
            type="button"
            className={`card-cta-btn ${isOutOfStock ? 'out-of-stock' : ''} ${isAdding ? 'loading' : ''}`}
            onClick={handleAddToCart}
          >
            {isOutOfStock ? 'Notify Me' : isAdding ? 'Adding...' : isGiftingCard ? 'Add to Bag →' : 'Add to cart'}
          </button>
        </div>
      </div>

      <style jsx>{`
        .fraganote-card-shell {
          position: relative;
          height: 100%;
        }
        .atelier-corner-png {
          position: absolute;
          pointer-events: none;
          z-index: 8;
          object-fit: contain;
          transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
          filter: drop-shadow(0 8px 16px rgba(20, 14, 12, 0.16));
        }
        .atelier-corner-top {
          top: -22px;
          left: -22px;
          width: 104px;
          height: 104px;
        }
        .atelier-corner-bottom {
          bottom: -16px;
          right: -16px;
          width: 108px;
          height: 108px;
        }
        .fraganote-card-shell.is-gifting:hover .atelier-corner-top {
          transform: translate(-3px, -3px) rotate(-4deg) scale(1.06);
        }
        .fraganote-card-shell.is-gifting:hover .atelier-corner-bottom {
          transform: translate(3px, 2px) rotate(4deg) scale(1.06);
        }
        .fraganote-card {
          background: #FFFFFF;
          border: 1px solid #F6D0D6;
          border-radius: 16px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          cursor: pointer;
          transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
          position: relative;
          height: 100%;
        }
        .fraganote-card.gifting-card {
          background: #FFFFFF;
          border: 1px solid rgba(26, 22, 23, 0.08);
          border-radius: 24px;
          box-shadow: 0 14px 36px rgba(26, 22, 23, 0.06);
        }
        .fraganote-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 28px rgba(26, 22, 23, 0.08);
          border-color: #C81E32;
        }
        .fraganote-card.gifting-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 22px 44px rgba(217, 148, 88, 0.16);
          border-color: rgba(217, 148, 88, 0.55);
        }
        .card-media-wrapper {
          position: relative;
          width: 100%;
          padding-top: 100%; /* 1:1 Aspect Ratio */
          background: #FFF5F6;
          overflow: hidden;
        }
        .gifting-card .card-media-wrapper {
          padding-top: 108%; /* Full-bleed sleek 4:4.3 canvas */
          border-radius: 22px 22px 14px 14px;
        }
        .card-badge-row {
          position: absolute;
          top: 12px;
          left: 12px;
          right: 12px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          z-index: 3;
          pointer-events: none;
        }
        .card-badge-row.gifting-badge-row {
          justify-content: flex-end;
          gap: 6px;
          left: auto;
          top: 12px;
          right: 12px;
        }
        .gifting-badge-row .card-gender-badge {
          margin-left: 0;
          background: rgba(20, 17, 18, 0.82);
          backdrop-filter: blur(8px);
        }
        .gifting-badge-row .card-campaign-badge {
          background: rgba(255, 255, 255, 0.88);
          backdrop-filter: blur(8px);
          color: #141112;
          border-color: rgba(255, 255, 255, 0.6);
        }
        .genz-scent-glass-bar {
          position: absolute;
          bottom: 12px;
          left: 12px;
          z-index: 4;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 12px;
          border-radius: 9999px;
          background: rgba(255, 255, 255, 0.82);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.65);
          box-shadow: 0 4px 14px rgba(20, 17, 18, 0.12);
          pointer-events: none;
        }
        .genz-scent-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: linear-gradient(135deg, #C81E32, #E288AA);
          flex-shrink: 0;
        }
        .genz-scent-notes {
          font-family: var(--font-sans, system-ui);
          font-size: 0.68rem;
          font-weight: 700;
          color: #141112;
          letter-spacing: 0.02em;
        }
        .genz-title-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 4px;
        }
        .gifting-card .card-title {
          font-family: var(--font-sans, system-ui);
          font-size: 1.02rem;
          font-weight: 900;
          letter-spacing: -0.02em;
          margin: 0;
          color: #141112;
        }
        .genz-rating-chip {
          font-size: 0.72rem;
          font-weight: 800;
          color: #141112;
          background: #F5FAFF;
          border: 1px solid #F6D0D6;
          padding: 2px 8px;
          border-radius: 9999px;
          flex-shrink: 0;
        }
        .genz-meta-line {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.72rem;
          font-weight: 600;
          color: #7A6E6A;
          margin-bottom: 12px;
        }
        .gifting-card .card-body {
          padding: 14px 16px 18px 16px;
        }
        .gifting-card .current-price {
          font-size: 1.18rem;
          font-weight: 900;
          letter-spacing: -0.02em;
        }
        .gifting-card .card-cta-btn {
          width: calc(100% - 58px);
          background: #141112;
          color: #F4FAFF;
          font-weight: 800;
          letter-spacing: 0.03em;
          border-radius: 9999px;
          padding: 11px 16px;
          box-shadow: 0 6px 16px rgba(20, 17, 18, 0.14);
        }
        .gifting-card .card-cta-btn:hover {
          background: #C81E32;
          color: #FFFFFF;
          transform: translateY(-1px) scale(1.02);
        }
        @media (max-width: 768px) {
          .atelier-corner-top {
            top: -14px;
            left: -14px;
            width: 76px;
            height: 76px;
          }
          .atelier-corner-bottom {
            bottom: -10px;
            right: -10px;
            width: 78px;
            height: 78px;
          }
          .gifting-card .card-cta-btn {
            width: calc(100% - 42px);
            font-size: 0.75rem;
            padding: 9px 12px;
          }
        }
        .card-campaign-badge {
          background: rgba(217, 148, 88, 0.16);
          color: #B66D31;
          border: 1px solid rgba(217, 148, 88, 0.35);
          font-size: 0.62rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          padding: 3px 9px;
          border-radius: 9999px;
        }
        .card-gender-badge {
          background: #2B1418;
          color: #F4FAFF;
          font-size: 0.62rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          padding: 4px 9px;
          border-radius: 9999px;
          margin-left: auto;
        }
        .card-image-container {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: #FFFFFF;
        }
        .card-image {
          width: 100%;
          height: 100%;
          object-fit: contain;
          transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .fraganote-card:hover .card-image {
          transform: scale(1.05);
        }
        .card-body {
          padding: 16px 14px 14px 14px;
          display: flex;
          flex-direction: column;
          flex-grow: 1;
        }
        .card-title {
          font-family: var(--font-sans, system-ui);
          font-size: 0.92rem;
          font-weight: 800;
          color: #2B1418;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          margin: 0 0 8px 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .card-rating-row {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.72rem;
          color: #7A6E6A;
          margin-bottom: 8px;
        }
        .rating-star {
          font-weight: 700;
          color: #C81E32;
        }
        .rating-divider {
          color: #F6D0D6;
        }
        .verified-check {
          display: inline-flex;
          align-items: center;
        }
        .reviews-count {
          color: #7A6E6A;
        }
        .card-notes-row {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-bottom: 12px;
        }
        .note-pill {
          background: #FFF5F6;
          color: #2B1418;
          font-size: 0.65rem;
          font-weight: 600;
          padding: 3px 8px;
          border-radius: 9999px;
          border: 1px solid #F6D0D6;
        }
        .card-price-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px 8px;
          margin-top: auto;
          margin-bottom: 14px;
        }
        @media (max-width: 768px) {
          .card-price-row {
            gap: 4px 6px;
            margin-bottom: 10px;
          }
          .current-price {
            font-size: 0.96rem;
          }
          .original-price {
            font-size: 0.72rem;
          }
          .save-badge {
            font-size: 0.6rem;
            padding: 2px 6px;
          }
        }
        .current-price {
          font-size: 1.05rem;
          font-weight: 800;
          color: #2B1418;
        }
        .original-price {
          font-size: 0.8rem;
          color: #8F8480;
          text-decoration: line-through;
        }
        .save-badge {
          background: rgba(16, 185, 129, 0.12);
          color: #047857;
          font-size: 0.65rem;
          font-weight: 800;
          padding: 2px 7px;
          border-radius: 9999px;
          letter-spacing: 0.04em;
        }
        .card-cta-btn {
          width: 100%;
          background: #2B1418;
          color: #F4FAFF;
          border: none;
          padding: 10px 16px;
          border-radius: 9999px;
          font-size: 0.82rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: capitalize;
          cursor: pointer;
          transition: background 0.2s ease, transform 0.15s ease;
        }
        .card-cta-btn:hover {
          background: #2D2527;
          transform: scale(1.02);
        }
        .card-cta-btn.out-of-stock {
          background: #FFF5F6;
          color: #7A6E6A;
          border: 1px solid #F6D0D6;
        }
      `}</style>
    </div>
  );
}

