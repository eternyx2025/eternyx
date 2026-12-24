'use client';

interface SantaSleighProps {
  variant: 'header' | 'footer';
}

function ReindeerSvg({
  x,
  y,
  bodyFill,
  delay,
  isRudolph = false,
}: {
  x: number;
  y: number;
  bodyFill: string;
  delay: string;
  isRudolph?: boolean;
}) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <g className="reindeer-body-bob" style={{ animationDelay: delay }}>
        {/* Back Far Leg (separate gallop phase) */}
        <g className="reindeer-leg-back-far" style={{ animationDelay: delay }}>
          <path d="M12 24 C8 30 5 35 2 41 L5.2 42 C9 37 12.5 31 15.5 25.5 Z" fill="#432512" />
          <rect x="0.6" y="40.2" width="4.6" height="2.8" rx="1" fill="#1F120A" />
        </g>

        {/* Back Near Leg (opposite phase) */}
        <g className="reindeer-leg-back-near" style={{ animationDelay: delay }}>
          <path d="M16.5 24.5 C15 31.5 14.5 37 16.5 44 L19.8 43.4 C18.5 37 18.8 31.5 20.8 25.5 Z" fill="#5C361E" />
          <rect x="16" y="42.4" width="4.6" height="2.8" rx="1" fill="#1F120A" />
        </g>

        {/* Front Far Leg (separate leap phase) */}
        <g className="reindeer-leg-front-far" style={{ animationDelay: delay }}>
          <path d="M27.5 23 C33 27 37.5 32 42.5 37 L45 34.8 C40.5 29.5 36.2 24.5 31.5 21 Z" fill="#5A341C" />
          <rect x="42.2" y="34" width="4.6" height="2.8" rx="1" transform="rotate(-22 42.2 34)" fill="#1F120A" />
        </g>

        {/* Sculpted Reindeer Body & Curved Neck */}
        <path
          d="M5 20 C7 14 14 13 21 15 C26 16.5 30 14 33 7 C35 3 38 1 41 2 C43 3 44 5 43 7 L47 9 C49 10 49 13 46 14 L41 14 C38 19 36 24 30 27 C23 30 13 29 7 25 C4 23 4 21 5 20 Z"
          fill={bodyFill}
        />
        {/* Warm Belly Highlight */}
        <path
          d="M12 25 C18 28 26 27 32 23 C26 25 18 25.5 12 25 Z"
          fill="#E8CCB0"
          opacity="0.45"
        />
        {/* Fluffy White Tail */}
        <path d="M5 20 C1 18 0 15 2 13 C4 14 6 16 7 19 Z" fill="#FFF5F6" />

        {/* Ears & Detailed Branched Antlers */}
        <path d="M36 4 C33 1 32 -1 34 -2 C36 -1 37 1 38 3 Z" fill={bodyFill} />
        <path
          d="M35 3 C33 -3 30 -6 26 -7 M31 -4 L30 -9 M37 2 C39 -4 42 -7 46 -7 M41 -4 L41 -10 M43 -6 L46 -3"
          stroke="#3A2010"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Festive Collar Harness & Jingle Bell */}
        <path
          d="M31 12 Q35 16 38 14"
          stroke="#C81E32"
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="34.5" cy="17.5" r="2.2" fill="#F7D97E" stroke="#B45309" strokeWidth="0.6" />

        {/* Eye */}
        <circle cx="42" cy="8.5" r="1" fill="#1F120A" />

        {/* Front Near Leg (opposite leap phase) */}
        <g className="reindeer-leg-front-near" style={{ animationDelay: delay }}>
          <path d="M24.5 23.5 C28.5 30 31.5 35 33.5 42 L36.8 41.2 C35 34 32 28.5 28.5 22.5 Z" fill={bodyFill} />
          <rect x="33.2" y="40.5" width="4.6" height="2.8" rx="1" transform="rotate(-10 33.2 40.5)" fill="#1F120A" />
        </g>

        {/* Rudolph Glowing Red Nose */}
        {isRudolph && (
          <>
            <circle cx="48.5" cy="11.2" r="8" fill="#FF2E4C" opacity="0.28" />
            <circle cx="48.5" cy="11.2" r="3.4" fill="#FF2E4C" className="santa-rudolph-glow" />
            <circle cx="47.6" cy="10.2" r="1" fill="#FFFFFF" opacity="0.9" />
          </>
        )}
      </g>
    </g>
  );
}

