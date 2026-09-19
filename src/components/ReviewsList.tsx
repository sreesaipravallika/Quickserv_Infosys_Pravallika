/**
 * ReviewsList.tsx - Display list of reviews with ratings
 */

interface Review {
  id: number;
  rating: number;
  comment: string;
  customer_name: string;
  created_at: string;
  updated_at?: string;
}

interface ReviewsListProps {
  reviews: Review[];
  onEdit?: (reviewId: number) => void;
  onDelete?: (reviewId: number) => void;
  currentUserId?: number;
  showActions?: boolean;
}

export default function ReviewsList({
  reviews,
  onEdit,
  onDelete,
  showActions = false
}: ReviewsListProps) {
  if (reviews.length === 0) {
    return (
      <div className="reviews-empty">
        <div className="reviews-empty-icon">⭐</div>
        <p className="reviews-empty-text">No reviews yet</p>
        <p className="reviews-empty-subtext">Be the first to review this service!</p>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const renderStars = (rating: number) => {
    return (
      <div className="review-stars-display">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={`review-star-display ${star <= rating ? "filled" : ""}`}
          >
            ★
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="reviews-list">
      {reviews.map((review) => (
        <div key={review.id} className="review-card">
          <div className="review-card-header">
            <div className="review-card-user">
              <div className="review-card-avatar">
                {review.customer_name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="review-card-name">{review.customer_name}</div>
                <div className="review-card-date">{formatDate(review.created_at)}</div>
              </div>
            </div>
            {showActions && (
              <div className="review-card-actions">
                {onEdit && (
                  <button
                    className="review-action-btn review-edit-btn"
                    onClick={() => onEdit(review.id)}
                    title="Edit review"
                  >
                    ✏️
                  </button>
                )}
                {onDelete && (
                  <button
                    className="review-action-btn review-delete-btn"
                    onClick={() => onDelete(review.id)}
                    title="Delete review"
                  >
                    🗑️
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="review-card-rating">
            {renderStars(review.rating)}
            <span className="review-card-rating-text">
              {review.rating}.0
            </span>
          </div>

          {review.comment && (
            <p className="review-card-comment">{review.comment}</p>
          )}

          {review.updated_at && review.updated_at !== review.created_at && (
            <div className="review-card-edited">
              Edited on {formatDate(review.updated_at)}
            </div>
          )}
        </div>
      ))}

      <style>{`
        .reviews-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .reviews-empty {
          text-align: center;
          padding: 3rem 1rem;
          background: linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%);
          border-radius: 12px;
        }

        .reviews-empty-icon {
          font-size: 4rem;
          margin-bottom: 1rem;
          opacity: 0.5;
        }

        .reviews-empty-text {
          font-size: 1.125rem;
          font-weight: 600;
          color: #374151;
          margin: 0 0 0.5rem;
        }

        .reviews-empty-subtext {
          font-size: 0.875rem;
          color: #6b7280;
          margin: 0;
        }

        .review-card {
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          padding: 1.25rem;
          transition: all 0.2s;
        }

        .review-card:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          border-color: #d1d5db;
        }

        .review-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 0.75rem;
        }

        .review-card-user {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .review-card-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          font-size: 1.125rem;
        }

        .review-card-name {
          font-weight: 600;
          color: #111827;
          font-size: 0.9375rem;
        }

        .review-card-date {
          font-size: 0.75rem;
          color: #9ca3af;
          margin-top: 0.125rem;
        }

        .review-card-actions {
          display: flex;
          gap: 0.5rem;
        }

        .review-action-btn {
          background: none;
          border: none;
          font-size: 1.25rem;
          cursor: pointer;
          padding: 0.25rem;
          border-radius: 6px;
          transition: all 0.2s;
          opacity: 0.6;
        }

        .review-action-btn:hover {
          opacity: 1;
          background: #f3f4f6;
        }

        .review-card-rating {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.75rem;
        }

        .review-stars-display {
          display: flex;
          gap: 0.125rem;
        }

        .review-star-display {
          font-size: 1.25rem;
          color: #d1d5db;
        }

        .review-star-display.filled {
          color: #fbbf24;
        }

        .review-card-rating-text {
          font-size: 0.875rem;
          font-weight: 600;
          color: #6b7280;
        }

        .review-card-comment {
          font-size: 0.9375rem;
          color: #374151;
          line-height: 1.6;
          margin: 0;
        }

        .review-card-edited {
          font-size: 0.75rem;
          color: #9ca3af;
          font-style: italic;
          margin-top: 0.75rem;
        }

        @media (max-width: 640px) {
          .review-card {
            padding: 1rem;
          }

          .review-card-avatar {
            width: 36px;
            height: 36px;
            font-size: 1rem;
          }
        }
      `}</style>
    </div>
  );
}
