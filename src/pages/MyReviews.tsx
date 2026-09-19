/**
 * MyReviews.tsx - Customer's reviews page
 */

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, logoutUser } from "@/lib/auth";
import { api } from "@/lib/api";
import ReviewsList from "@/components/ReviewsList";
import ReviewModal from "@/components/ReviewModal";

interface Review {
  id: number;
  booking_id: number;
  provider_id: number;
  rating: number;
  comment: string;
  provider_name: string;
  provider_business_name: string;
  service_type: string;
  created_at: string;
  updated_at: string;
}

export default function MyReviews() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== "customer") {
      navigate("/login");
      return;
    }
    setUser(currentUser);
    fetchReviews(currentUser.id);
  }, [navigate]);

  const fetchReviews = async (customerId: number) => {
    try {
      setLoading(true);
      const response = await api.get(`/reviews/customer/${customerId}`);
      setReviews(response.reviews || []);
    } catch (error) {
      console.error("Error fetching reviews:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (reviewId: number) => {
    const review = reviews.find(r => r.id === reviewId);
    if (review) {
      setEditingReview(review);
      setShowEditModal(true);
    }
  };

  const handleUpdateReview = async (rating: number, comment: string) => {
    if (!editingReview) return;

    try {
      await api.put(`/reviews/${editingReview.id}`, { rating, comment });
      
      // Refresh reviews
      if (user) {
        await fetchReviews(user.id);
      }
      
      setShowEditModal(false);
      setEditingReview(null);
      alert("Review updated successfully!");
    } catch (error: any) {
      console.error("Error updating review:", error);
      alert(error.message || "Failed to update review");
    }
  };

  const handleDelete = async (reviewId: number) => {
    if (!confirm("Are you sure you want to delete this review?")) return;

    try {
      await api.delete(`/reviews/${reviewId}`);
      
      // Refresh reviews
      if (user) {
        await fetchReviews(user.id);
      }
      
      alert("Review deleted successfully!");
    } catch (error: any) {
      console.error("Error deleting review:", error);
      alert(error.message || "Failed to delete review");
    }
  };

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="my-reviews-loading">
        <div className="loading-spinner"></div>
        <p>Loading your reviews...</p>
      </div>
    );
  }

  return (
    <div className="my-reviews-page">
      {/* Header */}
      <header className="my-reviews-header">
        <div className="my-reviews-header-content">
          <button onClick={() => navigate("/dashboard")} className="back-btn">
            ← Back to Dashboard
          </button>
          <div className="header-actions">
            <span className="user-name">👤 {user?.name}</span>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="my-reviews-main">
        <div className="my-reviews-container">
          <div className="my-reviews-title-section">
            <h1 className="my-reviews-title">My Reviews</h1>
            <p className="my-reviews-subtitle">
              Manage all your service reviews in one place
            </p>
          </div>

          <div className="my-reviews-stats">
            <div className="stat-card">
              <div className="stat-icon">⭐</div>
              <div className="stat-value">{reviews.length}</div>
              <div className="stat-label">Total Reviews</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">📊</div>
              <div className="stat-value">
                {reviews.length > 0
                  ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
                  : "0.0"}
              </div>
              <div className="stat-label">Average Rating</div>
            </div>
          </div>

          <div className="my-reviews-list-section">
            <ReviewsList
              reviews={reviews}
              onEdit={handleEdit}
              onDelete={handleDelete}
              showActions={true}
            />
          </div>
        </div>
      </main>

      {/* Edit Modal */}
      {editingReview && (
        <ReviewModal
          isOpen={showEditModal}
          onClose={() => {
            setShowEditModal(false);
            setEditingReview(null);
          }}
          onSubmit={handleUpdateReview}
          bookingId={editingReview.booking_id}
          providerName={editingReview.provider_business_name || editingReview.provider_name}
          serviceType={editingReview.service_type}
          existingReview={{
            rating: editingReview.rating,
            comment: editingReview.comment
          }}
        />
      )}

      <style>{`
        .my-reviews-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }

        .my-reviews-loading {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          color: white;
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 4px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .my-reviews-header {
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.2);
          padding: 1rem 0;
        }

        .my-reviews-header-content {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1.5rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .back-btn {
          background: rgba(255, 255, 255, 0.2);
          color: white;
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .back-btn:hover {
          background: rgba(255, 255, 255, 0.3);
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .user-name {
          color: white;
          font-weight: 600;
        }

        .logout-btn {
          background: rgba(255, 255, 255, 0.2);
          color: white;
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .logout-btn:hover {
          background: rgba(255, 255, 255, 0.3);
        }

        .my-reviews-main {
          padding: 2rem 1.5rem;
        }

        .my-reviews-container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .my-reviews-title-section {
          text-align: center;
          margin-bottom: 2rem;
        }

        .my-reviews-title {
          font-size: 2.5rem;
          font-weight: 800;
          color: white;
          margin: 0 0 0.5rem;
        }

        .my-reviews-subtitle {
          font-size: 1.125rem;
          color: rgba(255, 255, 255, 0.9);
          margin: 0;
        }

        .my-reviews-stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .stat-card {
          background: rgba(255, 255, 255, 0.95);
          border-radius: 12px;
          padding: 1.5rem;
          text-align: center;
        }

        .stat-icon {
          font-size: 2.5rem;
          margin-bottom: 0.5rem;
        }

        .stat-value {
          font-size: 2rem;
          font-weight: 700;
          color: #111827;
          margin-bottom: 0.25rem;
        }

        .stat-label {
          font-size: 0.875rem;
          color: #6b7280;
          font-weight: 600;
        }

        .my-reviews-list-section {
          background: white;
          border-radius: 12px;
          padding: 1.5rem;
        }

        @media (max-width: 768px) {
          .my-reviews-title {
            font-size: 2rem;
          }

          .my-reviews-header-content {
            flex-direction: column;
            gap: 1rem;
            align-items: stretch;
          }

          .header-actions {
            justify-content: space-between;
          }
        }
      `}</style>
    </div>
  );
}
