'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { HydratedCombo } from '@/lib/types';
import { useCart } from '@/context/CartContext';
import { formatImageUrl } from '@/lib/formatImageUrl';

interface CombosListProps {
  combos: HydratedCombo[];
  loading?: boolean;
  onAdded?: () => void;
}

export function CombosCatalogGrid({ combos, loading = false, onAdded }: CombosListProps) {
  const { addToCart, setIsCartOpen } = useCart();
  const [selectedByCombo, setSelectedByCombo] = useState<Record<string, string[]>>({});
  const [addingId, setAddingId] = useState<string | null>(null);

  const togglePickProduct = (comboId: string, productId: string, maxCount: number) => {
    setSelectedByCombo((prev) => {
      const current = prev[comboId] || [];
      if (current.includes(productId)) {
        return { ...prev, [comboId]: current.filter((id) => id !== productId) };
      }
      if (current.length >= maxCount) {
        return { ...prev, [comboId]: [...current.slice(1), productId] };
      }
      return { ...prev, [comboId]: [...current, productId] };
    });
  };

  const handleAddCombo = (combo: HydratedCombo) => {
    const itemsList = combo.resolvedItems || [];
    if (itemsList.length === 0) return;

    let chosenItems = itemsList;
    if (combo.mode === 'pick_any') {
      const pickedIds = selectedByCombo[combo.id] || [];
      if (pickedIds.length < combo.pick_count) return;
      chosenItems = pickedIds
        .map((pid) => itemsList.find((i) => i.productId === pid))
        .filter((item): item is NonNullable<typeof item> => Boolean(item));
    }

    const summaryLabel = chosenItems
      .map((i) => `${i.name} (${i.size})${combo.mode === 'fixed' && i.quantity > 1 ? ` ×${i.quantity}` : ''}`)
      .join(' + ');

    const coverImg =
      formatImageUrl(combo.image_url) ||
      formatImageUrl(chosenItems[0]?.image_url) ||
      '/images/wide-lineup.png';

    setAddingId(combo.id);
    addToCart(
      {
        name: combo.name,
        category: combo.mode === 'pick_any' ? `Custom Pick-${combo.pick_count} Combo` : 'Curated Combo',
        price: combo.combo_price,
        image: coverImg,
        bundleItems: chosenItems.map((i) => ({
          name: i.name,
          size: i.size,
          quantity: combo.mode === 'fixed' ? i.quantity : 1,
        })),
      },
      summaryLabel,
      1
    );

    setTimeout(() => {
      setAddingId(null);
      onAdded?.();
      setIsCartOpen(true);
    }, 220);
  };

  if (loading) {
    return (
      <div className="combos-empty-state">
        <p>Loading curated fragrance combos...</p>
      </div>
    );
  }

  if (!combos || combos.length === 0) {
    return (
      <div className="combos-empty-state">
        <h4>No Active Combos Available Yet</h4>
        <p>Check back shortly for our upcoming signature fragrance sets, or explore individual bottles.</p>
        <Link href="/shop" className="empty-shop-btn" onClick={onAdded}>
          Browse Fragrances ↗
        </Link>
        <style jsx>{`
          .combos-empty-state {
            text-align: center;
            padding: 48px 20px;
            color: #4A403E;
          }
          .combos-empty-state h4 {
            font-size: 1.15rem;
            font-weight: 800;
            color: #1A1617;
            margin: 0 0 8px 0;
          }
          .combos-empty-state p {
            font-size: 0.9rem;
            color: #7A6E6A;
            margin: 0 0 18px 0;
          }
          .empty-shop-btn {
            display: inline-block;
            background: #1A1617;
            color: #F4FAFF !important;
            padding: 10px 22px;
            border-radius: 9999px;
            font-size: 0.8rem;
            font-weight: 700;
            text-decoration: none;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="combos-catalog-grid">
      {combos.map((combo) => {
        const itemsList = combo.resolvedItems || [];
        const coverImg = formatImageUrl(combo.image_url);
        const savePct =
          combo.compare_at_price > combo.combo_price
            ? Math.round(((combo.compare_at_price - combo.combo_price) / combo.compare_at_price) * 100)
            : 0;
        const pickedIds = selectedByCombo[combo.id] || [];
        const isPickComplete = combo.mode === 'fixed' || pickedIds.length === combo.pick_count;
        const fixedHasOutOfStock =
          combo.mode === 'fixed' && itemsList.length > 0 && itemsList.some((it) => !it.inStock);

        return (
          <div key={combo.id} className="combo-offer-card">
            <div className="combo-visual">
              {coverImg ? (
                <img src={coverImg} alt={combo.name} className="combo-cover-img" />
              ) : (
                <div className="combo-bottle-collage">
                  {itemsList.slice(0, 3).map((item, idx) => (
                    <img
                      key={`${item.productId}-${idx}`}
                      src={formatImageUrl(item.image_url) || '/images/product-candy.png'}
                      alt={item.name}
                      className="collage-img"
                    />
                  ))}
                </div>
              )}

              <div className="combo-badges">
                <span className="combo-mode-tag">
                  {combo.mode === 'pick_any' ? `PICK ANY ${combo.pick_count}` : 'CURATED COMBO'}
                </span>
                {(combo.badge || savePct > 0) && (
                  <span className="combo-save-tag">{combo.badge || `SAVE ${savePct}%`}</span>
                )}
              </div>
            </div>

            <div className="combo-body">
              <h3 className="combo-title">{combo.name}</h3>
              {combo.description && <p className="combo-subtitle">{combo.description}</p>}

              {combo.mode === 'fixed' ? (
                <div className="included-list">
                  <span className="list-label">Included in this combo:</span>
                  <div className="bottles-row">
                    {itemsList.map((it, idx) => (
                      <div key={`${it.productId}-${idx}`} className="bottle-chip">
                        <img
                          src={formatImageUrl(it.image_url) || '/images/product-candy.png'}
                          alt={it.name}
                        />
                        <div>
                          <strong>{it.name}</strong>
                          <span>
                            {it.size}
                            {it.quantity > 1 ? ` ×${it.quantity}` : ''}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="included-list">
                  <div className="pick-header-row">
                    <span className="list-label">Select {combo.pick_count} scents:</span>
                    <span className="pick-counter">
                      {pickedIds.length} / {combo.pick_count} selected
                    </span>
                  </div>
                  <div className="pick-grid">
                    {itemsList.map((it) => {
                      const isPicked = pickedIds.includes(it.productId);
                      return (
                        <button
                          key={it.productId}
                          type="button"
                          disabled={!it.inStock}
                          className={`pick-item-btn ${isPicked ? 'picked' : ''}`}
                          onClick={() => togglePickProduct(combo.id, it.productId, combo.pick_count)}
                        >
                          <img
                            src={formatImageUrl(it.image_url) || '/images/product-candy.png'}
                            alt={it.name}
                          />
                          <div className="pick-item-meta">
                            <strong>{it.name}</strong>
                            <span>{it.size}</span>
                          </div>
                          <span className="pick-indicator">{isPicked ? '✓' : '+'}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="combo-footer-row">
                <div className="combo-pricing">
                  <span className="current-price">₹{Number(combo.combo_price).toLocaleString('en-IN')}</span>
                  {combo.compare_at_price > combo.combo_price && (
                    <span className="compare-price">
                      ₹{Number(combo.compare_at_price).toLocaleString('en-IN')}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!isPickComplete || fixedHasOutOfStock || addingId === combo.id}
                  className="add-combo-btn"
                  onClick={() => handleAddCombo(combo)}
                >
                  {fixedHasOutOfStock
                    ? 'Out of Stock'
                    : addingId === combo.id
                    ? 'Adding...'
                    : combo.mode === 'pick_any' && !isPickComplete
                    ? `Pick ${combo.pick_count - pickedIds.length} more`
                    : 'Add Combo to Bag →'}
                </button>
              </div>
            </div>
          </div>
        );
      })}

      <style jsx>{`
        .combos-catalog-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 22px;
        }
        @media (max-width: 640px) {
          .combos-catalog-grid {
            grid-template-columns: 1fr;
          }
        }
        .combo-offer-card {
          background: #FFFFFF;
          border: 1px solid #DCECF9;
          border-radius: 20px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 10px 26px rgba(26, 22, 23, 0.06);
        }
        .combo-visual {
          position: relative;
          height: 210px;
          background: #F2F9FF;
          overflow: hidden;
        }
        .combo-cover-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .combo-bottle-collage {
          display: flex;
          width: 100%;
          height: 100%;
          gap: 2px;
          background: #DCECF9;
        }
        .collage-img {
          flex: 1;
          height: 100%;
          object-fit: cover;
          min-width: 0;
        }
        .combo-badges {
          position: absolute;
          top: 12px;
          left: 12px;
          right: 12px;
          display: flex;
          justify-content: space-between;
          gap: 8px;
          pointer-events: none;
        }
        .combo-mode-tag {
          background: rgba(20, 17, 18, 0.85);
          color: #F4FAFF;
          font-size: 0.65rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          padding: 4px 10px;
          border-radius: 9999px;
          backdrop-filter: blur(8px);
        }
        .combo-save-tag {
          background: #D99458;
          color: #141112;
          font-size: 0.65rem;
          font-weight: 900;
          letter-spacing: 0.06em;
          padding: 4px 10px;
          border-radius: 9999px;
        }
        .combo-body {
          padding: 18px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          flex: 1;
        }
        .combo-title {
          font-family: var(--font-sans, system-ui);
          font-size: 1.08rem;
          font-weight: 900;
          color: #141112;
          text-transform: uppercase;
          letter-spacing: -0.01em;
          margin: 0;
        }
        .combo-subtitle {
          font-size: 0.82rem;
          color: #6B5C57;
          margin: 0;
          line-height: 1.45;
        }
        .included-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .list-label {
          font-size: 0.72rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: #7A6E6A;
        }
        .bottles-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .bottle-chip {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #F2F9FF;
          border: 1px solid #DCECF9;
          border-radius: 10px;
          padding: 5px 10px 5px 5px;
        }
        .bottle-chip img {
          width: 32px;
          height: 32px;
          border-radius: 7px;
          object-fit: cover;
        }
        .bottle-chip div {
          display: flex;
          flex-direction: column;
          font-size: 0.72rem;
        }
        .bottle-chip strong {
          color: #141112;
          font-weight: 700;
        }
        .bottle-chip span {
          color: #7A6E6A;
          font-size: 0.66rem;
        }
        .pick-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .pick-counter {
          font-size: 0.72rem;
          font-weight: 800;
          color: #B66D31;
        }
        .pick-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }
        .pick-item-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #F2F9FF;
          border: 1.5px solid #DCECF9;
          border-radius: 10px;
          padding: 6px 8px;
          text-align: left;
          cursor: pointer;
          transition: all 0.18s ease;
        }
        .pick-item-btn.picked {
          border-color: #141112;
          background: #F6FBFF;
        }
        .pick-item-btn:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }
        .pick-item-btn img {
          width: 30px;
          height: 30px;
          border-radius: 6px;
          object-fit: cover;
          flex-shrink: 0;
        }
        .pick-item-meta {
          display: flex;
          flex-direction: column;
          min-width: 0;
          flex: 1;
        }
        .pick-item-meta strong {
          font-size: 0.72rem;
          color: #141112;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .pick-item-meta span {
          font-size: 0.64rem;
          color: #7A6E6A;
        }
        .pick-indicator {
          font-size: 0.78rem;
          font-weight: 900;
          color: #141112;
        }
        .combo-footer-row {
          margin-top: auto;
          padding-top: 12px;
          border-top: 1px solid #DCECF9;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .combo-pricing {
          display: flex;
          align-items: baseline;
          gap: 8px;
        }
        .current-price {
          font-size: 1.2rem;
          font-weight: 900;
          color: #141112;
        }
        .compare-price {
          font-size: 0.82rem;
          color: #8F8480;
          text-decoration: line-through;
        }
        .add-combo-btn {
          background: #141112;
          color: #F4FAFF;
          border: none;
          border-radius: 9999px;
          padding: 10px 18px;
          font-size: 0.78rem;
          font-weight: 800;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
        }
        .add-combo-btn:hover:not(:disabled) {
          background: #D99458;
          color: #141112;
        }
        .add-combo-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}

