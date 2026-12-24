'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

const SNOWFLAKES = [
  { left: '2%', glyph: '❄', size: 17, dur: '11s', delay: '-1s', opacity: 0.9, color: '#FFFFFF' },
  { left: '6%', glyph: '❅', size: 14, dur: '15s', delay: '-5s', opacity: 0.82, color: '#F9B4BE' },
  { left: '10%', glyph: '❆', size: 21, dur: '13s', delay: '-9s', opacity: 0.86, color: '#FFFFFF' },
  { left: '14%', glyph: '❄', size: 13, dur: '16s', delay: '-3s', opacity: 0.8, color: '#E8B8C0' },
  { left: '18%', glyph: '❅', size: 19, dur: '12s', delay: '-7s', opacity: 0.88, color: '#FFFFFF' },
  { left: '22%', glyph: '❄', size: 15, dur: '17s', delay: '-12s', opacity: 0.82, color: '#F6C2CA' },
  { left: '26%', glyph: '❆', size: 22, dur: '14s', delay: '-2s', opacity: 0.78, color: '#FFFFFF' },
  { left: '30%', glyph: '❄', size: 16, dur: '12.5s', delay: '-8s', opacity: 0.9, color: '#F9B4BE' },
  { left: '34%', glyph: '❅', size: 18, dur: '15.5s', delay: '-4s', opacity: 0.82, color: '#FFFFFF' },
  { left: '38%', glyph: '❄', size: 12, dur: '18s', delay: '-11s', opacity: 0.76, color: '#E8B8C0' },
  { left: '42%', glyph: '❆', size: 22, dur: '13.5s', delay: '-6s', opacity: 0.86, color: '#FFFFFF' },
  { left: '46%', glyph: '❄', size: 15, dur: '11.5s', delay: '-10s', opacity: 0.88, color: '#F6C2CA' },
  { left: '50%', glyph: '❅', size: 20, dur: '16.5s', delay: '-1.5s', opacity: 0.82, color: '#FFFFFF' },
  { left: '54%', glyph: '❄', size: 13, dur: '14.5s', delay: '-13s', opacity: 0.8, color: '#F9B4BE' },
  { left: '58%', glyph: '❆', size: 23, dur: '17.5s', delay: '-4.5s', opacity: 0.76, color: '#FFFFFF' },
  { left: '62%', glyph: '❄', size: 16, dur: '12s', delay: '-9.5s', opacity: 0.9, color: '#E8B8C0' },
  { left: '66%', glyph: '❅', size: 14, dur: '15s', delay: '-2.5s', opacity: 0.84, color: '#FFFFFF' },
  { left: '70%', glyph: '❄', size: 21, dur: '13s', delay: '-7.5s', opacity: 0.85, color: '#F6C2CA' },
  { left: '74%', glyph: '❆', size: 15, dur: '16s', delay: '-12.5s', opacity: 0.8, color: '#FFFFFF' },
  { left: '78%', glyph: '❄', size: 19, dur: '11.8s', delay: '-5.5s', opacity: 0.9, color: '#F9B4BE' },
  { left: '82%', glyph: '❅', size: 13, dur: '14.2s', delay: '-0.5s', opacity: 0.8, color: '#FFFFFF' },
  { left: '86%', glyph: '❄', size: 22, dur: '16.8s', delay: '-8.5s', opacity: 0.84, color: '#E8B8C0' },
  { left: '90%', glyph: '❆', size: 15, dur: '12.8s', delay: '-3.5s', opacity: 0.88, color: '#FFFFFF' },
  { left: '94%', glyph: '❄', size: 18, dur: '15.2s', delay: '-11.5s', opacity: 0.82, color: '#F6C2CA' },
  { left: '97%', glyph: '❅', size: 14, dur: '13.8s', delay: '-6.5s', opacity: 0.82, color: '#FFFFFF' },
];

const BULB_COLORS = ['#FFFFFF', '#FF6B7A', '#FFD166', '#FFFFFF'];

type GiftShape = 'square' | 'tall' | 'wide' | 'round' | 'mini';

const FALLING_GIFTS: {
  left: string;
  shape: GiftShape;
  size: number;
  dur: string;
  delay: string;
  rot: string;
}[] = [
  { left: '7%', shape: 'square', size: 32, dur: '6.8s', delay: '0s', rot: '-18deg' },
  { left: '16%', shape: 'tall', size: 28, dur: '7.6s', delay: '0.7s', rot: '16deg' },
  { left: '27%', shape: 'wide', size: 34, dur: '6.5s', delay: '1.4s', rot: '-12deg' },
  { left: '38%', shape: 'round', size: 30, dur: '7.9s', delay: '0.3s', rot: '22deg' },
  { left: '49%', shape: 'mini', size: 24, dur: '6.2s', delay: '1.8s', rot: '-24deg' },
  { left: '60%', shape: 'square', size: 30, dur: '7.4s', delay: '0.9s', rot: '14deg' },
  { left: '70%', shape: 'wide', size: 32, dur: '6.9s', delay: '1.6s', rot: '-16deg' },
  { left: '80%', shape: 'tall', size: 29, dur: '7.8s', delay: '0.4s', rot: '20deg' },
  { left: '89%', shape: 'round', size: 28, dur: '6.7s', delay: '1.2s', rot: '-14deg' },
  { left: '94%', shape: 'mini', size: 26, dur: '7.2s', delay: '2.1s', rot: '18deg' },
];

