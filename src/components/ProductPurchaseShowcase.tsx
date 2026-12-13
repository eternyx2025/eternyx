'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { Product } from '@/lib/types';
import {
  DEFAULT_PRODUCT_PAGE_CONFIG,
  ProductPageConfig,
} from '@/lib/productPageDefaults';
import { formatImageUrl } from '@/lib/formatImageUrl';
import WriteReviewModal from './WriteReviewModal';
import './productShowcase.css';

export interface ShowcaseProduct extends Omit<Partial<Product>, 'price'> {
  name: string;
  price: number | string;
  image?: string;
  image_url?: string;
}

interface ProductPurchaseShowcaseProps {
  product: ShowcaseProduct;
  richData?: any;
  config?: ProductPageConfig;
  mode?: 'page' | 'modal';
  onAfterAddToCart?: () => void;
  onRequestClose?: () => void;
}

function getCountdownToCutoff(cutoffHour: number): string {
  const now = new Date();
  const target = new Date(now);
  target.setHours(Math.max(0, Math.min(23, cutoffHour)), 0, 0, 0);
  if (target <= now) {
    target.setDate(target.getDate() + 1);
  }
  const diff = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
  const h = String(Math.floor(diff / 3600)).padStart(2, '0');
  const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
  const s = String(diff % 60).padStart(2, '0');
  return `${h}h ${m}m ${s}s`;
}

