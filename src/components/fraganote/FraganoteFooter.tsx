'use client';

import { useState } from 'react';
import Link from 'next/link';
import { formatImageUrl } from '@/lib/formatImageUrl';
import SantaSleigh from '@/components/SantaSleigh';

export interface FooterLinkItem {
  label: string;
  url: string;
}

export interface FooterColumnItem {
  title: string;
  links: FooterLinkItem[];
}

export interface FooterSocialItem {
  id: string;
  platform: string; // 'instagram' | 'facebook' | 'linkedin' | 'youtube' | 'twitter' | 'whatsapp' | 'custom'
  url: string;
  iconUrl?: string;
}

export interface FooterProps {
  brandName?: string;
  tagline?: string;
  phone?: string;
  hours?: string;
  contactHeading?: string;
  subscribeEnabled?: boolean;
  subscribeTitle?: string;
  subscribeDesc?: string;
  columns?: FooterColumnItem[];
  bottomLinks?: FooterLinkItem[];
  copyright?: string;
  disclaimer?: string;
  socialItems?: FooterSocialItem[];
  social?: {
    instagram?: string;
    facebook?: string;
    linkedin?: string;
    youtube?: string;
    twitter?: string;
  };
}

const DEFAULT_COLUMNS: FooterColumnItem[] = [
  {
    title: 'Shop',
    links: [
      { label: 'Bestsellers', url: '/shop' },
      { label: 'New launches', url: '/shop' },
      { label: 'Gifting', url: '/shop' },
      { label: 'Combos', url: '/combos' },
    ],
  },
  {
    title: 'About',
    links: [
      { label: 'About us', url: '/story' },
      { label: 'Careers', url: '/contact' },
      { label: 'FAQs', url: '/contact' },
      { label: 'Our Philosophy', url: '/story' },
    ],
  },
  {
    title: 'Need help?',
    links: [
      { label: 'Track order', url: '/track' },
      { label: 'Shipping & Delivery', url: '/terms' },
      { label: 'Return & refund policy', url: '/terms' },
      { label: 'Privacy policy', url: '/privacy' },
    ],
  },
];

function renderSocialGlyph(platform: string) {
  const key = (platform || '').toLowerCase();
  if (key.includes('insta')) {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
      </svg>
    );
  }
  if (key.includes('face')) {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
      </svg>
    );
  }
  if (key.includes('link')) {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
        <rect x="2" y="9" width="4" height="12"></rect>
        <circle cx="4" cy="4" r="2"></circle>
      </svg>
    );
  }
  if (key.includes('you')) {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path>
        <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon>
      </svg>
    );
  }
  if (key.includes('twit') || key === 'x') {
    return (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4l11.733 16h4.267l-11.733 -16z"></path>
        <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772"></path>
      </svg>
    );
  }
  if (key.includes('whats')) {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="2" y1="12" x2="22" y2="12"></line>
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
    </svg>
  );
}

