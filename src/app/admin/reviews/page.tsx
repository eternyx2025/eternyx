'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { compressImage } from '@/lib/compressImage';
import { formatImageUrl } from '@/lib/formatImageUrl';

interface Review {
  id: string;
  product_id?: string | null;
  product_name: string;
  customer: string;
  rating: number;
  headline?: string;
  comment: string;
  image_url?: string;
  status: string;
  date?: string;
}

interface AdminProduct {
  id: string;
  name: string;
  image_url?: string;
}

interface ReviewFormState {
  product_id: string;
  product_name: string;
  customer: string;
  rating: number;
  headline: string;
  comment: string;
  image_url: string;
  status: string;
}

const EMPTY_FORM: ReviewFormState = {
  product_id: '',
  product_name: '',
  customer: '',
  rating: 5,
  headline: '',
  comment: '',
  image_url: '',
  status: 'Published',
};

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState('All Products');
  const [selectedStatus, setSelectedStatus] = useState('All Statuses');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ReviewFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [revRes, prodRes] = await Promise.all([
        fetch('/api/admin/reviews'),
        fetch('/api/admin/products'),
      ]);
      if (revRes.ok) {
        const revData = await revRes.json();
        if (Array.isArray(revData)) setReviews(revData);
      }
      if (prodRes.ok) {
        const prodData = await prodRes.json();
        const list = Array.isArray(prodData) ? prodData : prodData?.products;
        if (Array.isArray(list)) setProducts(list);
      }
    } catch (err) {
      console.error('Failed to fetch reviews/products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const productFilterOptions = useMemo(() => {
    const names = new Set<string>();
    products.forEach((p) => {
      if (p.name) names.add(p.name);
    });
    reviews.forEach((r) => {
      if (r.product_name) names.add(r.product_name);
    });
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [products, reviews]);

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      setReviews((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
      );

      const res = await fetch(`/api/admin/reviews/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        throw new Error('Failed to update status');
      }
    } catch (err) {
      console.error(err);
      fetchData();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this review permanently?')) return;
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setReviews((prev) => prev.filter((r) => r.id !== id));
      } else {
        alert('Failed to delete review.');
      }
    } catch (err) {
      console.error(err);
      alert('Error deleting review.');
    }
  };

  const openAddModal = () => {
    const defaultProd = products[0];
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      product_id: defaultProd?.id || '',
      product_name: defaultProd?.name || '',
    });
    setModalOpen(true);
  };

  const openEditModal = (rev: Review) => {
    setEditingId(rev.id);
    setForm({
      product_id: rev.product_id || '',
      product_name: rev.product_name || '',
      customer: rev.customer || '',
      rating: rev.rating || 5,
      headline: rev.headline || '',
      comment: rev.comment || '',
      image_url: rev.image_url || '',
      status: rev.status || 'Published',
    });
    setModalOpen(true);
  };

  const handleProductPick = (prodId: string) => {
    if (!prodId) {
      setForm((prev) => ({ ...prev, product_id: '' }));
      return;
    }
    const found = products.find((p) => p.id === prodId);
    if (found) {
      setForm((prev) => ({
        ...prev,
        product_id: found.id,
        product_name: found.name,
      }));
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;
    setUploading(true);
    try {
      const file = await compressImage(rawFile, {
        maxWidth: 1200,
        maxHeight: 1200,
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
        alert('Image upload failed.');
      }
    } catch (err: any) {
      alert(`Upload error: ${err.message}`);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.product_name.trim() || !form.customer.trim() || !form.comment.trim()) {
      alert('Please fill Product Name, Customer Name, and Comment.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        product_id: form.product_id || null,
        product_name: form.product_name.trim(),
        customer: form.customer.trim(),
        rating: Number(form.rating) || 5,
        headline: form.headline.trim(),
        comment: form.comment.trim(),
        image_url: form.image_url.trim(),
        status: form.status,
      };

      const url = editingId ? `/api/admin/reviews/${editingId}` : '/api/admin/reviews';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to save review');
      }

      setModalOpen(false);
      await fetchData();
    } catch (err: any) {
      alert(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const resolveThumb = (rev: Review) => {
    if (rev.image_url) return formatImageUrl(rev.image_url);
    const prod = products.find(
      (p) =>
        (rev.product_id && p.id === rev.product_id) ||
        p.name.toLowerCase() === (rev.product_name || '').toLowerCase()
    );
    return prod?.image_url ? formatImageUrl(prod.image_url) : '';
  };

  const renderStars = (rating: number) => {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  };

  const filteredReviews = reviews.filter((r) => {
    const matchProduct = selectedProduct === 'All Products' || r.product_name === selectedProduct;
    const matchStatus = selectedStatus === 'All Statuses' || r.status === selectedStatus;
    return matchProduct && matchStatus;
  });

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Customer Reviews</h1>
          <p className="admin-page-sub">
            Published reviews appear on product pages and in the homepage{' '}
            <strong>LOVED BY CUSTOMERS</strong> section (up to 4 latest published reviews).{' '}
            <Link href="/admin/homepage?tab=titles" className="title-link">
              Edit Section Heading →
            </Link>
          </p>
        </div>
        <div className="header-btns">
          <button className="admin-btn-secondary" onClick={fetchData} disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          <button className="admin-btn-primary" onClick={openAddModal}>
            + Add Review
          </button>
        </div>
      </div>

      <div className="admin-filters">
        <select
          className="admin-select"
          value={selectedProduct}
          onChange={(e) => setSelectedProduct(e.target.value)}
        >
          <option value="All Products">All Products</option>
          {productFilterOptions.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <select
          className="admin-select"
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
        >
          <option value="All Statuses">All Statuses</option>
          <option value="Published">Published</option>
          <option value="Pending">Pending</option>
          <option value="Hidden">Hidden</option>
        </select>
      </div>

      {loading ? (
        <div className="admin-loading">Loading reviews...</div>
      ) : filteredReviews.length === 0 ? (
        <div className="admin-empty">
          No reviews found. Click <strong>+ Add Review</strong> to publish featured reviews on the homepage.
        </div>
      ) : (
        <div className="table-container">
          <div className="table-header">
            <div className="col-product">Product</div>
            <div className="col-rating">Rating</div>
            <div className="col-review">Review</div>
            <div className="col-date">Date</div>
            <div className="col-status">Status</div>
            <div className="col-actions">Actions</div>
          </div>

          <div className="table-body">
            {filteredReviews.map((review) => {
              const thumb = resolveThumb(review);
              return (
                <div key={review.id} className="table-row">
                  <div className="col-product">
                    <div className="prod-cell">
                      {thumb ? (
                        <img src={thumb} alt={review.product_name} className="prod-thumb" />
                      ) : (
                        <div className="prod-thumb-empty">No Img</div>
                      )}
                      <strong>{review.product_name}</strong>
                    </div>
                  </div>
                  <div className="col-rating">
                    <span className="stars">{renderStars(review.rating)}</span>
                  </div>
                  <div className="col-review">
                    <div className="review-customer">{review.customer}</div>
                    {review.headline && (
                      <div className="review-headline">{review.headline}</div>
                    )}
                    <div className="review-comment">&ldquo;{review.comment}&rdquo;</div>
                  </div>
                  <div className="col-date">{review.date}</div>
                  <div className="col-status">
                    <span className={`status-badge ${review.status.toLowerCase()}`}>
                      {review.status}
                    </span>
                  </div>
                  <div className="col-actions">
                    <button
                      className="action-btn edit"
                      onClick={() => openEditModal(review)}
                    >
                      Edit
                    </button>
                    {review.status !== 'Published' && (
                      <button
                        className="action-btn approve"
                        onClick={() => handleUpdateStatus(review.id, 'Published')}
                      >
                        Approve
                      </button>
                    )}
                    {review.status !== 'Hidden' && (
                      <button
                        className="action-btn hide"
                        onClick={() => handleUpdateStatus(review.id, 'Hidden')}
                      >
                        Hide
                      </button>
                    )}
                    <button
                      className="action-btn delete"
                      onClick={() => handleDelete(review.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId ? 'Edit Review' : 'Add Featured Review'}</h2>
              <button type="button" className="modal-close" onClick={() => setModalOpen(false)}>
                ×
              </button>
            </div>

            <form onSubmit={handleSave} className="modal-form">
              <div className="form-grid">
                <div className="form-field">
                  <label>Link Existing Product (Optional)</label>
                  <select
                    value={form.product_id}
                    onChange={(e) => handleProductPick(e.target.value)}
                  >
                    <option value="">-- Custom Product Name --</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label>Display Product Name *</label>
                  <input
                    type="text"
                    value={form.product_name}
                    onChange={(e) => setForm({ ...form, product_name: e.target.value })}
                    placeholder="e.g. ITALIAN SUMMER 50ML"
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Customer Name *</label>
                  <input
                    type="text"
                    value={form.customer}
                    onChange={(e) => setForm({ ...form, customer: e.target.value })}
                    placeholder="e.g. April"
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Review Headline</label>
                  <input
                    type="text"
                    value={form.headline}
                    onChange={(e) => setForm({ ...form, headline: e.target.value })}
                    placeholder="e.g. Best Summer Scent"
                  />
                </div>

                <div className="form-field">
                  <label>Rating</label>
                  <select
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                  >
                    <option value={5}>5 Stars (★★★★★)</option>
                    <option value={4}>4 Stars (★★★★☆)</option>
                    <option value={3}>3 Stars (★★★☆☆)</option>
                    <option value={2}>2 Stars (★★☆☆☆)</option>
                    <option value={1}>1 Star (★☆☆☆☆)</option>
                  </select>
                </div>

                <div className="form-field">
                  <label>Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    <option value="Published">Published (Live on Site)</option>
                    <option value="Pending">Pending</option>
                    <option value="Hidden">Hidden</option>
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label>Review Comment *</label>
                <textarea
                  rows={3}
                  value={form.comment}
                  onChange={(e) => setForm({ ...form, comment: e.target.value })}
                  placeholder="Write customer review feedback..."
                  required
                />
              </div>

              <div className="form-field">
                <label>
                  Custom Photo URL{' '}
                  <span className="hint">(Optional — leave blank to auto-use selected product photo)</span>
                </label>
                <div className="upload-row">
                  <input
                    type="text"
                    value={form.image_url}
                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    placeholder="/uploads/... or https://..."
                  />
                  <label className="upload-btn">
                    {uploading ? 'Uploading...' : 'Upload Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>
                {form.image_url && (
                  <div className="preview-box">
                    <img src={formatImageUrl(form.image_url)} alt="Preview" />
                    <button
                      type="button"
                      className="clear-img-btn"
                      onClick={() => setForm({ ...form, image_url: '' })}
                    >
                      Remove custom photo
                    </button>
                  </div>
                )}
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary" disabled={saving || uploading}>
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Publish Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .admin-page-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 16px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }
        .admin-page-sub {
          margin: 6px 0 0 0;
          font-size: 0.85rem;
          color: rgba(255, 255, 255, 0.55);
        }
        .title-link {
          color: #d4af37;
          text-decoration: underline;
          margin-left: 6px;
        }
        .header-btns {
          display: flex;
          gap: 10px;
        }
        .admin-btn-primary {
          background: #d4af37;
          color: #000;
          padding: 10px 20px;
          border: none;
          font-size: 0.82rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          border-radius: 4px;
          cursor: pointer;
        }
        .admin-btn-secondary {
          background: rgba(255, 255, 255, 0.07);
          color: #fff;
          padding: 10px 18px;
          border: 1px solid rgba(255, 255, 255, 0.14);
          font-size: 0.82rem;
          font-weight: 600;
          border-radius: 4px;
          cursor: pointer;
        }
        .admin-btn-primary:disabled,
        .admin-btn-secondary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .admin-loading,
        .admin-empty {
          padding: 80px 20px;
          text-align: center;
          color: rgba(255, 255, 255, 0.45);
          background: #111;
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 6px;
        }
        .admin-filters {
          display: flex;
          gap: 16px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }
        .admin-select {
          background: #111;
          border: 1px solid rgba(255, 255, 255, 0.12);
          color: #fff;
          padding: 10px 16px;
          border-radius: 4px;
          font-family: inherit;
        }
        .admin-select:focus {
          outline: none;
          border-color: #d4af37;
        }
        .table-container {
          background: #111;
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 6px;
          overflow-x: auto;
        }
        .table-header {
          display: flex;
          padding: 16px 20px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.06);
          font-size: 0.72rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: rgba(255, 255, 255, 0.45);
          min-width: 840px;
        }
        .table-row {
          display: flex;
          align-items: flex-start;
          padding: 18px 20px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.04);
          transition: background 0.2s ease;
          min-width: 840px;
        }
        .table-row:hover {
          background: #161616;
        }
        .col-product {
          width: 210px;
          padding-right: 12px;
        }
        .prod-cell {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .prod-thumb {
          width: 44px;
          height: 44px;
          border-radius: 6px;
          object-fit: cover;
          flex-shrink: 0;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .prod-thumb-empty {
          width: 44px;
          height: 44px;
          border-radius: 6px;
          background: rgba(255, 255, 255, 0.05);
          color: rgba(255, 255, 255, 0.35);
          font-size: 0.65rem;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .col-rating {
          width: 105px;
        }
        .col-review {
          flex: 1;
          padding-right: 20px;
        }
        .col-date {
          width: 110px;
          color: rgba(255, 255, 255, 0.5);
          font-size: 0.82rem;
        }
        .col-status {
          width: 105px;
        }
        .col-actions {
          width: 230px;
          display: flex;
          gap: 6px;
          justify-content: flex-end;
          flex-wrap: wrap;
        }
        .stars {
          color: #d4af37;
          letter-spacing: 2px;
        }
        .review-customer {
          font-size: 0.72rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: rgba(255, 255, 255, 0.45);
          margin-bottom: 4px;
        }
        .review-headline {
          font-size: 0.9rem;
          font-weight: 700;
          color: #fff;
          margin-bottom: 4px;
        }
        .review-comment {
          font-size: 0.86rem;
          color: rgba(255, 255, 255, 0.85);
          line-height: 1.5;
          font-style: italic;
        }
        .status-badge {
          font-size: 0.68rem;
          padding: 4px 10px;
          border-radius: 12px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }
        .status-badge.published {
          background: rgba(34, 197, 94, 0.15);
          color: #4ade80;
        }
        .status-badge.pending {
          background: rgba(234, 179, 8, 0.15);
          color: #facc15;
        }
        .status-badge.hidden {
          background: rgba(255, 255, 255, 0.1);
          color: rgba(255, 255, 255, 0.5);
        }
        .action-btn {
          background: none;
          border: 1px solid;
          padding: 5px 10px;
          border-radius: 4px;
          font-size: 0.72rem;
          cursor: pointer;
          transition: all 0.2s;
        }
        .action-btn.edit {
          border-color: rgba(212, 175, 55, 0.4);
          color: #d4af37;
        }
        .action-btn.edit:hover {
          background: rgba(212, 175, 55, 0.12);
        }
        .action-btn.approve {
          border-color: rgba(34, 197, 94, 0.35);
          color: #4ade80;
        }
        .action-btn.approve:hover {
          background: rgba(34, 197, 94, 0.1);
        }
        .action-btn.hide {
          border-color: rgba(255, 255, 255, 0.22);
          color: rgba(255, 255, 255, 0.75);
        }
        .action-btn.hide:hover {
          background: rgba(255, 255, 255, 0.06);
        }
        .action-btn.delete {
          border-color: rgba(239, 68, 68, 0.35);
          color: #f87171;
        }
        .action-btn.delete:hover {
          background: rgba(239, 68, 68, 0.12);
        }

        .modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.75);
          backdrop-filter: blur(4px);
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }
        .modal-card {
          background: #141414;
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 10px;
          width: 100%;
          max-width: 640px;
          max-height: 92vh;
          overflow-y: auto;
          padding: 24px;
        }
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          padding-bottom: 12px;
        }
        .modal-header h2 {
          margin: 0;
          font-size: 1.15rem;
          color: #d4af37;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }
        .modal-close {
          background: none;
          border: none;
          color: rgba(255, 255, 255, 0.6);
          font-size: 1.6rem;
          cursor: pointer;
          line-height: 1;
        }
        .modal-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 14px;
        }
        @media (max-width: 600px) {
          .form-grid {
            grid-template-columns: 1fr;
          }
        }
        .form-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .form-field label {
          font-size: 0.78rem;
          font-weight: 600;
          color: rgba(255, 255, 255, 0.78);
        }
        .hint {
          font-weight: 400;
          color: rgba(255, 255, 255, 0.45);
          font-size: 0.72rem;
        }
        .form-field input,
        .form-field select,
        .form-field textarea {
          background: #0b0b0b;
          border: 1px solid rgba(255, 255, 255, 0.14);
          color: #fff;
          padding: 10px 12px;
          border-radius: 6px;
          font-family: inherit;
          font-size: 0.88rem;
        }
        .form-field input:focus,
        .form-field select:focus,
        .form-field textarea:focus {
          outline: none;
          border-color: #d4af37;
        }
        .upload-row {
          display: flex;
          gap: 10px;
        }
        .upload-row input {
          flex: 1;
        }
        .upload-btn {
          background: rgba(212, 175, 55, 0.14);
          border: 1px solid rgba(212, 175, 55, 0.45);
          color: #d4af37;
          padding: 10px 14px;
          border-radius: 6px;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          display: inline-flex;
          align-items: center;
        }
        .preview-box {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 6px;
        }
        .preview-box img {
          width: 64px;
          height: 64px;
          object-fit: cover;
          border-radius: 6px;
          border: 1px solid rgba(255, 255, 255, 0.15);
        }
        .clear-img-btn {
          background: none;
          border: none;
          color: #f87171;
          font-size: 0.78rem;
          cursor: pointer;
          text-decoration: underline;
        }
        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 8px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          padding-top: 16px;
        }
      `}</style>
    </div>
  );
}
