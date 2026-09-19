/**
 * ReviewModal.tsx - Modal for creating/editing reviews
 */

import { useState } from "react";
import toast from 'react-hot-toast';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (rating: number, comment: string) => void;
  bookingId: number;
  providerName: string;
  serviceType: string;
  existingReview?: {
    rating: number;
    comment: string;
  };
}

export default function ReviewModal({
  isOpen,
  onClose,
  onSubmit,
  providerName,
  serviceType,
  existingReview
}: ReviewModalProps) {
  const [rating, setRating] = useState(existingReview?.rating || 0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState(existingReview?.comment || "");
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(rating, comment);
      onClose();
    } catch (error) {
      console.error("Error submitting review:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const getRatingText = (stars: number) => {
    switch (stars) {
      case 1: return "Poor";
      case 2: return "Fair";
      case 3: return "Good";
      case 4: return "Very Good";
      case 5: return "Excellent";
      default: return "Rate this service";
    }
  };

  return (
    <div className="review-modal-overlay" onClick={onClose}>
      <div className="review-modal" onClick={(e) => e.stopPropagation()}>
        <div className="review-modal-header">
          <h2>{existingReview ? "Edit Review" : "Write a Review"}</h2>
          <button className="review-modal-close" onClick={onClose}>×</button>
        </div>

        <div className="review-modal-body">
          <div className="review-service-info">
            <div className="review-service-icon">🛠️</div>
            <div>
              <div className="review-service-name">{serviceType}</div>
              <div className="review-provider-name">by {providerName}</div>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="review-rating-section">
              <label className="review-label">Your Rating</label>
              <div className="review-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`review-star ${star <= (hoveredRating || rating) ? "active" : ""}`}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(0)}
                  >
                    ★
                  </button>
                ))}
              </div>
              <div className="review-rating-text">
                {getRatingText(hoveredRating || rating)}
              </div>
            </div>

            <div className="review-comment-section">
              <label className="review-label">Your Review (Optional)</label>
              <textarea
                className="review-textarea"
                placeholder="Share your experience with this service..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={5}
                maxLength={500}
              />
              <div className="review-char-count">{comment.length}/500</div>
            </div>

            <div className="review-modal-actions">
              <button
                type="button"
                className="review-btn review-btn-cancel"
                onClick={onClose}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="review-btn review-btn-submit"
                disabled={submitting || rating === 0}
              >
                {submitting ? "Submitting..." : existingReview ? "Update Review" : "Submit Review"}
              </button>
            </div>
          </form>
        </div>
      </div>

      <style>{`
        .review-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 1rem;
          animation: fadeIn 0.2s ease-out;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .review-modal {
          background: white;
          border-radius: 16px;
          max-width: 500px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          animation: slideUp 0.3s ease-out;
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .review-modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1.5rem;
          border-bottom: 1px solid #e5e7eb;
        }

        .review-modal-header h2 {
          font-size: 1.5rem;
          font-weight: 700;
          color: #111827;
          margin: 0;
        }

        .review-modal-close {
          background: none;
          border: none;
          font-size: 2rem;
          color: #6b7280;
          cursor: pointer;
          padding: 0;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          transition: all 0.2s;
        }

        .review-modal-close:hover {
          background: #f3f4f6;
          color: #111827;
        }

        .review-modal-body {
          padding: 1.5rem;
        }

        .review-service-info {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
          border-radius: 12px;
          margin-bottom: 1.5rem;
        }

        .review-service-icon {
          font-size: 2.5rem;
          width: 60px;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: white;
          border-radius: 12px;
        }

        .review-service-name {
          font-size: 1.125rem;
          font-weight: 600;
          color: #111827;
        }

        .review-provider-name {
          font-size: 0.875rem;
          color: #6b7280;
          margin-top: 0.25rem;
        }

        .review-rating-section {
          margin-bottom: 1.5rem;
        }

        .review-label {
          display: block;
          font-size: 0.875rem;
          font-weight: 600;
          color: #374151;
          margin-bottom: 0.75rem;
        }

        .review-stars {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
        }

        .review-star {
          background: none;
          border: none;
          font-size: 2.5rem;
          color: #d1d5db;
          cursor: pointer;
          padding: 0;
          transition: all 0.2s;
          line-height: 1;
        }

        .review-star:hover {
          transform: scale(1.1);
        }

        .review-star.active {
          color: #fbbf24;
          text-shadow: 0 2px 8px rgba(251, 191, 36, 0.4);
        }

        .review-rating-text {
          font-size: 1rem;
          font-weight: 600;
          color: #6366f1;
          min-height: 24px;
        }

        .review-comment-section {
          margin-bottom: 1.5rem;
        }

        .review-textarea {
          width: 100%;
          padding: 0.75rem;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          font-size: 0.875rem;
          font-family: inherit;
          resize: vertical;
          transition: border-color 0.2s;
        }

        .review-textarea:focus {
          outline: none;
          border-color: #6366f1;
        }

        .review-char-count {
          text-align: right;
          font-size: 0.75rem;
          color: #9ca3af;
          margin-top: 0.5rem;
        }

        .review-modal-actions {
          display: flex;
          gap: 0.75rem;
          justify-content: flex-end;
        }

        .review-btn {
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          border: none;
        }

        .review-btn-cancel {
          background: #f3f4f6;
          color: #374151;
        }

        .review-btn-cancel:hover:not(:disabled) {
          background: #e5e7eb;
        }

        .review-btn-submit {
          background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
          color: white;
          box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
        }

        .review-btn-submit:hover:not(:disabled) {
          box-shadow: 0 6px 16px rgba(99, 102, 241, 0.4);
          transform: translateY(-1px);
        }

        .review-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        @media (max-width: 640px) {
          .review-modal {
            max-width: 100%;
            margin: 0;
            border-radius: 16px 16px 0 0;
            max-height: 95vh;
          }

          .review-modal-overlay {
            align-items: flex-end;
            padding: 0;
          }
        }
      `}</style>
    </div>
  );
}
