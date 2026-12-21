'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Combo, ComboItemSelection, Product } from '@/lib/types';
import { compressImage } from '@/lib/compressImage';
import { formatImageUrl } from '@/lib/formatImageUrl';

interface ComboFormState {
  name: string;
  description: string;
  mode: 'fixed' | 'pick_any';
  items: ComboItemSelection[];
  pick_count: number;
  combo_price: string;
  compare_at_price: string;
  badge: string;
  image_url: string;
  active: boolean;
}

const EMPTY_FORM: ComboFormState = {
  name: '',
  description: '',
  mode: 'fixed',
  items: [],
  pick_count: 2,
  combo_price: '',
  compare_at_price: '',
  badge: '',
  image_url: '',
  active: true,
};

export default function AdminCombosPage() {
  const [combos, setCombos] = useState<Combo[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<ComboFormState>(EMPTY_FORM);
  const [errorMsg, setErrorMsg] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [combosRes, prodRes] = await Promise.all([
        fetch('/api/admin/combos'),
        fetch('/api/admin/products'),
      ]);

      if (combosRes.ok) {
        const cData = await combosRes.json();
        setCombos(Array.isArray(cData) ? cData : []);
      }
      if (prodRes.ok) {
        const pData = await prodRes.json();
        setProducts(Array.isArray(pData) ? pData : []);
      }
    } catch (err) {
      console.error('Failed to load admin combos:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const getProductById = (id: string) => products.find((p) => String(p.id) === String(id));

  const computeSuggestedMrp = (items: ComboItemSelection[], mode: 'fixed' | 'pick_any', pickCount: number) => {
    if (items.length === 0) return 0;
    if (mode === 'fixed') {
      return items.reduce((sum, item) => {
        const p = getProductById(item.productId);
        return sum + (p ? Number(p.price) * (item.quantity || 1) : 0);
      }, 0);
    }
    const sortedPrices = items
      .map((item) => Number(getProductById(item.productId)?.price || 0))
      .sort((a, b) => b - a);
    const sliceCount = Math.min(pickCount, sortedPrices.length);
    return sortedPrices.slice(0, sliceCount).reduce((sum, p) => sum + p, 0);
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrorMsg('');
    setShowModal(true);
  };

  const openEditModal = (combo: Combo) => {
    setEditingId(combo.id);
    setForm({
      name: combo.name,
      description: combo.description || '',
      mode: combo.mode || 'fixed',
      items: Array.isArray(combo.items) ? combo.items : [],
      pick_count: combo.pick_count || 2,
      combo_price: String(combo.combo_price || ''),
      compare_at_price: String(combo.compare_at_price || ''),
      badge: combo.badge || '',
      image_url: combo.image_url || '',
      active: combo.active !== false,
    });
    setErrorMsg('');
    setShowModal(true);
  };

  const toggleProductInCombo = (product: Product) => {
    const pid = String(product.id);
    const existingIdx = form.items.findIndex((i) => String(i.productId) === pid);
    let updatedItems: ComboItemSelection[];

    if (existingIdx > -1) {
      updatedItems = form.items.filter((i) => String(i.productId) !== pid);
    } else {
      const defaultSize = product.sizes?.[0]?.size || product.volume || '100ml';
      updatedItems = [...form.items, { productId: pid, size: defaultSize, quantity: 1 }];
    }

    const suggested = computeSuggestedMrp(updatedItems, form.mode, form.pick_count);
    setForm((prev) => ({
      ...prev,
      items: updatedItems,
      compare_at_price: prev.compare_at_price ? prev.compare_at_price : suggested > 0 ? String(suggested) : '',
    }));
  };

  const updateItemSize = (productId: string, size: string) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((i) => (String(i.productId) === String(productId) ? { ...i, size } : i)),
    }));
  };

  const updateItemQty = (productId: string, quantity: number) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((i) =>
        String(i.productId) === String(productId) ? { ...i, quantity: Math.max(1, quantity) } : i
      ),
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;
    setUploading(true);
    try {
      const file = await compressImage(rawFile, {
        maxWidth: 1600,
        maxHeight: 1600,
        quality: 0.85,
        mimeType: 'image/webp',
      });
      const res = await fetch(`/api/admin/upload?filename=${encodeURIComponent(file.name)}`, {
        method: 'POST',
        headers: {
          'Content-Type': file.type || 'image/webp',
          'x-filename': file.name.replace(/[^\x20-\x7E]/g, '_'),
        },
        body: file,
      });
      if (res.ok) {
        const data = await res.json();
        setForm((prev) => ({ ...prev, image_url: data.url }));
      } else {
        setErrorMsg('Failed to upload image.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!form.name.trim()) {
      setErrorMsg('Please enter a combo name.');
      return;
    }
    if (form.items.length === 0) {
      setErrorMsg('Please select at least 1 perfume for this combo.');
      return;
    }
    const sellingPrice = Number(form.combo_price);
    if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) {
      setErrorMsg('Please set a valid combo selling price.');
      return;
    }
    if (form.mode === 'pick_any' && form.pick_count > form.items.length) {
      setErrorMsg(`Pick count (${form.pick_count}) cannot exceed eligible perfumes (${form.items.length}).`);
      return;
    }

    const mrpVal = Number(form.compare_at_price) || computeSuggestedMrp(form.items, form.mode, form.pick_count);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      mode: form.mode,
      items: form.items,
      pick_count: Math.max(1, Number(form.pick_count) || 2),
      combo_price: sellingPrice,
      compare_at_price: mrpVal,
      badge: form.badge.trim() || null,
      image_url: form.image_url.trim(),
      active: form.active,
    };

    setSaving(true);
    try {
      const url = editingId ? `/api/admin/combos/${editingId}` : '/api/admin/combos';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setErrorMsg(errData.error || 'Failed to save combo.');
        return;
      }

      setShowModal(false);
      await loadAll();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error saving combo.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (combo: Combo) => {
    try {
      await fetch(`/api/admin/combos/${combo.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !combo.active }),
      });
      await loadAll();
    } catch (err) {
      console.error('Failed toggling combo:', err);
    }
  };

  const handleDelete = async (combo: Combo) => {
    if (!confirm(`Delete combo "${combo.name}"?`)) return;
    try {
      await fetch(`/api/admin/combos/${combo.id}`, { method: 'DELETE' });
      await loadAll();
    } catch (err) {
      console.error('Failed deleting combo:', err);
    }
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= combos.length) return;
    const reordered = [...combos];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    setCombos(reordered);

    await fetch('/api/admin/combos', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        updates: reordered.map((c, idx) => ({ id: c.id, position: idx })),
      }),
    });
  };

  const suggestedMrp = computeSuggestedMrp(form.items, form.mode, form.pick_count);
  const previewPrice = Number(form.combo_price) || 0;
  const previewMrp = Number(form.compare_at_price) || suggestedMrp;
  const previewDiscount =
    previewMrp > previewPrice && previewPrice > 0
      ? Math.round(((previewMrp - previewPrice) / previewMrp) * 100)
      : 0;

  return (
    <div className="admin-combos-page">
      <div className="page-header">
        <div>
          <h1>Combos &amp; Bundles</h1>
          <p>
            Create fixed fragrance sets or Pick-Any combos with custom pricing. Everything here appears when clicking the{' '}
            <strong>BUILD YOUR BUNDLE</strong> card on the storefront.
          </p>
        </div>
        <div className="header-actions">
          <Link href="/admin/homepage?tab=bundles" className="secondary-btn">
            Edit Showcase Card →
          </Link>
          <button type="button" className="primary-btn" onClick={openCreateModal}>
            + Create New Combo
          </button>
        </div>
      </div>

      {loading ? (
        <div className="empty-box">Loading combos...</div>
      ) : combos.length === 0 ? (
        <div className="empty-box">
          <h3>No Combos Created Yet</h3>
          <p>Click &ldquo;+ Create New Combo&rdquo; to set up your first fragrance bundle, included bottles, and combo price.</p>
          <button type="button" className="primary-btn" onClick={openCreateModal}>
            + Create First Combo
          </button>
        </div>
      ) : (
        <div className="combos-grid">
          {combos.map((combo, idx) => {
            const firstProd = combo.items?.[0] ? getProductById(combo.items[0].productId) : null;
            const cover = formatImageUrl(combo.image_url || firstProd?.image_url || '');
            const savePct =
              combo.compare_at_price > combo.combo_price
                ? Math.round(((combo.compare_at_price - combo.combo_price) / combo.compare_at_price) * 100)
                : 0;

            return (
              <div key={combo.id} className={`combo-admin-card ${!combo.active ? 'inactive' : ''}`}>
                <div className="card-thumb">
                  {cover ? (
                    <img src={cover} alt={combo.name} />
                  ) : (
                    <div className="no-thumb">ETERNYX</div>
                  )}
                  <span className="mode-pill">
                    {combo.mode === 'pick_any' ? `PICK ANY ${combo.pick_count}` : 'FIXED COMBO'}
                  </span>
                  {(combo.badge || savePct > 0) && (
                    <span className="save-pill">{combo.badge || `SAVE ${savePct}%`}</span>
                  )}
                </div>

                <div className="card-info">
                  <div className="title-row">
                    <h3>{combo.name}</h3>
                    <button
                      type="button"
                      className={`status-toggle ${combo.active ? 'on' : 'off'}`}
                      onClick={() => handleToggleActive(combo)}
                    >
                      {combo.active ? 'Active' : 'Hidden'}
                    </button>
                  </div>

                  {combo.description && <p className="combo-desc">{combo.description}</p>}

                  <div className="included-chips">
                    {combo.items.map((it, i) => {
                      const p = getProductById(it.productId);
                      return (
                        <span key={`${it.productId}-${i}`} className="item-chip">
                          {p ? p.name : 'Unknown'} ({it.size})
                          {combo.mode === 'fixed' && (it.quantity || 1) > 1 ? ` ×${it.quantity}` : ''}
                        </span>
                      );
                    })}
                  </div>

                  <div className="price-row">
                    <span className="combo-price">₹{Number(combo.combo_price).toLocaleString('en-IN')}</span>
                    {combo.compare_at_price > combo.combo_price && (
                      <span className="combo-mrp">₹{Number(combo.compare_at_price).toLocaleString('en-IN')}</span>
                    )}
                  </div>

                  <div className="card-actions">
                    <div className="order-btns">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMove(idx, -1)}
                        title="Move up"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={idx === combos.length - 1}
                        onClick={() => handleMove(idx, 1)}
                        title="Move down"
                      >
                        ↓
                      </button>
                    </div>
                    <div className="edit-btns">
                      <button type="button" className="edit-btn" onClick={() => openEditModal(combo)}>
                        Edit
                      </button>
                      <button type="button" className="delete-btn" onClick={() => handleDelete(combo)}>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId ? 'Edit Combo' : 'Create New Combo'}</h2>
              <button type="button" className="close-btn" onClick={() => setShowModal(false)}>
                ×
              </button>
            </div>

            <form onSubmit={handleSave} className="combo-form">
              {errorMsg && <div className="form-error">{errorMsg}</div>}

              <div className="form-grid-2">
                <div className="field">
                  <label>Combo Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Signature Luxury Duo"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    required
                  />
                </div>
                <div className="field">
                  <label>Combo Mode *</label>
                  <select
                    value={form.mode}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, mode: e.target.value as 'fixed' | 'pick_any' }))
                    }
                  >
                    <option value="fixed">Curated Fixed Combo (Fixed Bottles)</option>
                    <option value="pick_any">Pick Your Own (Customer Picks N)</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label>Tagline / Description</label>
                <input
                  type="text"
                  placeholder="e.g. Pair your day & night extraits with complimentary gift wrap"
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                />
              </div>

              {form.mode === 'pick_any' && (
                <div className="field">
                  <label>How Many Perfumes Must Customer Pick?</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={form.pick_count}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, pick_count: Math.max(1, Number(e.target.value) || 2) }))
                    }
                  />
                </div>
              )}

              {/* Product Selector */}
              <div className="field">
                <label>
                  {form.mode === 'fixed'
                    ? 'Select Included Perfumes & Bottle Sizes *'
                    : 'Select Eligible Perfumes Customer Can Pick From *'}
                </label>
                <div className="product-picker-grid">
                  {products.map((product) => {
                    const pid = String(product.id);
                    const selected = form.items.find((i) => String(i.productId) === pid);
                    const sizesList =
                      Array.isArray(product.sizes) && product.sizes.length > 0
                        ? product.sizes.map((s) => s.size)
                        : [product.volume || '100ml'];

                    return (
                      <div key={pid} className={`picker-row ${selected ? 'selected' : ''}`}>
                        <label className="picker-check">
                          <input
                            type="checkbox"
                            checked={Boolean(selected)}
                            onChange={() => toggleProductInCombo(product)}
                          />
                          <img
                            src={formatImageUrl(product.image_url)}
                            alt={product.name}
                            className="picker-thumb"
                          />
                          <div>
                            <strong>{product.name}</strong>
                            <span>₹{Number(product.price).toLocaleString('en-IN')}</span>
                          </div>
                        </label>

                        {selected && (
                          <div className="picker-options">
                            <select
                              value={selected.size}
                              onChange={(e) => updateItemSize(pid, e.target.value)}
                            >
                              {sizesList.map((sz) => (
                                <option key={sz} value={sz}>
                                  {sz}
                                </option>
                              ))}
                            </select>
                            {form.mode === 'fixed' && (
                              <input
                                type="number"
                                min={1}
                                max={10}
                                value={selected.quantity || 1}
                                onChange={(e) => updateItemQty(pid, Number(e.target.value) || 1)}
                                title="Quantity in combo"
                                className="qty-input"
                              />
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Admin Pricing Controls */}
              <div className="form-grid-3">
                <div className="field">
                  <label>Combo Selling Price (₹) *</label>
                  <input
                    type="number"
                    min={1}
                    placeholder="e.g. 1299"
                    value={form.combo_price}
                    onChange={(e) => setForm((p) => ({ ...p, combo_price: e.target.value }))}
                    required
                  />
                </div>
                <div className="field">
                  <label>
                    Compare-at MRP (₹){' '}
                    {suggestedMrp > 0 && (
                      <button
                        type="button"
                        className="auto-calc-link"
                        onClick={() => setForm((p) => ({ ...p, compare_at_price: String(suggestedMrp) }))}
                      >
                        Use Sum (₹{suggestedMrp})
                      </button>
                    )}
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder={suggestedMrp > 0 ? String(suggestedMrp) : 'e.g. 1999'}
                    value={form.compare_at_price}
                    onChange={(e) => setForm((p) => ({ ...p, compare_at_price: e.target.value }))}
                  />
                </div>
                <div className="field">
                  <label>Custom Badge (Optional)</label>
                  <input
                    type="text"
                    placeholder={previewDiscount > 0 ? `Auto: SAVE ${previewDiscount}%` : 'e.g. BEST VALUE'}
                    value={form.badge}
                    onChange={(e) => setForm((p) => ({ ...p, badge: e.target.value }))}
                  />
                </div>
              </div>

              {previewPrice > 0 && (
                <div className="pricing-preview-bar">
                  Customer Pays <strong>₹{previewPrice.toLocaleString('en-IN')}</strong>
                  {previewMrp > previewPrice && (
                    <>
                      {' '}
                      <span className="strike">₹{previewMrp.toLocaleString('en-IN')}</span>{' '}
                      <span className="save-tag">Saves ₹{(previewMrp - previewPrice).toLocaleString('en-IN')} ({previewDiscount}% OFF)</span>
                    </>
                  )}
                </div>
              )}

              {/* Image Upload */}
              <div className="field">
                <label>Combo Cover Image (Optional — defaults to perfume bottle preview if left blank)</label>
                <div className="upload-row">
                  {form.image_url && (
                    <img src={formatImageUrl(form.image_url)} alt="Preview" className="cover-preview" />
                  )}
                  <div className="upload-inputs">
                    <input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                    <input
                      type="text"
                      placeholder="Or paste /uploads/... image URL"
                      value={form.image_url}
                      onChange={(e) => setForm((p) => ({ ...p, image_url: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              <label className="active-check">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm((p) => ({ ...p, active: e.target.checked }))}
                />
                <span>Show this combo live on storefront</span>
              </label>

              <div className="modal-footer">
                <button type="button" className="secondary-btn" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary-btn" disabled={saving || uploading}>
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Combo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .admin-combos-page {
          padding: 28px;
          color: #f5f5f5;
          max-width: 1280px;
          margin: 0 auto;
        }
        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
          flex-wrap: wrap;
          margin-bottom: 28px;
        }
        .page-header h1 {
          font-size: 1.75rem;
          color: #d4af37;
          margin: 0 0 6px 0;
        }
        .page-header p {
          color: rgba(255, 255, 255, 0.65);
          font-size: 0.9rem;
          margin: 0;
          max-width: 680px;
        }
        .header-actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        .primary-btn {
          background: #d4af37;
          color: #0b0b0b;
          border: none;
          padding: 10px 18px;
          border-radius: 8px;
          font-weight: 700;
          font-size: 0.85rem;
          cursor: pointer;
        }
        .primary-btn:hover {
          background: #e5c352;
        }
        .secondary-btn {
          background: rgba(255, 255, 255, 0.08);
          color: #f5f5f5;
          border: 1px solid rgba(255, 255, 255, 0.16);
          padding: 10px 16px;
          border-radius: 8px;
          font-weight: 600;
          font-size: 0.85rem;
          text-decoration: none;
          cursor: pointer;
        }
        .empty-box {
          background: #141414;
          border: 1px dashed rgba(212, 175, 55, 0.35);
          border-radius: 14px;
          padding: 56px 24px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }
        .empty-box p {
          color: rgba(255, 255, 255, 0.6);
          max-width: 480px;
        }
        .combos-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
          gap: 20px;
        }
        .combo-admin-card {
          background: #141414;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 14px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }
        .combo-admin-card.inactive {
          opacity: 0.6;
        }
        .card-thumb {
          position: relative;
          height: 190px;
          background: #0c0c0c;
        }
        .card-thumb img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .no-thumb {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #d4af37;
          letter-spacing: 0.25em;
          font-weight: 700;
        }
        .mode-pill {
          position: absolute;
          top: 12px;
          left: 12px;
          background: rgba(15, 15, 15, 0.85);
          color: #f5f5f5;
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          padding: 4px 10px;
          border-radius: 9999px;
          border: 1px solid rgba(255, 255, 255, 0.16);
        }
        .save-pill {
          position: absolute;
          top: 12px;
          right: 12px;
          background: #d4af37;
          color: #0b0b0b;
          font-size: 0.68rem;
          font-weight: 800;
          padding: 4px 10px;
          border-radius: 9999px;
        }
        .card-info {
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          flex: 1;
        }
        .title-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }
        .title-row h3 {
          margin: 0;
          font-size: 1.05rem;
          color: #ffffff;
        }
        .status-toggle {
          border: none;
          border-radius: 9999px;
          padding: 4px 10px;
          font-size: 0.72rem;
          font-weight: 700;
          cursor: pointer;
        }
        .status-toggle.on {
          background: rgba(16, 185, 129, 0.2);
          color: #34d399;
        }
        .status-toggle.off {
          background: rgba(239, 68, 68, 0.18);
          color: #f87171;
        }
        .combo-desc {
          font-size: 0.82rem;
          color: rgba(255, 255, 255, 0.6);
          margin: 0;
        }
        .included-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .item-chip {
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.12);
          padding: 3px 9px;
          border-radius: 6px;
          font-size: 0.72rem;
          color: #e5e5e5;
        }
        .price-row {
          display: flex;
          align-items: baseline;
          gap: 10px;
          margin-top: auto;
          padding-top: 6px;
        }
        .combo-price {
          font-size: 1.2rem;
          font-weight: 800;
          color: #d4af37;
        }
        .combo-mrp {
          font-size: 0.85rem;
          color: rgba(255, 255, 255, 0.45);
          text-decoration: line-through;
        }
        .card-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 10px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
        }
        .order-btns,
        .edit-btns {
          display: flex;
          gap: 6px;
        }
        .order-btns button,
        .edit-btn,
        .delete-btn {
          background: rgba(255, 255, 255, 0.08);
          color: #f5f5f5;
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 6px;
          padding: 5px 10px;
          font-size: 0.76rem;
          cursor: pointer;
        }
        .order-btns button:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }
        .delete-btn {
          background: rgba(239, 68, 68, 0.16);
          color: #fca5a5;
          border-color: rgba(239, 68, 68, 0.3);
        }
        .modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.75);
          backdrop-filter: blur(6px);
          z-index: 2000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        .modal-panel {
          background: #141414;
          border: 1px solid rgba(212, 175, 55, 0.3);
          border-radius: 16px;
          width: 100%;
          max-width: 780px;
          max-height: 90vh;
          overflow-y: auto;
          padding: 24px;
        }
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 18px;
        }
        .modal-header h2 {
          margin: 0;
          color: #d4af37;
          font-size: 1.25rem;
        }
        .close-btn {
          background: transparent;
          border: none;
          color: #f5f5f5;
          font-size: 1.6rem;
          cursor: pointer;
        }
        .combo-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .form-error {
          background: rgba(239, 68, 68, 0.18);
          border: 1px solid rgba(239, 68, 68, 0.4);
          color: #fca5a5;
          padding: 10px 14px;
          border-radius: 8px;
          font-size: 0.84rem;
        }
        .form-grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }
        .form-grid-3 {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 14px;
        }
        @media (max-width: 640px) {
          .form-grid-2,
          .form-grid-3 {
            grid-template-columns: 1fr;
          }
        }
        .field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .field label {
          font-size: 0.78rem;
          color: rgba(255, 255, 255, 0.75);
          font-weight: 600;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .field input,
        .field select {
          background: #0b0b0b;
          border: 1px solid rgba(255, 255, 255, 0.15);
          border-radius: 8px;
          padding: 9px 12px;
          color: #f5f5f5;
          font-size: 0.86rem;
        }
        .auto-calc-link {
          background: transparent;
          border: none;
          color: #d4af37;
          font-size: 0.72rem;
          text-decoration: underline;
          cursor: pointer;
        }
        .product-picker-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
          gap: 10px;
          max-height: 240px;
          overflow-y: auto;
          padding: 10px;
          background: #0b0b0b;
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 10px;
        }
        .picker-row {
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          padding: 8px;
          background: #161616;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .picker-row.selected {
          border-color: #d4af37;
          background: rgba(212, 175, 55, 0.08);
        }
        .picker-check {
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          font-size: 0.78rem;
        }
        .picker-check div {
          display: flex;
          flex-direction: column;
          font-size: 0.75rem;
        }
        .picker-check span {
          color: #d4af37;
          font-size: 0.72rem;
        }
        .picker-thumb {
          width: 34px;
          height: 34px;
          object-fit: cover;
          border-radius: 6px;
        }
        .picker-options {
          display: flex;
          gap: 6px;
        }
        .picker-options select {
          flex: 1;
          padding: 4px 6px;
          font-size: 0.74rem;
        }
        .qty-input {
          width: 54px;
          padding: 4px 6px !important;
          font-size: 0.74rem !important;
        }
        .pricing-preview-bar {
          background: rgba(212, 175, 55, 0.12);
          border: 1px solid rgba(212, 175, 55, 0.35);
          padding: 10px 14px;
          border-radius: 8px;
          font-size: 0.85rem;
          color: #f5f5f5;
        }
        .pricing-preview-bar .strike {
          text-decoration: line-through;
          color: rgba(255, 255, 255, 0.5);
          margin: 0 6px;
        }
        .pricing-preview-bar .save-tag {
          color: #34d399;
          font-weight: 700;
        }
        .upload-row {
          display: flex;
          gap: 12px;
          align-items: center;
        }
        .cover-preview {
          width: 68px;
          height: 68px;
          border-radius: 8px;
          object-fit: cover;
          border: 1px solid rgba(255, 255, 255, 0.16);
        }
        .upload-inputs {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .active-check {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.85rem;
          cursor: pointer;
        }
        .modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          padding-top: 8px;
        }
      `}</style>
    </div>
  );
}
