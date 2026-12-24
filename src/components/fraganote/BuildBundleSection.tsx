'use client';

import { useState } from 'react';
import { HomepageBundleCard, HydratedCombo } from '@/lib/types';
import { formatImageUrl } from '@/lib/formatImageUrl';
import CombosModal from './CombosModal';

interface BuildBundleSectionProps {
  bundles?: HomepageBundleCard[];
  combos?: HydratedCombo[];
  title?: string;
}

export default function BuildBundleSection({
  bundles = [],
  combos = [],
  title = 'BUILD YOUR BUNDLE',
}: BuildBundleSectionProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const primaryCard = bundles[0] || {
    id: '1',
    title: 'CURATED PERFUME COMBOS & DUOS',
    subtitle: 'EXPLORE ADMIN-CRAFTED BUNDLES & SAVE',
    buttonText: 'EXPLORE COMBOS →',
    buttonUrl: '/combos',
    imageUrl: '/images/wide-lineup.png',
  };

  const rawImg = primaryCard.imageUrl || '';
  const isLegacyStock =
    rawImg.includes('images.unsplash.com/photo-1592945403244') ||
    rawImg.includes('images.unsplash.com/photo-1547887537');
  const imgSrc = !isLegacyStock && rawImg ? formatImageUrl(rawImg) : '/images/wide-lineup.png';

  const activeCountLabel =
    combos.length > 0
      ? `${combos.length} ${combos.length === 1 ? 'CURATED COMBO' : 'CURATED COMBOS'} LIVE`
      : 'ETERNYX EXCLUSIVE SETS';

  return (
    <section className="fraganote-bundle-section">
      <div className="container">
        <h2 className="section-title">{title}</h2>

        <div
          role="button"
          tabIndex={0}
          className="single-bundle-hero"
          onClick={() => setIsModalOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setIsModalOpen(true);
            }
          }}
        >
          <img
            src={imgSrc}
            alt={primaryCard.title}
            className="bundle-bg-image"
            referrerPolicy="no-referrer"
          />
          <div className="bundle-overlay" />

          <div className="bundle-content">
            <span className="bundle-live-pill">
              <span className="live-dot" />
              {activeCountLabel}
            </span>

            <h3 className="bundle-heading">{primaryCard.title}</h3>

            {primaryCard.subtitle && (
              <p className="bundle-discount-badge">{primaryCard.subtitle}</p>
            )}

            <button
              type="button"
              className="bundle-cta-btn"
              onClick={(e) => {
                e.stopPropagation();
                setIsModalOpen(true);
              }}
            >
              {primaryCard.buttonText || 'EXPLORE COMBOS →'}
            </button>
          </div>
        </div>
      </div>

      <CombosModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialCombos={combos}
      />

      <style jsx>{`
        .fraganote-bundle-section {
          background: linear-gradient(180deg, #FFF5F6 0%, #FCE8EC 50%, #FFF5F6 100%);
          padding: 32px 0;
          border-top: 1px solid #F6D0D6;
          border-bottom: 1px solid #F6D0D6;
        }
        .container {
          max-width: 1240px;
          margin: 0 auto;
          padding: 0 20px;
        }
        .section-title {
          font-family: var(--font-sans, system-ui);
          font-size: 1.85rem;
          font-weight: 900;
          color: #2B1418;
          text-align: center;
          letter-spacing: -0.02em;
          text-transform: uppercase;
          margin: 0 0 18px 0;
        }
        .single-bundle-hero {
          position: relative;
          height: 360px;
          width: 100%;
          border-radius: 26px;
          overflow: hidden;
          background: #7F1D1D;
          border: 2px solid rgba(212, 175, 55, 0.6);
          box-shadow: 0 20px 46px rgba(14, 38, 28, 0.24);
          cursor: pointer;
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s ease;
        }
        .single-bundle-hero:hover {
          transform: translateY(-4px);
          box-shadow: 0 28px 56px rgba(26, 22, 23, 0.22);
        }
        .bundle-bg-image {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .single-bundle-hero:hover .bundle-bg-image {
          transform: scale(1.04);
        }
        .bundle-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            90deg,
            rgba(20, 17, 18, 0.9) 0%,
            rgba(20, 17, 18, 0.68) 48%,
            rgba(20, 17, 18, 0.2) 100%
          );
          z-index: 1;
        }
        .bundle-content {
          position: relative;
          height: 100%;
          z-index: 2;
          padding: 40px 44px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
          max-width: 600px;
        }
        .bundle-live-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(255, 255, 255, 0.12);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(255, 255, 255, 0.22);
          color: #FFE0C2;
          font-size: 0.7rem;
          font-weight: 800;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          padding: 6px 14px;
          border-radius: 9999px;
          margin-bottom: 16px;
        }
        .live-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #C81E32;
          box-shadow: 0 0 8px #C81E32;
        }
        .bundle-heading {
          font-family: var(--font-sans, system-ui);
          font-size: 2rem;
          font-weight: 900;
          color: #F4FAFF;
          line-height: 1.15;
          letter-spacing: -0.02em;
          text-transform: uppercase;
          margin: 0 0 10px 0;
        }
        .bundle-discount-badge {
          color: #C81E32;
          font-size: 0.95rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          margin: 0 0 24px 0;
        }
        .bundle-cta-btn {
          background: #C81E32;
          color: #FFFFFF;
          border: none;
          padding: 13px 28px;
          border-radius: 9999px;
          font-family: var(--font-sans, system-ui);
          font-size: 0.84rem;
          font-weight: 900;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          cursor: pointer;
          box-shadow: 0 8px 22px rgba(217, 148, 88, 0.35);
          transition: background 0.2s ease, transform 0.15s ease;
        }
        .bundle-cta-btn:hover {
          background: #FFF5F6;
          transform: scale(1.03);
        }
        @media (max-width: 768px) {
          .section-title {
            font-size: 1.45rem;
          }
          .single-bundle-hero {
            height: 310px;
            border-radius: 20px;
          }
          .bundle-overlay {
            background: linear-gradient(
              to top,
              rgba(20, 17, 18, 0.92) 0%,
              rgba(20, 17, 18, 0.55) 60%,
              rgba(20, 17, 18, 0.2) 100%
            );
          }
          .bundle-content {
            padding: 26px 22px;
            justify-content: flex-end;
          }
          .bundle-heading {
            font-size: 1.45rem;
          }
        }
      `}</style>
    </section>
  );
}

