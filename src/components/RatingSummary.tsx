/**
 * RatingSummary.tsx - Display provider rating summary with distribution
 */

interface RatingSummaryProps {
  averageRating: number;
  totalReviews: number;
  ratingDistribution?: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

export default function RatingSummary({
  averageRating,
  totalReviews,
  ratingDistribution
}: RatingSummaryProps) {
  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    return (
      <div className="rating-summary-stars">
        {[1, 2, 3, 4, 5].map((star) => {
          if (star <= fullStars) {
            return <span key={star} className="rating-star filled">★</span>;
          } else if (star === fullStars + 1 && hasHalfStar) {
            return <span key={star} className="rating-star half">★</span>;
          } else {
            return <span key={star} className="rating-star empty">★</span>;
          }
        })}
      </div>
    );
  };

  const getPercentage = (count: number) => {
    if (totalReviews === 0) return 0;
    return Math.round((count / totalReviews) * 100);
  };

  return (
    <div className="rating-summary">
      <div className="rating-summary-main">
        <div className="rating-summary-score">
          <div className="rating-summary-number">{averageRating.toFixed(1)}</div>
          {renderStars(averageRating)}
          <div className="rating-summary-count">
            {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
          </div>
        </div>

        {ratingDistribution && totalReviews > 0 && (
          <div className="rating-summary-distribution">
            {[5, 4, 3, 2, 1].map((stars) => (
              <div key={stars} className="rating-distribution-row">
                <div className="rating-distribution-label">
                  {stars} <span className="rating-star-small">★</span>
                </div>
                <div className="rating-distribution-bar-container">
                  <div
                    className="rating-distribution-bar"
                    style={{
                      width: `${getPercentage(ratingDistribution[stars as keyof typeof ratingDistribution])}%`,
                      background: stars >= 4 ? '#10b981' : stars === 3 ? '#fbbf24' : '#ef4444'
                    }}
                  />
                </div>
                <div className="rating-distribution-count">
                  {ratingDistribution[stars as keyof typeof ratingDistribution]}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .rating-summary {
          background: linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%);
          border-radius: 12px;
          padding: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .rating-summary-main {
          display: grid;
          grid-template-columns: auto 1fr;
          gap: 2rem;
          align-items: center;
        }

        .rating-summary-score {
          text-align: center;
          padding-right: 2rem;
          border-right: 2px solid #e5e7eb;
        }

        .rating-summary-number {
          font-size: 3rem;
          font-weight: 700;
          color: #111827;
          line-height: 1;
          margin-bottom: 0.5rem;
        }

        .rating-summary-stars {
          display: flex;
          justify-content: center;
          gap: 0.25rem;
          margin-bottom: 0.5rem;
        }

        .rating-star {
          font-size: 1.5rem;
        }

        .rating-star.filled {
          color: #fbbf24;
        }

        .rating-star.half {
          color: #fbbf24;
          opacity: 0.5;
        }

        .rating-star.empty {
          color: #d1d5db;
        }

        .rating-summary-count {
          font-size: 0.875rem;
          color: #6b7280;
          font-weight: 500;
        }

        .rating-summary-distribution {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          flex: 1;
        }

        .rating-distribution-row {
          display: grid;
          grid-template-columns: 40px 1fr 40px;
          gap: 0.75rem;
          align-items: center;
        }

        .rating-distribution-label {
          font-size: 0.875rem;
          font-weight: 600;
          color: #374151;
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }

        .rating-star-small {
          color: #fbbf24;
          font-size: 1rem;
        }

        .rating-distribution-bar-container {
          height: 8px;
          background: #e5e7eb;
          border-radius: 4px;
          overflow: hidden;
        }

        .rating-distribution-bar {
          height: 100%;
          border-radius: 4px;
          transition: width 0.3s ease;
        }

        .rating-distribution-count {
          font-size: 0.875rem;
          font-weight: 600;
          color: #6b7280;
          text-align: right;
        }

        @media (max-width: 768px) {
          .rating-summary-main {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }

          .rating-summary-score {
            padding-right: 0;
            border-right: none;
            border-bottom: 2px solid #e5e7eb;
            padding-bottom: 1.5rem;
          }

          .rating-summary-number {
            font-size: 2.5rem;
          }
        }
      `}</style>
    </div>
  );
}