interface CombosModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCombos?: HydratedCombo[];
}

export default function CombosModal({ isOpen, onClose, initialCombos = [] }: CombosModalProps) {
  const [combos, setCombos] = useState<HydratedCombo[]>(initialCombos);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setCombos(initialCombos);
  }, [initialCombos]);

  useEffect(() => {
    if (!isOpen) return;
    setLoading(initialCombos.length === 0);
    fetch('/api/combos')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.combos) setCombos(data.combos);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isOpen, initialCombos.length]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="combos-modal-overlay" onClick={onClose}>
      <div className="combos-modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-top-bar">
          <div>
            <span className="modal-kicker">ETERNYX CURATED BUNDLES</span>
            <h2>Signature Perfume Combos</h2>
          </div>
          <button type="button" className="modal-close-x" onClick={onClose} aria-label="Close combos">
            ×
          </button>
        </div>

        <div className="modal-scroll-area">
          <CombosCatalogGrid combos={combos} loading={loading} onAdded={onClose} />
        </div>
      </div>

      <style jsx>{`
        .combos-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(20, 17, 18, 0.72);
          backdrop-filter: blur(8px);
          z-index: 2200;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        .combos-modal-box {
          background: #F2F9FF;
          border: 1px solid #DCECF9;
          border-radius: 26px;
          width: 100%;
          max-width: 1060px;
          max-height: 88vh;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          box-shadow: 0 28px 70px rgba(0, 0, 0, 0.35);
        }
        .modal-top-bar {
          padding: 22px 28px;
          background: #FFFFFF;
          border-bottom: 1px solid #DCECF9;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }
        .modal-kicker {
          display: block;
          font-size: 0.68rem;
          font-weight: 800;
          letter-spacing: 0.16em;
          color: #B66D31;
          text-transform: uppercase;
          margin-bottom: 4px;
        }
        .modal-top-bar h2 {
          margin: 0;
          font-size: 1.5rem;
          font-weight: 900;
          color: #141112;
          letter-spacing: -0.02em;
        }
        .modal-close-x {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: 1px solid #DCECF9;
          background: #F2F9FF;
          color: #141112;
          font-size: 1.4rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .modal-scroll-area {
          padding: 26px 28px;
          overflow-y: auto;
        }
        @media (max-width: 640px) {
          .modal-top-bar {
            padding: 16px 18px;
          }
          .modal-scroll-area {
            padding: 18px;
          }
        }
      `}</style>
    </div>
  );
}
