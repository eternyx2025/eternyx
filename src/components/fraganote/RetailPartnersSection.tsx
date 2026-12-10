'use client';

import { HomepageRetailPartner } from '@/lib/types';
import { formatImageUrl } from '@/lib/formatImageUrl';

interface RetailPartnersProps {
  partners?: HomepageRetailPartner[];
  title?: string;
}

export default function RetailPartnersSection({
  partners = [],
  title = "WE'RE ALSO AVAILABLE AT",
}: RetailPartnersProps) {
  if (!partners || partners.length === 0) return null;

  const repeatCount = Math.max(2, Math.ceil(10 / partners.length));
  const loopList = Array.from({ length: repeatCount }, () => partners).flat();

  return (
    <section className="fraganote-retail-section">
      <div className="container">
        <h3 className="retail-title">{title}</h3>
      </div>

      <div className="retail-marquee-wrapper">
        <div className="retail-marquee-group">
          {loopList.map((partner, idx) => {
            const logoSrc = partner.logoUrl ? formatImageUrl(partner.logoUrl) : '';
            return (
              <a
                key={`g1-${partner.id || idx}-${idx}`}
                href={partner.url || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="retail-logo-item"
                title={partner.name}
              >
                {logoSrc ? (
                  <img
                    src={logoSrc}
                    alt={partner.name}
                    className="partner-logo-img"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="partner-name-text">{partner.text || partner.name}</span>
                )}
              </a>
            );
          })}
        </div>
        <div className="retail-marquee-group" aria-hidden="true">
          {loopList.map((partner, idx) => {
            const logoSrc = partner.logoUrl ? formatImageUrl(partner.logoUrl) : '';
            return (
              <a
                key={`g2-${partner.id || idx}-${idx}`}
                href={partner.url || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="retail-logo-item"
                title={partner.name}
              >
                {logoSrc ? (
                  <img
                    src={logoSrc}
                    alt={partner.name}
                    className="partner-logo-img"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="partner-name-text">{partner.text || partner.name}</span>
                )}
              </a>
            );
          })}
        </div>
      </div>

      <style jsx>{`
        .fraganote-retail-section {
          background: #F2F9FF;
          padding: 36px 0 28px 0;
          border-top: 1px solid #DCECF9;
          border-bottom: 1px solid #DCECF9;
          overflow: hidden;
        }
        .container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 16px;
          text-align: center;
        }
        .retail-title {
          font-family: var(--font-sans, system-ui);
          font-size: 0.95rem;
          font-weight: 800;
          color: #1A1617;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          margin: 0 0 24px 0;
        }
        .retail-marquee-wrapper {
          display: flex;
          width: 100%;
          overflow: hidden;
          user-select: none;
          gap: 56px;
          padding: 6px 0;
          mask-image: linear-gradient(to right, transparent, black 8%, black 92%, transparent);
          -webkit-mask-image: linear-gradient(to right, transparent, black 8%, black 92%, transparent);
        }
        .retail-marquee-group {
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: space-around;
          gap: 56px;
          min-width: 100%;
          animation: retailMarquee 28s linear infinite;
          will-change: transform;
        }
        .retail-marquee-wrapper:hover .retail-marquee-group {
          animation-play-state: paused;
        }
        @keyframes retailMarquee {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(calc(-100% - 56px));
          }
        }
        .retail-logo-item {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
          opacity: 1;
          flex-shrink: 0;
          transition: transform 0.2s ease;
        }
        .retail-logo-item:hover {
          transform: scale(1.08);
        }
        .partner-name-text {
          font-family: var(--font-sans, system-ui);
          font-size: 1.35rem;
          font-weight: 800;
          letter-spacing: -0.02em;
          color: #1A1617;
          transition: color 0.2s ease;
        }
        .retail-logo-item:hover .partner-name-text {
          color: #D99458;
        }
        .partner-logo-img {
          height: 26px;
          max-width: 112px;
          object-fit: contain;
          filter: saturate(1.1);
        }
        @media (max-width: 768px) {
          .retail-marquee-wrapper,
          .retail-marquee-group {
            gap: 36px;
          }
          @keyframes retailMarquee {
            from {
              transform: translateX(0);
            }
            to {
              transform: translateX(calc(-100% - 36px));
            }
          }
          .partner-logo-img {
            height: 22px;
            max-width: 96px;
          }
          .partner-name-text {
            font-size: 1.1rem;
          }
        }
      `}</style>
    </section>
  );
}