export default function FraganoteFooter({
  brandName = 'ETERNYX',
  tagline = 'Memories • Feelings • Notes • Fragrances',
  phone = '+91 92796 81063',
  hours = 'Timing: 10:00am to 7:00pm, Monday to Friday',
  contactHeading = 'Contact us',
  subscribeEnabled = true,
  subscribeTitle = 'Subscribe',
  subscribeDesc = 'Enter your email below to be the first to know about new collections and product launches.',
  columns = DEFAULT_COLUMNS,
  bottomLinks = [],
  copyright = '',
  disclaimer = '',
  socialItems,
  social = {},
}: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    setTimeout(() => {
      setEmail('');
      setSubscribed(false);
    }, 4000);
  };

  const navColumns = Array.isArray(columns) && columns.length > 0 ? columns : DEFAULT_COLUMNS;

  const resolvedSocials: FooterSocialItem[] =
    Array.isArray(socialItems) && socialItems.length > 0
      ? socialItems.filter((item) => Boolean(item.url && item.url.trim()))
      : [
          { id: 'ig', platform: 'Instagram', url: social.instagram || 'https://instagram.com' },
          { id: 'fb', platform: 'Facebook', url: social.facebook || 'https://facebook.com' },
          { id: 'li', platform: 'LinkedIn', url: social.linkedin || 'https://linkedin.com' },
          { id: 'yt', platform: 'YouTube', url: social.youtube || 'https://youtube.com' },
          ...(social.twitter ? [{ id: 'tw', platform: 'Twitter', url: social.twitter }] : []),
        ];

  const colTemplate = subscribeEnabled
    ? `1.8fr repeat(${navColumns.length}, minmax(120px, 1fr)) 1.4fr`
    : `repeat(${navColumns.length}, minmax(140px, 1fr)) 1.4fr`;

  return (
    <footer className="fraganote-footer">
      <SantaSleigh variant="footer" />
      <div className="container">
        {/* Top Grid */}
        <div className="footer-grid" style={{ gridTemplateColumns: colTemplate }}>
          {/* Column 1: Newsletter */}
          {subscribeEnabled && (
            <div className="footer-col newsletter-col">
              <h4 className="footer-heading">{subscribeTitle}</h4>
              <p className="newsletter-desc">{subscribeDesc}</p>
              <form onSubmit={handleSubscribe} className="newsletter-form">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="newsletter-input"
                  required
                />
                <button type="submit" className="newsletter-submit-btn" aria-label="Subscribe">
                  {subscribed ? '✓' : '↗'}
                </button>
              </form>
              {subscribed && (
                <span className="subscribe-success">Thank you for subscribing!</span>
              )}
            </div>
          )}

          {/* Dynamic Admin Columns */}
          {navColumns.map((col, colIdx) => (
            <div key={`${col.title}-${colIdx}`} className="footer-col">
              <h4 className="footer-heading">{col.title}</h4>
              <ul className="footer-links">
                {(col.links || []).map((lnk, linkIdx) => {
                  const href = lnk.url || '#';
                  const isExternal = href.startsWith('http://') || href.startsWith('https://');
                  return (
                    <li key={`${lnk.label}-${linkIdx}`}>
                      {isExternal ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="footer-link"
                          style={{ color: '#A89F9B', textDecoration: 'none' }}
                        >
                          {lnk.label}
                        </a>
                      ) : (
                        <Link
                          href={href}
                          className="footer-link"
                          style={{ color: '#A89F9B', textDecoration: 'none' }}
                        >
                          {lnk.label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          {/* Contact Column */}
          <div className="footer-col contact-col">
            <h4 className="footer-heading">{contactHeading}</h4>
            {phone && (
              <a
                href={`tel:${phone.replace(/[^+\d]/g, '')}`}
                className="contact-phone"
                style={{ color: '#F4FAFF', textDecoration: 'none' }}
              >
                {phone}
              </a>
            )}
            {hours && <p className="contact-hours">{hours}</p>}
          </div>
        </div>

        {/* Brand Center Section */}
        <div className="footer-brand-section">
          <Link href="/" className="footer-wordmark" style={{ color: '#F4FAFF', textDecoration: 'none' }}>
            {brandName}
          </Link>
          {tagline && <p className="footer-tagline">{tagline}</p>}

          {/* Dynamic Social Icons */}
          {resolvedSocials.length > 0 && (
            <div className="footer-social-row">
              {resolvedSocials.map((item) => {
                const customIcon = item.iconUrl ? formatImageUrl(item.iconUrl) : '';
                return (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-icon-btn"
                    aria-label={item.platform}
                    title={item.platform}
                  >
                    {customIcon ? (
                      <img
                        src={customIcon}
                        alt={item.platform}
                        className="custom-social-icon-img"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      renderSocialGlyph(item.platform)
                    )}
                  </a>
                );
              })}
            </div>
          )}
        </div>

        {/* Optional Bottom Legal Links & Copyright (kept cleanly outside .footer-brand-section) */}
        {(bottomLinks.length > 0 || copyright || disclaimer) && (
          <div className="footer-legal-block">
            {bottomLinks.length > 0 && (
              <div className="footer-bottom-links">
                {bottomLinks.map((bLink, i) => (
                  <Link
                    key={`${bLink.label}-${i}`}
                    href={bLink.url || '#'}
                    className="footer-bottom-link"
                    style={{ color: '#A89F9B', textDecoration: 'none', fontSize: '0.76rem' }}
                  >
                    {bLink.label}
                  </Link>
                ))}
              </div>
            )}
            {disclaimer && <p className="footer-disclaimer">{disclaimer}</p>}
            {copyright && <p className="footer-copyright">{copyright}</p>}
          </div>
        )}
      </div>

      <style jsx>{`
        .fraganote-footer {
          position: relative;
          overflow: hidden;
          background: linear-gradient(180deg, #9B1C2E 0%, #68111E 100%);
          border-top: 2px solid #F7D97E;
          color: #FFF5F6;
          padding: 80px 0 46px 0;
          font-family: var(--font-sans, system-ui);
        }
        .container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 20px;
        }
        .footer-grid {
          display: grid;
          gap: 36px;
          margin-bottom: 64px;
        }
        @media (max-width: 1024px) {
          .footer-grid {
            grid-template-columns: repeat(3, 1fr) !important;
            gap: 28px;
          }
          .newsletter-col {
            grid-column: span 3;
            margin-bottom: 12px;
          }
        }
        @media (max-width: 640px) {
          .footer-grid {
            grid-template-columns: 1fr !important;
            gap: 28px;
          }
          .newsletter-col {
            grid-column: span 1;
          }
        }
        .footer-heading {
          font-size: 0.95rem;
          font-weight: 800;
          color: #F4FAFF;
          margin: 0 0 18px 0;
          letter-spacing: 0.04em;
        }
        .newsletter-desc {
          font-size: 0.85rem;
          color: #A89F9B;
          line-height: 1.5;
          margin-bottom: 18px;
          max-width: 280px;
        }
        .newsletter-form {
          display: flex;
          align-items: center;
          background: #FFF5F6;
          border-radius: 9999px;
          padding: 4px 6px 4px 18px;
          max-width: 320px;
        }
        .newsletter-input {
          background: transparent;
          border: none;
          outline: none;
          font-size: 0.85rem;
          color: #2B1418;
          flex-grow: 1;
          padding: 8px 0;
        }
        .newsletter-input::placeholder {
          color: #7A6E6A;
        }
        .newsletter-submit-btn {
          background: #C81E32;
          color: #FFFFFF;
          border: none;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1rem;
          cursor: pointer;
          transition: background 0.2s ease;
        }
        .newsletter-submit-btn:hover {
          background: #C47E42;
        }
        .subscribe-success {
          display: block;
          color: #4ade80;
          font-size: 0.78rem;
          margin-top: 8px;
        }
        .footer-links {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .footer-links :global(a),
        .footer-links :global(a:link),
        .footer-links :global(a:visited),
        .footer-links li a,
        .footer-links li a:link,
        .footer-links li a:visited,
        .footer-link,
        .footer-link:link,
        .footer-link:visited {
          color: #A89F9B !important;
          text-decoration: none !important;
          font-size: 0.85rem;
          transition: color 0.2s ease;
          display: inline-block;
        }
        .footer-links :global(a:hover),
        .footer-links :global(a:focus),
        .footer-links li a:hover,
        .footer-links li a:focus,
        .footer-link:hover,
        .footer-link:focus {
          color: #C81E32 !important;
          text-decoration: none !important;
        }
        .contact-phone {
          display: inline-block;
          font-size: 0.95rem;
          font-weight: 700;
          color: #F4FAFF !important;
          text-decoration: none !important;
          margin: 0 0 8px 0;
          transition: color 0.2s ease;
        }
        .contact-phone:hover {
          color: #C81E32 !important;
        }
        .contact-hours {
          font-size: 0.82rem;
          color: #A89F9B;
          line-height: 1.45;
        }
        .footer-brand-section {
          border-top: 1px solid rgba(242, 249, 255, 0.12);
          padding-top: 48px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 14px;
        }
        .footer-brand-section :global(a.footer-wordmark),
        .footer-brand-section :global(a.footer-wordmark:link),
        .footer-brand-section :global(a.footer-wordmark:visited),
        .footer-wordmark,
        .footer-wordmark:link,
        .footer-wordmark:visited {
          font-family: var(--font-sans, system-ui);
          font-size: 2.2rem;
          font-weight: 900;
          letter-spacing: 0.16em;
          color: #F4FAFF !important;
          text-decoration: none !important;
          text-transform: uppercase;
          transition: color 0.2s ease;
          display: inline-block;
        }
        .footer-brand-section :global(a.footer-wordmark:hover),
        .footer-brand-section :global(a.footer-wordmark:focus),
        .footer-wordmark:hover,
        .footer-wordmark:focus {
          color: #C81E32 !important;
          text-decoration: none !important;
        }
        .footer-tagline {
          font-size: 0.82rem;
          color: #A89F9B;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        .footer-social-row {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-top: 8px;
        }
        .social-icon-btn {
          color: #F4FAFF;
          opacity: 0.78;
          transition: opacity 0.2s ease, transform 0.2s ease, color 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .social-icon-btn:hover {
          opacity: 1;
          color: #C81E32;
          transform: translateY(-2px);
        }
        .custom-social-icon-img {
          width: 20px;
          height: 20px;
          object-fit: contain;
          border-radius: 4px;
        }
        .footer-legal-block {
          margin: 20px auto 0 auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 10px;
          max-width: 780px;
        }
        .footer-bottom-links {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 18px;
        }
        .footer-bottom-links :global(a) {
          font-size: 0.76rem;
          color: #A89F9B !important;
          text-decoration: none !important;
        }
        .footer-bottom-links :global(a:hover) {
          color: #C81E32 !important;
        }
        .footer-disclaimer {
          font-size: 0.72rem;
          color: #7A6E6A;
          line-height: 1.5;
          margin: 4px 0 0 0;
        }
        .footer-copyright {
          font-size: 0.75rem;
          color: #A89F9B;
          margin: 2px 0 0 0;
        }
      `}</style>
    </footer>
  );
}
