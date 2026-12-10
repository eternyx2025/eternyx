'use client';

import { useState } from 'react';

interface WriteReviewModalProps {
  productName: string;
  productId?: string;
  isOpen: boolean;
  onClose: () => void;
  onReviewSubmitted?: () => void;
}

export default function WriteReviewModal({
  productName,
  productId,
  isOpen,
  onClose,
  onReviewSubmitted,
}: WriteReviewModalProps) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [customer, setCustomer] = useState('');
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!customer.trim()) {
      setError('Please provide your name.');
      return;
    }
    if (!comment.trim() || comment.trim().length < 8) {
      setError('Please write at least a sentence sharing your experience.');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_name: productName,
          product_id: productId,
          customer: customer.trim(),
          rating,
          comment: comment.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit review');
      }

      setIsSuccess(true);
      if (onReviewSubmitted) onReviewSubmitted();

      setTimeout(() => {
        setIsSuccess(false);
        setCustomer('');
        setComment('');
        setRating(5);
        onClose();
      }, 2500);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="review-modal-backdrop"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(26, 22, 23, 0.55)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        zIndex: 999999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div
        className="review-modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '520px',
          background: '#F2F9FF',
          border: '1px solid #DCECF9',
          borderRadius: '16px',
          padding: '36px 32px',
          color: '#1A1617',
          boxShadow: '0 24px 60px rgba(26, 22, 23, 0.18)',
          position: 'relative',
          animation: 'modalSlideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: '#FFFFFF',
            border: '1px solid #DCECF9',
            borderRadius: '50%',
            width: '36px',
            height: '36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#1A1617',
            cursor: 'pointer',
            transition: 'all 0.2s',
            boxShadow: '0 2px 8px rgba(26, 22, 23, 0.06)',
          }}
        >
          ✕
        </button>

        {isSuccess ? (
          <div style={{ textAlign: 'center', padding: '30px 10px' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: 'rgba(217, 148, 88, 0.14)',
                border: '1.5px solid #D99458',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
                fontSize: '28px',
                color: '#D99458',
              }}
            >
              ✓
            </div>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', color: '#1A1617', marginBottom: '10px' }}>
              Thank You!
            </h3>
            <p style={{ color: '#4A403E', fontSize: '0.9rem', lineHeight: 1.6 }}>
              Your review for <strong style={{ color: '#D99458' }}>{productName}</strong> has been submitted and is pending verification.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <p style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#D99458', fontWeight: 700, marginBottom: '6px' }}>
              Client Impression
            </p>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.7rem', fontWeight: 500, color: '#1A1617', marginBottom: '20px' }}>
              Review {productName}
            </h2>

            {/* Star Rating Selector */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#7A6E6A', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                Your Rating
              </label>
              <div style={{ display: 'flex', gap: '8px', cursor: 'pointer' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(null)}
                    style={{
                      background: 'none',
                      border: 'none',
                      fontSize: '28px',
                      color: star <= (hoverRating ?? rating) ? '#D99458' : '#CBD5E1',
                      cursor: 'pointer',
                      padding: '2px',
                      transition: 'transform 0.15s, color 0.15s',
                      transform: star <= (hoverRating ?? rating) ? 'scale(1.15)' : 'scale(1)',
                    }}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            {/* Name Input */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#7A6E6A', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                Your Name
              </label>
              <input
                type="text"
                placeholder="e.g. Aditya K."
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: '#FFFFFF',
                  border: '1px solid #DCECF9',
                  borderRadius: '8px',
                  color: '#1A1617',
                  fontSize: '0.95rem',
                  outline: 'none',
                }}
              />
            </div>

            {/* Review Comment */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#7A6E6A', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                Your Experience &amp; Scent Notes
              </label>
              <textarea
                placeholder="Describe the projection, longevity, opening notes, and compliments you received..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: '#FFFFFF',
                  border: '1px solid #DCECF9',
                  borderRadius: '8px',
                  color: '#1A1617',
                  fontSize: '0.95rem',
                  outline: 'none',
                  resize: 'vertical',
                  lineHeight: 1.5,
                }}
              />
            </div>

            {error && (
              <p style={{ color: '#DC2626', fontSize: '0.85rem', marginBottom: '16px', fontWeight: 500 }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                width: '100%',
                padding: '15px',
                background: '#1A1617',
                color: '#F4FAFF',
                border: '1px solid #1A1617',
                borderRadius: '8px',
                fontSize: '0.8rem',
                fontWeight: 700,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                opacity: isSubmitting ? 0.7 : 1,
                boxShadow: '0 6px 20px rgba(26, 22, 23, 0.14)',
                transition: 'all 0.2s',
              }}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}
      </div>

      <style jsx>{`
        @keyframes modalSlideUp {
          from { opacity: 0; transform: translateY(20px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  );
}