const GIFT_INTERVAL_MS = 120_000; // Every 2 minutes
const GIFT_SHOWER_DURATION_MS = 13_000;

function GiftBoxSvg({ shape, size }: { shape: GiftShape; size: number }) {
  if (shape === 'tall') {
    return (
      <svg width={size} height={size * 1.2} viewBox="0 0 36 44" fill="none" aria-hidden="true">
        <path d="M18 11 C13 3 8 5 11 11 Z" fill="#FFF5F6" stroke="#C81E32" strokeWidth="1" />
        <path d="M18 11 C23 3 28 5 25 11 Z" fill="#FFF5F6" stroke="#C81E32" strokeWidth="1" />
        <rect x="6" y="16" width="24" height="25" rx="2.5" fill="#7F1D1D" stroke="#F7D97E" strokeWidth="1.2" />
        <rect x="4" y="11" width="28" height="6" rx="1.8" fill="#9B1C2E" stroke="#F7D97E" strokeWidth="1.1" />
        <rect x="16" y="11" width="4" height="30" fill="#FFF5F6" />
        <circle cx="18" cy="11" r="2.2" fill="#F7D97E" />
      </svg>
    );
  }
  if (shape === 'wide') {
    return (
      <svg width={size * 1.2} height={size * 0.9} viewBox="0 0 44 34" fill="none" aria-hidden="true">
        <path d="M22 9 C16 2 11 4 15 9 Z" fill="#C81E32" />
        <path d="M22 9 C28 2 33 4 29 9 Z" fill="#C81E32" />
        <rect x="4" y="14" width="36" height="17" rx="2.5" fill="#FFF5F6" stroke="#C81E32" strokeWidth="1.4" />
        <rect x="2" y="9" width="40" height="6" rx="1.8" fill="#FDECEF" stroke="#C81E32" strokeWidth="1.2" />
        <rect x="20" y="9" width="4" height="22" fill="#C81E32" />
        <rect x="4" y="21" width="36" height="3" fill="#F7D97E" opacity="0.85" />
        <circle cx="22" cy="9" r="2.2" fill="#F7D97E" />
      </svg>
    );
  }
  if (shape === 'round') {
    return (
      <svg width={size} height={size} viewBox="0 0 38 38" fill="none" aria-hidden="true">
        <path d="M19 10 C13 3 9 5 13 10 Z" fill="#F7D97E" stroke="#B45309" strokeWidth="0.9" />
        <path d="M19 10 C25 3 29 5 25 10 Z" fill="#F7D97E" stroke="#B45309" strokeWidth="0.9" />
        <ellipse cx="19" cy="24" rx="14" ry="11" fill="#C81E32" stroke="#F7D97E" strokeWidth="1.2" />
        <rect x="5" y="14" width="28" height="6" rx="3" fill="#9B1C2E" stroke="#F7D97E" strokeWidth="1.1" />
        <rect x="17" y="14" width="4" height="21" fill="#F7D97E" />
        <circle cx="19" cy="10" r="2.2" fill="#FFFFFF" />
      </svg>
    );
  }
  if (shape === 'mini') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M16 9 C12 3 8 5 11 9 Z" fill="#C81E32" />
        <path d="M16 9 C20 3 24 5 21 9 Z" fill="#C81E32" />
        <rect x="6" y="13" width="20" height="16" rx="2.5" fill="#F7D97E" stroke="#B45309" strokeWidth="1.2" />
        <rect x="4" y="9" width="24" height="5" rx="1.5" fill="#FDE68A" stroke="#B45309" strokeWidth="1" />
        <rect x="14.5" y="9" width="3" height="20" fill="#C81E32" />
        <rect x="6" y="19.5" width="20" height="3" fill="#C81E32" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 38 38" fill="none" aria-hidden="true">
      <path d="M19 10 C13 2 8 4 12 10 Z" fill="#F7D97E" stroke="#B45309" strokeWidth="0.9" />
      <path d="M19 10 C25 2 30 4 26 10 Z" fill="#F7D97E" stroke="#B45309" strokeWidth="0.9" />
      <rect x="5" y="15" width="28" height="20" rx="2.5" fill="#C81E32" stroke="#F7D97E" strokeWidth="1.2" />
      <rect x="3" y="10" width="32" height="6" rx="1.8" fill="#B91C2C" stroke="#F7D97E" strokeWidth="1.1" />
      <rect x="17" y="10" width="4" height="25" fill="#F7D97E" />
      <rect x="5" y="23.5" width="28" height="3.2" fill="#F7D97E" />
      <circle cx="19" cy="10" r="2.2" fill="#FFF5F6" />
    </svg>
  );
}

