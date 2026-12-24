'use client';

import { useEffect, useState } from 'react';
import { HydratedCombo } from '@/lib/types';
import { CombosCatalogGrid } from './CombosModal';

export default function CombosPageClient({ initialCombos = [] }: { initialCombos: HydratedCombo[] }) {
  const [combos, setCombos] = useState<HydratedCombo[]>(initialCombos);

  useEffect(() => {
    fetch('/api/combos')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.combos) setCombos(data.combos);
      })
      .catch(() => {});
  }, []);

  return (
    <main className="combos-page-main">
      <div className="combos-container">
        <div className="combos-hero-head">
          <span className="kicker">ETERNYX CURATED BUNDLES</span>
          <h1>Signature Perfume Combos</h1>
          <p>Handcrafted fragrance pairs &amp; build-your-own sets priced exclusively by our house.</p>
        </div>

        <CombosCatalogGrid combos={combos} />
      </div>

      <style jsx>{`
        .combos-page-main {
          min-height: 75vh;
          background: #FFF5F6;
          padding: 48px 20px 80px 20px;
          color: #141112;
        }
        .combos-container {
          max-width: 1280px;
          margin: 0 auto;
        }
        .combos-hero-head {
          text-align: center;
          max-width: 620px;
          margin: 0 auto 42px auto;
        }
        .kicker {
          display: inline-block;
          background: #141112;
          color: #FFE0C2;
          font-size: 0.68rem;
          font-weight: 800;
          letter-spacing: 0.16em;
          padding: 6px 14px;
          border-radius: 9999px;
          margin-bottom: 12px;
        }
        .combos-hero-head h1 {
          font-size: 2.3rem;
          font-weight: 900;
          letter-spacing: -0.03em;
          margin: 0 0 10px 0;
        }
        .combos-hero-head p {
          color: #6B5C57;
          font-size: 0.95rem;
          margin: 0;
        }
      `}</style>
    </main>
  );
}