export default function SantaSleigh({ variant }: SantaSleighProps) {
  const isHeader = variant === 'header';

  return (
    <div
      className={`santa-sleigh-lane ${isHeader ? 'is-header' : 'is-footer'}`}
      aria-hidden="true"
    >
      <div className="santa-sleigh-runner">
        <div className="santa-magic-trail">
          <span className="trail-star s1">✦</span>
          <span className="trail-star s2">✧</span>
          <span className="trail-star s3">✦</span>
          <span className="trail-star s4">•</span>
        </div>

        <svg
          viewBox="0 0 360 108"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="santa-sleigh-svg"
        >
          {/* Flowing Golden Reins */}
          <path
            d="M108 54 Q146 66 184 52 Q220 62 256 48 Q284 54 314 40"
            stroke="#F7D97E"
            strokeWidth="1.6"
            fill="none"
          />
          <path
            d="M108 58 Q148 70 186 57 Q222 66 258 52 Q286 58 314 44"
            stroke="#FFF5F6"
            strokeWidth="0.9"
            opacity="0.7"
            fill="none"
          />

          {/* Ornate Curved Sleigh Runners */}
          <path
            d="M18 82 L100 82 C116 82 122 68 112 61 C107 58 103 62 106 66"
            stroke="#F7D97E"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M34 68 L30 82 M84 68 L88 82 M58 68 L58 82"
            stroke="#D4AF37"
            strokeWidth="2.4"
          />

          {/* Overflowing Gift Sack & Wrapped Presents */}
          <path
            d="M24 52 C18 42 22 25 36 25 C48 25 52 38 48 54 Z"
            fill="#7F1D1D"
            stroke="#F7D97E"
            strokeWidth="1.2"
          />
          <rect x="20" y="45" width="14" height="14" rx="2" fill="#F7D97E" />
          <rect x="26" y="45" width="2.4" height="14" fill="#B91C2C" />
          <rect x="35" y="47" width="13" height="12" rx="2" fill="#FFFFFF" />
          <rect x="40.5" y="47" width="2.4" height="12" fill="#C81E32" />

          {/* Victorian Velvet-Red Sleigh Body with Gold Trim */}
          <path
            d="M14 48 C14 38 24 38 26 48 C28 56 36 58 46 58 L78 58 C88 58 94 50 98 40 C104 36 112 42 108 52 L100 69 C96 72 88 73 78 73 L28 73 C18 73 14 62 14 48 Z"
            fill="#B91C2C"
            stroke="#F7D97E"
            strokeWidth="2"
          />
          <path
            d="M24 64 Q60 69 96 60"
            stroke="#F7D97E"
            strokeWidth="1.4"
            opacity="0.85"
            fill="none"
          />

          {/* Detailed Santa Claus */}
          <g transform="translate(54, 16)">
            <path d="M2 38 C2 24 26 24 26 38 L26 44 L2 44 Z" fill="#DC2626" />
            <rect x="11.5" y="25" width="5" height="19" rx="2" fill="#FFFFFF" />
            <rect x="2" y="37" width="24" height="4.5" fill="#1F120A" />
            <rect x="10.5" y="36.2" width="7" height="6" rx="1" fill="#F7D97E" />
            <rect x="12.2" y="37.7" width="3.6" height="3" fill="#1F120A" />
            <path d="M24 30 Q34 22 36 16" stroke="#DC2626" strokeWidth="6" strokeLinecap="round" fill="none" />
            <circle cx="36.5" cy="14.5" r="3.4" fill="#FFFFFF" />
            <circle cx="15" cy="19" r="7.5" fill="#FDE2C4" />
            <circle cx="18.5" cy="20" r="1.8" fill="#F43F5E" opacity="0.45" />
            <circle cx="18" cy="17.5" r="1.1" fill="#1F120A" />
            <path d="M9 21 C10 31 20 33 24 22 C20 24 14 24 9 21 Z" fill="#FFFFFF" />
            <path d="M7 15 C10 2 22 1 1 11 C4 13 6 14 7 15 Z" fill="#DC2626" />
            <path d="M6.5 15 Q15 9 23.5 15" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            <circle cx="0.5" cy="11.5" r="3.2" fill="#FFFFFF" />
          </g>

          {/* 3 Detailed Galloping Reindeer */}
          <ReindeerSvg x={162} y={32} bodyFill="#7D4C2B" delay="0s" />
          <ReindeerSvg x={224} y={24} bodyFill="#8E5833" delay="-0.18s" />
          <ReindeerSvg x={286} y={14} bodyFill="#9E623A" delay="-0.36s" isRudolph />
        </svg>
      </div>

      {/* Global CSS so child SVG <g> groups inside ReindeerSvg animate properly */}
      <style jsx global>{`
        .santa-sleigh-lane {
          position: absolute;
          left: 0;
          right: 0;
          pointer-events: none;
          overflow: hidden;
          z-index: 2;
        }
        .santa-sleigh-lane.is-header {
          bottom: 2px;
          height: 48px;
          z-index: 0;
          opacity: 0.72;
        }
        .santa-sleigh-lane.is-footer {
          top: 8px;
          height: 86px;
          opacity: 0.96;
        }
        .santa-sleigh-runner {
          position: absolute;
          left: 0;
          bottom: 0;
          display: inline-flex;
          align-items: center;
          will-change: transform;
          filter: drop-shadow(0 3px 8px rgba(127, 29, 29, 0.28));
          animation: santaLaneFly 18s linear infinite;
        }
        .santa-sleigh-lane.is-footer .santa-sleigh-runner {
          animation-duration: 22s;
          animation-delay: -7s;
          filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.35));
        }
        .santa-sleigh-lane.is-header .santa-sleigh-svg {
          width: 184px;
          height: 55px;
        }
        .santa-sleigh-lane.is-footer .santa-sleigh-svg {
          width: 280px;
          height: 84px;
        }

        /* Realistic 4-Leg Staggered Gallop Animation */
        .reindeer-body-bob {
          transform-box: fill-box;
          transform-origin: center;
          animation: deerBodyBob 0.56s ease-in-out infinite alternate;
        }
        @keyframes deerBodyBob {
          0% { transform: translateY(1.8px) rotate(3deg); }
          100% { transform: translateY(-2.4px) rotate(-4deg); }
        }

        .reindeer-leg-front-far,
        .reindeer-leg-front-near {
          transform-box: fill-box;
          transform-origin: 15% 10%;
        }
        .reindeer-leg-back-far,
        .reindeer-leg-back-near {
          transform-box: fill-box;
          transform-origin: 85% 10%;
        }

        .reindeer-leg-front-far {
          animation: deerFrontFar 0.56s ease-in-out infinite alternate;
        }
        .reindeer-leg-front-near {
          animation: deerFrontNear 0.56s ease-in-out infinite alternate;
        }
        .reindeer-leg-back-far {
          animation: deerBackFar 0.56s ease-in-out infinite alternate;
        }
        .reindeer-leg-back-near {
          animation: deerBackNear 0.56s ease-in-out infinite alternate;
        }

        @keyframes deerFrontFar {
          0% { transform: rotate(-28deg); }
          100% { transform: rotate(22deg); }
        }
        @keyframes deerFrontNear {
          0% { transform: rotate(24deg); }
          100% { transform: rotate(-24deg); }
        }
        @keyframes deerBackFar {
          0% { transform: rotate(26deg); }
          100% { transform: rotate(-20deg); }
        }
        @keyframes deerBackNear {
          0% { transform: rotate(-22deg); }
          100% { transform: rotate(26deg); }
        }

        .santa-magic-trail {
          position: absolute;
          left: -76px;
          top: 56%;
          width: 82px;
          height: 4px;
          background: linear-gradient(90deg, transparent, rgba(247, 217, 126, 0.92));
          border-radius: 999px;
        }
        .trail-star {
          position: absolute;
          color: #f7d97e;
          font-size: 10px;
          text-shadow: 0 0 6px rgba(247, 217, 126, 0.9);
          animation: trailTwinkle 1s ease-in-out infinite alternate;
        }
        .trail-star.s1 { left: 4px; top: -12px; font-size: 11px; }
        .trail-star.s2 { left: 26px; top: 6px; font-size: 9px; animation-delay: 0.3s; }
        .trail-star.s3 { left: 48px; top: -10px; font-size: 12px; animation-delay: 0.6s; }
        .trail-star.s4 { left: 62px; top: 5px; font-size: 10px; color: #ffffff; }
        @keyframes trailTwinkle {
          from { opacity: 0.35; transform: scale(0.8); }
          to { opacity: 1; transform: scale(1.25); }
        }
        .santa-rudolph-glow {
          animation: rudolphPulse 0.8s ease-in-out infinite alternate;
        }
        @keyframes rudolphPulse {
          from { opacity: 0.8; }
          to { opacity: 1; }
        }
        @keyframes santaLaneFly {
          0% {
            transform: translate3d(-320px, 2px, 0) rotate(-1.5deg);
          }
          50% {
            transform: translate3d(50vw, -4px, 0) rotate(1.5deg);
          }
          100% {
            transform: translate3d(calc(100vw + 90px), 2px, 0) rotate(-1.5deg);
          }
        }
        @media (max-width: 768px) {
          .santa-sleigh-lane.is-header {
            height: 44px;
          }
          .santa-sleigh-lane.is-header .santa-sleigh-svg {
            width: 140px;
            height: 42px;
          }
          .santa-sleigh-lane.is-footer .santa-sleigh-svg {
            width: 205px;
            height: 62px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .santa-sleigh-runner,
          .reindeer-body-bob,
          .reindeer-leg-front-far,
          .reindeer-leg-front-near,
          .reindeer-leg-back-far,
          .reindeer-leg-back-near,
          .trail-star,
          .santa-rudolph-glow {
            animation: none;
          }
          .santa-sleigh-lane {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