export default function ProductPurchaseShowcase({
  product,
  richData,
  config: propConfig,
  mode = 'page',
  onAfterAddToCart,
  onRequestClose,
}: ProductPurchaseShowcaseProps) {
  const { addToCart, setIsCartOpen, applyCoupon } = useCart();

  const [config, setConfig] = useState<ProductPageConfig>(
    propConfig || DEFAULT_PRODUCT_PAGE_CONFIG
  );
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isGalleryPaused, setIsGalleryPaused] = useState(false);
  const [selectedSize, setSelectedSize] = useState(
    product.volume || product.sizes?.[0]?.size || '100ml'
  );
  const [quantity, setQuantity] = useState(1);
  const [countdown, setCountdown] = useState('12h 00m 00s');
  const [policyDrawer, setPolicyDrawer] = useState<'shipping' | 'returns' | null>(null);
  const [openAcc, setOpenAcc] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [reviews, setReviews] = useState<
    { author: string; rating: number; text: string; date: string }[]
  >([]);
  const [isWriteReviewOpen, setIsWriteReviewOpen] = useState(false);
  const [showMobileSticky, setShowMobileSticky] = useState(false);
  const priceRef = useRef<HTMLDivElement>(null);

  // Show mobile sticky footer immediately after scrolling below the price row
  useEffect(() => {
    const checkScroll = () => {
      const el = priceRef.current;
      if (!el) return;
      const scrollParent = el.closest('.pm-modal-sheet') as HTMLElement | null;
      const topBoundary = scrollParent
        ? scrollParent.getBoundingClientRect().top + 64
        : 64;
      const rect = el.getBoundingClientRect();
      setShowMobileSticky(rect.bottom < topBoundary);
    };

    const el = priceRef.current;
    const scrollParent = el?.closest('.pm-modal-sheet') as HTMLElement | null;
    const target: HTMLElement | Window = scrollParent || window;

    checkScroll();
    target.addEventListener('scroll', checkScroll, { passive: true });
    window.addEventListener('resize', checkScroll, { passive: true });
    return () => {
      target.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, [product.name, mode]);

  // Hydrate latest ProductPageConfig when opened dynamically in Modal
  useEffect(() => {
    if (propConfig) {
      setConfig({ ...DEFAULT_PRODUCT_PAGE_CONFIG, ...propConfig });
      return;
    }
    fetch('/api/settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.product_page_config) {
          setConfig({ ...DEFAULT_PRODUCT_PAGE_CONFIG, ...data.product_page_config });
        }
      })
      .catch(() => {});
  }, [propConfig]);

  // Live dispatch countdown timer
  useEffect(() => {
    const update = () => setCountdown(getCountdownToCutoff(config.dispatchCutoffHour ?? 18));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [config.dispatchCutoffHour]);

  const sizes = useMemo(() => {
    if (Array.isArray(product.sizes) && product.sizes.length > 0) {
      return product.sizes.map((s) => s.size);
    }
    return [product.volume || '100ml'];
  }, [product.sizes, product.volume]);

  useEffect(() => {
    setSelectedSize(sizes[0] || product.volume || '100ml');
    setActiveImageIdx(0);
    setQuantity(1);
  }, [product.name, product.volume, sizes]);

  const fetchReviews = () => {
    if (!product?.name) return;
    fetch(`/api/reviews?productName=${encodeURIComponent(product.name)}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setReviews(
            data.map((r: any) => ({
              author: r.customer,
              rating: Number(r.rating) || 5,
              text: r.comment,
              date:
                r.date ||
                new Date(r.created_at).toLocaleDateString('en-US', {
                  month: 'short',
                  year: 'numeric',
                }),
            }))
          );
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchReviews();
  }, [product?.name]);

  const images = useMemo(() => {
    const primary = product.image_url || product.image || '';
    const extra = Array.isArray(product.additional_images) ? product.additional_images : [];
    const list = [primary, ...extra].filter(Boolean);
    return Array.from(new Set(list)).map((u) => formatImageUrl(u));
  }, [product.image_url, product.image, product.additional_images]);

  // Auto-cycle product gallery images every 3.5s
  useEffect(() => {
    if (images.length <= 1 || isGalleryPaused) return;
    const id = setInterval(() => {
      setActiveImageIdx((prev) => (prev + 1) % images.length);
    }, 3500);
    return () => clearInterval(id);
  }, [images.length, isGalleryPaused]);

  const numericPrice = useMemo(() => {
    if (typeof product.price === 'number') return product.price;
    return parseFloat(String(product.price || '0').replace(/[^0-9.]/g, '')) || 0;
  }, [product.price]);

  const comparePrice =
    product.compare_at_price && Number(product.compare_at_price) > numericPrice
      ? Number(product.compare_at_price)
      : 0;
  const discountPct =
    comparePrice > numericPrice
      ? Math.round(((comparePrice - numericPrice) / comparePrice) * 100)
      : 0;

  const topNotes =
    product.top_notes && product.top_notes.length > 0
      ? product.top_notes
      : richData?.scent_notes?.top || richData?.top_notes || [];
  const heartNotes =
    product.heart_notes && product.heart_notes.length > 0
      ? product.heart_notes
      : richData?.scent_notes?.mid || richData?.heart_notes || [];
  const baseNotes =
    product.base_notes && product.base_notes.length > 0
      ? product.base_notes
      : richData?.scent_notes?.base || richData?.base_notes || [];

  const checkPills =
    Array.isArray(product.check_pills) && product.check_pills.length > 0
      ? product.check_pills
      : config.checkPills;

  const whyBullets =
    Array.isArray(product.why_bullets) && product.why_bullets.length > 0
      ? product.why_bullets
      : config.whyBullets;

  const journey =
    product.fragrance_journey &&
    (product.fragrance_journey.opening || product.fragrance_journey.heart || product.fragrance_journey.dry_down)
      ? product.fragrance_journey
      : richData?.fragrance_journey || config.defaultJourney;

  const specsEntries: { label: string; value: string }[] = useMemo(() => {
    const kf =
      product.key_features !== undefined && product.key_features !== null
        ? product.key_features
        : richData?.key_features;
    if (kf && typeof kf === 'object') {
      return Object.entries(kf).map(([k, v]) => ({
        label: k.replace(/_/g, ' '),
        value: String(v),
      }));
    }
    return config.defaultSpecs;
  }, [product.key_features, richData?.key_features, config.defaultSpecs]);

  const faqs =
    product.faqs !== undefined && product.faqs !== null
      ? product.faqs
      : Array.isArray(richData?.faqs) && richData.faqs.length > 0
      ? richData.faqs
      : config.defaultFaqs;

  const summaryText = product.hook || richData?.hook || product.description || '';
  const activeOffers = (config.offers || []).filter((o) => o.active !== false);
  const slug = encodeURIComponent(product.name.toLowerCase().trim().replace(/\s+/g, '-'));

  const handleAdd = (e: React.MouseEvent) => {
    addToCart(
      {
        name: product.name,
        category: product.category || 'Eau de Parfum',
        price: numericPrice,
        image: images[0] || '',
      },
      selectedSize,
      quantity,
      { x: e.clientX, y: e.clientY }
    );
    if (onAfterAddToCart) onAfterAddToCart();
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    addToCart(
      {
        name: product.name,
        category: product.category || 'Eau de Parfum',
        price: numericPrice,
        image: images[0] || '',
      },
      selectedSize,
      quantity,
      { x: e.clientX, y: e.clientY }
    );
    setIsCartOpen(true);
    if (onRequestClose) onRequestClose();
  };

  const handleCopyCode = (id: string, code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    applyCoupon(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
  };

  const toggleAcc = (key: string) => setOpenAcc((prev) => (prev === key ? null : key));

  return (
    <>
      <div className={`pps-split-grid ${mode === 'modal' ? 'is-modal' : ''}`}>
        {/* Left: Product Visual Gallery + Scent Pyramid */}
        <div
          className="pps-gallery-col"
          onMouseEnter={() => setIsGalleryPaused(true)}
          onMouseLeave={() => setIsGalleryPaused(false)}
          onTouchStart={() => setIsGalleryPaused(true)}
        >
          <div className="pps-main-image-card">
            {product.badge && <span className="pps-image-badge">{product.badge}</span>}
            {images[activeImageIdx] || images[0] ? (
              <img
                src={images[activeImageIdx] || images[0]}
                alt={`${product.name} by ETERNYX`}
                className="pps-main-img"
                referrerPolicy="no-referrer"
              />
            ) : null}
          </div>

          {images.length > 1 && (
            <div className="pps-thumbs-row">
              {images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  className={`pps-thumb-btn ${activeImageIdx === idx ? 'active' : ''}`}
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`View image ${idx + 1}`}
                >
                  <img src={img} alt={`${product.name} view ${idx + 1}`} referrerPolicy="no-referrer" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Image 2 Conversion Stack */}
        <div className="pps-info-col">
          {/* Header Row: Title + Volume Pill */}
          <div className="pps-title-bar">
            <div>
              <div className="pps-category-eyebrow">{product.category || 'Eau de Parfum'}</div>
              <h1 className="pps-title">{product.name}</h1>
            </div>
            <span className="pps-volume-pill">
              {(product.volume || selectedSize || '100 ml').toUpperCase()}
            </span>
          </div>

          {/* Price Row */}
          <div className="pps-price-bar" ref={priceRef}>
            <span className="pps-price-now">₹{numericPrice.toLocaleString('en-IN')}</span>
            {comparePrice > numericPrice && (
              <>
                <span className="pps-price-mrp">₹{comparePrice.toLocaleString('en-IN')}</span>
                <span className="pps-price-save">
                  Save ₹{(comparePrice - numericPrice).toLocaleString('en-IN')} ({discountPct}% OFF)
                </span>
              </>
            )}
            <div className="pps-rating-chip">
              <span>★</span>
              <span>
                {reviews.length > 0
                  ? (
                      reviews.reduce((a, c) => a + (c.rating || 5), 0) / reviews.length
                    ).toFixed(1)
                  : product.rating
                  ? Number(product.rating).toFixed(1)
                  : '4.8'}
              </span>
            </div>
          </div>

          {/* Size Pills */}
          {sizes.length > 1 && (
            <div className="pps-sizes-wrap">
              <div className="pps-field-label">Select Volume</div>
              <div className="pps-sizes-row">
                {sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`pps-size-btn ${selectedSize === sz ? 'active' : ''}`}
                    onClick={() => setSelectedSize(sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Wide CTA Row */}
          <div className="pps-cta-row">
            <div className="pps-qty-group">
              <span className="pps-qty-label">{config.quantityLabel || 'Quantity :'}</span>
              <div className="pps-qty-box">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>

            <button type="button" className="pps-btn-primary" onClick={handleAdd}>
              {config.addToCartLabel || 'Add to cart'}
            </button>

            <button type="button" className="pps-btn-buy" onClick={handleBuyNow}>
              {config.buyNowLabel || 'Buy Now'}
            </button>
          </div>

          {/* Scent Pyramid / Fragrance Notes (directly below purchase controls) */}
          {(topNotes.length > 0 || heartNotes.length > 0 || baseNotes.length > 0) && (
            <div className="pps-pyramid-card">
              <div className="pps-pyramid-label">{config.scentPyramidLabel || 'Scent Pyramid'}</div>
              <div className="pps-notes-stack">
                {topNotes.length > 0 && (
                  <div className="pps-note-row">
                    <span className="pps-note-tier">Top</span>
                    <div className="pps-note-pills-wrap">
                      {topNotes.map((n: string) => (
                        <span key={n} className="pps-note-pill">
                          {n}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {heartNotes.length > 0 && (
                  <div className="pps-note-row">
                    <span className="pps-note-tier">Heart</span>
                    <div className="pps-note-pills-wrap">
                      {heartNotes.map((n: string) => (
                        <span key={n} className="pps-note-pill">
                          {n}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {baseNotes.length > 0 && (
                  <div className="pps-note-row">
                    <span className="pps-note-tier">Base</span>
                    <div className="pps-note-pills-wrap">
                      {baseNotes.map((n: string) => (
                        <span key={n} className="pps-note-pill">
                          {n}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 4 Feature Check Pills */}
          {checkPills.length > 0 && (
            <div className="pps-check-pills">
              {checkPills.map((pill, i) => (
                <span key={i} className="pps-check-pill">
                  <span className="pps-check-icon">✓</span>
                  {pill}
                </span>
              ))}
            </div>
          )}

          {/* Concise Hook / Summary */}
          {summaryText && <p className="pps-summary-hook">{summaryText}</p>}

          {/* "Why choose..." Value Block */}
          {whyBullets.length > 0 && (
            <div className="pps-why-block">
              <h2 className="pps-why-heading">{config.whyTitle}</h2>
              <ul className="pps-why-list">
                {whyBullets.map((b, i) => (
                  <li key={i}>
                    <strong>{b.title}</strong> — {b.text}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 3-Column Live Urgency & Dispatch Strip */}
          <div className="pps-dispatch-strip">
            <div className="pps-dispatch-cell">
              <div className="pps-dispatch-top">
                <span className="pps-dispatch-icon">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </span>
                <span>{config.dispatchCutoffLabel}</span>
              </div>
              <div className="pps-dispatch-val countdown">{countdown}</div>
            </div>

            <div className="pps-dispatch-cell">
              <div className="pps-dispatch-top">
                <span className="pps-dispatch-icon">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="1" y="3" width="15" height="13" />
                    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                    <circle cx="5.5" cy="18.5" r="2.5" />
                    <circle cx="18.5" cy="18.5" r="2.5" />
                  </svg>
                </span>
                <span>{config.dispatchTimeLabel}</span>
              </div>
              <div className="pps-dispatch-val">{config.dispatchTimeValue}</div>
            </div>

            <div className="pps-dispatch-cell">
              <div className="pps-dispatch-top">
                <span className="pps-dispatch-icon">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </span>
                <span>{config.estDeliveryLabel}</span>
              </div>
              <div className="pps-dispatch-val">{config.estDeliveryValue}</div>
            </div>
          </div>

          {/* Shipping & Returns Links */}
          <div className="pps-policy-links">
            <button
              type="button"
              className="pps-policy-link-btn"
              onClick={() =>
                setPolicyDrawer((p) => (p === 'shipping' ? null : 'shipping'))
              }
            >
              {config.shippingLinkText}
            </button>
            <button
              type="button"
              className="pps-policy-link-btn"
              onClick={() =>
                setPolicyDrawer((p) => (p === 'returns' ? null : 'returns'))
              }
            >
              {config.returnsLinkText}
            </button>
          </div>

          {policyDrawer && (
            <div className="pps-policy-drawer">
              <div className="pps-policy-drawer-head">
                <span>
                  {policyDrawer === 'shipping'
                    ? config.shippingLinkText
                    : config.returnsLinkText}
                </span>
                <button
                  type="button"
                  className="pps-policy-drawer-close"
                  onClick={() => setPolicyDrawer(null)}
                >
                  ×
                </button>
              </div>
              <p style={{ margin: 0 }}>
                {policyDrawer === 'shipping'
                  ? config.shippingInfoContent
                  : config.returnsPolicyContent}
              </p>
            </div>
          )}

          {/* Expandable Accordions */}
          <div className="pps-accordions">
            {faqs.map((faq: { question: string; answer: string }, idx: number) => {
              const key = `faq-${idx}`;
              const isOpen = openAcc === key;
              return (
                <div key={key} className="pps-acc-item">
                  <button
                    type="button"
                    className="pps-acc-trigger"
                    onClick={() => toggleAcc(key)}
                  >
                    <span>{faq.question}</span>
                    <span className="pps-acc-sign">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && (
                    <div className="pps-acc-body">
                      <p style={{ margin: 0 }}>{faq.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}

            <div className="pps-acc-item">
              <button
                type="button"
                className="pps-acc-trigger"
                onClick={() => toggleAcc('journey')}
              >
                <span>{config.journeyAccordionTitle || 'Scent journey & longevity'}</span>
                <span className="pps-acc-sign">{openAcc === 'journey' ? '−' : '+'}</span>
              </button>
              {openAcc === 'journey' && (
                <div className="pps-acc-body">
                  <div className="pps-journey-mini">
                    <div className="pps-journey-step">
                      <span className="pps-journey-time">0–30 MIN</span>
                      <div>
                        <h4>The Opening</h4>
                        <p>{journey.opening}</p>
                      </div>
                    </div>
                    <div className="pps-journey-step">
                      <span className="pps-journey-time">30 MIN–3 HRS</span>
                      <div>
                        <h4>The Heart</h4>
                        <p>{journey.heart}</p>
                      </div>
                    </div>
                    <div className="pps-journey-step">
                      <span className="pps-journey-time">3 HRS+</span>
                      <div>
                        <h4>The Dry Down</h4>
                        <p>{journey.dry_down}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="pps-acc-item">
              <button
                type="button"
                className="pps-acc-trigger"
                onClick={() => toggleAcc('specs')}
              >
                <span>{config.specsAccordionTitle || 'Specifications & fragrance story'}</span>
                <span className="pps-acc-sign">{openAcc === 'specs' ? '−' : '+'}</span>
              </button>
              {openAcc === 'specs' && (
                <div className="pps-acc-body">
                  {product.description && (
                    <p style={{ margin: '0 0 12px' }}>{product.description}</p>
                  )}
                  <table className="pps-specs-grid">
                    <tbody>
                      {specsEntries.map((row, idx) => (
                        <tr key={idx}>
                          <td className="pps-spec-key">{row.label}</td>
                          <td className="pps-spec-val">{row.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Available Offers Coupon Tickets */}
          {activeOffers.length > 0 && (
            <div className="pps-offers-section">
              <div className="pps-offers-heading">
                <span className="pps-offers-bar" />
                <span>{config.offersHeading}</span>
              </div>
              <div className="pps-offers-stack">
                {activeOffers.map((offer) => (
                  <div key={offer.id} className="pps-offer-ticket">
                    <div className="pps-offer-left">
                      <div className="pps-offer-title">{offer.title}</div>
                      <div className="pps-offer-sub">{offer.subtitle}</div>
                    </div>
                    <div className="pps-offer-stub">
                      <span className="pps-offer-code">{offer.code}</span>
                      <button
                        type="button"
                        className="pps-copy-btn"
                        onClick={() => handleCopyCode(offer.id, offer.code)}
                      >
                        {copiedId === offer.id ? '✓ Copied & Applied' : '❐ Copy code'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Client Impressions / Reviews */}
          <div className="pps-reviews-box">
            <div className="pps-reviews-head">
              <div className="pps-pyramid-label" style={{ margin: 0 }}>
                {config.reviewsSectionLabel || 'Client Impressions'}
              </div>
              <button
                type="button"
                className="pps-write-review-btn"
                onClick={() => setIsWriteReviewOpen(true)}
              >
                {config.writeReviewBtnText || '✦ Write a Review'}
              </button>
            </div>

            {reviews.length > 0 ? (
              <div className="pps-review-list">
                {reviews.map((r, i) => (
                  <div key={i} className="pps-review-card">
                    <div className="pps-review-top">
                      <div className="pps-review-avatar">{r.author?.[0] || 'C'}</div>
                      <div>
                        <div className="pps-review-author">{r.author || 'Verified Customer'}</div>
                        <div className="pps-review-date">{r.date}</div>
                      </div>
                      <div className="pps-review-stars">{'★'.repeat(r.rating || 5)}</div>
                    </div>
                    <p className="pps-review-comment">{r.text}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="pps-reviews-empty">
                <p>No reviews yet for this fragrance.</p>
                <p className="sub">Be the first to share your olfactory experience.</p>
              </div>
            )}

            {mode === 'modal' && (
              <div className="pps-full-link-wrap">
                <Link
                  href={`/shop/${slug}`}
                  className="pps-full-link"
                  onClick={() => onRequestClose && onRequestClose()}
                >
                  Open Full Product Page →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile-only Floating Sticky Footer (appears after scrolling past inline CTA) */}
      {showMobileSticky && (
        <div className="pps-mobile-sticky-footer">
          <div className="pps-mobile-footer-top">
            <div className="pps-mobile-footer-price">
              <span>₹{(numericPrice * quantity).toLocaleString('en-IN')}</span>
              <span className="pps-mobile-footer-size">({selectedSize})</span>
            </div>
            <div className="pps-qty-group">
              <span className="pps-qty-label">{config.quantityLabel || 'Quantity :'}</span>
              <div className="pps-qty-box pps-mobile-qty-box">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>
          </div>
          <div className="pps-mobile-footer-actions">
            <button type="button" className="pps-btn-primary" onClick={handleAdd}>
              {config.addToCartLabel || 'Add to cart'}
            </button>
            <button type="button" className="pps-btn-buy" onClick={handleBuyNow}>
              {config.buyNowLabel || 'Buy Now'}
            </button>
          </div>
        </div>
      )}

      <WriteReviewModal
        productName={product.name}
        productId={product.id}
        isOpen={isWriteReviewOpen}
        onClose={() => setIsWriteReviewOpen(false)}
        onReviewSubmitted={fetchReviews}
      />
    </>
  );
}