export default function ChristmasThemeLayer() {
  const pathname = usePathname();
  const [showGifts, setShowGifts] = useState(false);

  useEffect(() => {
    if (pathname?.startsWith('/admin')) return;

    let hideTimer: ReturnType<typeof setTimeout> | undefined;

    const triggerShower = () => {
      setShowGifts(true);
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => setShowGifts(false), GIFT_SHOWER_DURATION_MS);
    };

    // Initial short shower after load so visitors see it once, then every 2 minutes
    const initialTimer = setTimeout(triggerShower, 3500);
    const intervalId = setInterval(triggerShower, GIFT_INTERVAL_MS);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(intervalId);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, [pathname]);

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <>
      {/* Top Festive Red & White Fairy Lights Trim */}
      <div className="xmas-garland-wrap" aria-hidden="true">
        <div className="xmas-lights-row">
          {Array.from({ length: 22 }).map((_, i) => (
            <span
              key={i}
              className="xmas-fairy-bulb"
              style={{
                backgroundColor: BULB_COLORS[i % BULB_COLORS.length],
                boxShadow: `0 0 8px 2px ${BULB_COLORS[i % BULB_COLORS.length]}`,
                animationDelay: `${(i % 4) * 0.4}s`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Clearly Visible Snowfall across light red & white background */}
      <div className="xmas-snow-layer" aria-hidden="true">
        {SNOWFLAKES.map((flake, i) => (
          <span
            key={i}
            className="xmas-flake"
            style={{
              left: flake.left,
              fontSize: `${flake.size}px`,
              color: flake.color,
              animationDuration: flake.dur,
              animationDelay: flake.delay,
              opacity: flake.opacity,
            }}
          >
            {flake.glyph}
          </span>
        ))}
      </div>

      {/* Periodic Falling Christmas Gift Boxes (every 2 minutes) */}
      {showGifts && (
        <div className="xmas-gift-layer" aria-hidden="true">
          {FALLING_GIFTS.map((gift, i) => (
            <span
              key={i}
              className="xmas-gift-drop"
              style={
                {
                  left: gift.left,
                  animationDuration: gift.dur,
                  animationDelay: gift.delay,
                  '--gift-rot': gift.rot,
                } as React.CSSProperties
              }
            >
              <GiftBoxSvg shape={gift.shape} size={gift.size} />
            </span>
          ))}
        </div>
      )}

      <style jsx global>{`
        .xmas-garland-wrap {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: 8px;
          pointer-events: none;
          z-index: 1005;
        }
        .xmas-lights-row {
          position: absolute;
          top: 2px;
          left: 0;
          right: 0;
          display: flex;
          justify-content: space-around;
        }
        .xmas-fairy-bulb {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          animation: xmasBulbGlow 1.9s ease-in-out infinite alternate;
        }
        @keyframes xmasBulbGlow {
          0% {
            opacity: 0.45;
            transform: scale(0.85);
          }
          100% {
            opacity: 1;
            transform: scale(1.25);
          }
        }
        .xmas-snow-layer {
          position: fixed;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
          z-index: 860;
        }
        .xmas-flake {
          position: fixed;
          top: -32px;
          line-height: 1;
          user-select: none;
          will-change: transform;
          text-shadow:
            0 1px 4px rgba(139, 30, 45, 0.48),
            0 0 8px rgba(185, 28, 44, 0.25);
          animation-name: xmasSnowDrift;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }
        @keyframes xmasSnowDrift {
          0% {
            transform: translate3d(0, -40px, 0) rotate(0deg);
          }
          50% {
            transform: translate3d(24px, 50vh, 0) rotate(180deg);
          }
          100% {
            transform: translate3d(-16px, 108vh, 0) rotate(360deg);
          }
        }
        .xmas-gift-layer {
          position: fixed;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
          z-index: 865;
        }
        .xmas-gift-drop {
          position: fixed;
          top: -64px;
          will-change: transform, opacity;
          filter: drop-shadow(0 6px 12px rgba(127, 29, 29, 0.28));
          animation-name: xmasGiftFall;
          animation-timing-function: cubic-bezier(0.32, 0.08, 0.45, 0.92);
          animation-fill-mode: both;
        }
        @keyframes xmasGiftFall {
          0% {
            transform: translate3d(0, -64px, 0) rotate(0deg);
            opacity: 0;
          }
          8% {
            opacity: 0.96;
          }
          50% {
            transform: translate3d(18px, 52vh, 0) rotate(var(--gift-rot, 16deg));
          }
          92% {
            opacity: 0.94;
          }
          100% {
            transform: translate3d(-14px, 112vh, 0) rotate(calc(var(--gift-rot, 16deg) * -1.4));
            opacity: 0;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .xmas-flake,
          .xmas-fairy-bulb,
          .xmas-gift-drop {
            animation: none;
          }
          .xmas-snow-layer,
          .xmas-gift-layer {
            display: none;
          }
        }
      `}</style>
    </>
  );
}
