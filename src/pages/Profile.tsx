import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser } from "@/lib/auth";
import { api } from "@/lib/api";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  phone?: string;
  location?: string;
  business_name?: string;
  service_category?: string;
  experience?: number;
  service_charge?: number;
  certifications?: string;
  portfolio_images?: string;
  is_available?: boolean;
  average_rating?: number;
  total_reviews?: number;
  created_at?: string;
}

export default function Profile() {
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Form fields
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    location: "",
    businessName: "",
    serviceCategory: "",
    experience: "",
    serviceCharge: "",
    certifications: "",
    portfolioImages: "",
    isAvailable: true
  });

  useEffect(() => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    fetchProfile();
  }, [currentUser, navigate]);

  const fetchProfile = async () => {
    try {
      const profileData = await api.get<User>("/profile");
      setUser(profileData);
      
      // Populate form data
      setFormData({
        name: profileData.name || "",
        phone: profileData.phone || "",
        location: profileData.location || "",
        businessName: profileData.business_name || "",
        serviceCategory: profileData.service_category || "",
        experience: profileData.experience?.toString() || "",
        serviceCharge: profileData.service_charge?.toString() || "",
        certifications: profileData.certifications || "",
        portfolioImages: profileData.portfolio_images || "",
        isAvailable: profileData.is_available ?? true
      });
    } catch (error) {
      console.error("Error fetching profile:", error);
      setMessage({ type: "error", text: "Failed to load profile" });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);

    try {
      const updateData: any = {
        name: formData.name,
        phone: formData.phone,
        location: formData.location
      };

      if (user?.role === "provider") {
        updateData.businessName = formData.businessName;
        updateData.serviceCategory = formData.serviceCategory;
        updateData.experience = formData.experience ? Number(formData.experience) : undefined;
        updateData.serviceCharge = formData.serviceCharge ? Number(formData.serviceCharge) : undefined;
        updateData.certifications = formData.certifications;
        updateData.portfolioImages = formData.portfolioImages;
        updateData.isAvailable = formData.isAvailable;
      }

      await api.put("/profile/update", updateData);
      
      setMessage({ type: "success", text: "Profile updated successfully!" });
      setEditing(false);
      fetchProfile(); // Refresh data
    } catch (error) {
      console.error("Error updating profile:", error);
      setMessage({ type: "error", text: "Failed to update profile" });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditing(false);
    // Reset form data
    if (user) {
      setFormData({
        name: user.name || "",
        phone: user.phone || "",
        location: user.location || "",
        businessName: user.business_name || "",
        serviceCategory: user.service_category || "",
        experience: user.experience?.toString() || "",
        serviceCharge: user.service_charge?.toString() || "",
        certifications: user.certifications || "",
        portfolioImages: user.portfolio_images || "",
        isAvailable: user.is_available ?? true
      });
    }
  };

  if (loading) {
    return (
      <div className="profile-container">
        <div className="profile-loading">
          <div className="spinner"></div>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile-container">
        <div className="profile-error">
          <p>Failed to load profile</p>
          <button onClick={() => navigate("/dashboard")} className="btn-secondary">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-header">
        <button onClick={() => navigate(-1)} className="back-btn">
          ← Back
        </button>
        <h1>My Profile</h1>
        {!editing && (
          <button onClick={() => setEditing(true)} className="btn-primary">
            Edit Profile
          </button>
        )}
      </div>

      {message && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="profile-content">
        <div className="profile-card">
          <div className="profile-avatar">
            <div className="avatar-circle">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="profile-info">
              <h2>{user.name}</h2>
              <p className="role-badge">{user.role.charAt(0).toUpperCase() + user.role.slice(1)}</p>
              {user.role === "provider" && (
                <div className="provider-stats">
                  <span className="rating">⭐ {user.average_rating?.toFixed(1) || "0.0"}</span>
                  <span className="reviews">({user.total_reviews || 0} reviews)</span>
                  <span className={`status ${user.is_available ? "available" : "unavailable"}`}>
                    {user.is_available ? "Available" : "Unavailable"}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="profile-fields">
            {/* Basic Information */}
            <div className="field-group">
              <h3>Basic Information</h3>
              
              <div className="field">
                <label>Full Name</label>
                {editing ? (
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="form-input"
                  />
                ) : (
                  <p>{user.name}</p>
                )}
              </div>

              <div className="field">
                <label>Email</label>
                <p>{user.email}</p>
              </div>

              <div className="field">
                <label>Phone</label>
                {editing ? (
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="form-input"
                  />
                ) : (
                  <p>{user.phone || "Not provided"}</p>
                )}
              </div>

              <div className="field">
                <label>Location</label>
                {editing ? (
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="form-input"
                  />
                ) : (
                  <p>{user.location || "Not provided"}</p>
                )}
              </div>
            </div>

            {/* Provider-specific fields */}
            {user.role === "provider" && (
              <div className="field-group">
                <h3>Business Information</h3>
                
                <div className="field">
                  <label>Business Name</label>
                  {editing ? (
                    <input
                      type="text"
                      value={formData.businessName}
                      onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                      className="form-input"
                    />
                  ) : (
                    <p>{user.business_name || "Not provided"}</p>
                  )}
                </div>

                <div className="field">
                  <label>Service Category</label>
                  {editing ? (
                    <input
                      type="text"
                      value={formData.serviceCategory}
                      onChange={(e) => setFormData({ ...formData, serviceCategory: e.target.value })}
                      className="form-input"
                    />
                  ) : (
                    <p>{user.service_category || "Not provided"}</p>
                  )}
                </div>

                <div className="field">
                  <label>Years of Experience</label>
                  {editing ? (
                    <input
                      type="number"
                      value={formData.experience}
                      onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                      className="form-input"
                    />
                  ) : (
                    <p>{user.experience ? `${user.experience} years` : "Not provided"}</p>
                  )}
                </div>

                <div className="field">
                  <label>Service Charge (₹)</label>
                  {editing ? (
                    <input
                      type="number"
                      value={formData.serviceCharge}
                      onChange={(e) => setFormData({ ...formData, serviceCharge: e.target.value })}
                      className="form-input"
                    />
                  ) : (
                    <p>{user.service_charge ? `₹${user.service_charge}` : "Not provided"}</p>
                  )}
                </div>

                <div className="field">
                  <label>Certifications</label>
                  {editing ? (
                    <textarea
                      value={formData.certifications}
                      onChange={(e) => setFormData({ ...formData, certifications: e.target.value })}
                      className="form-textarea"
                      rows={3}
                    />
                  ) : (
                    <p>{user.certifications || "Not provided"}</p>
                  )}
                </div>

                <div className="field">
                  <label>Portfolio Images (URLs)</label>
                  {editing ? (
                    <textarea
                      value={formData.portfolioImages}
                      onChange={(e) => setFormData({ ...formData, portfolioImages: e.target.value })}
                      className="form-textarea"
                      rows={2}
                      placeholder="Enter image URLs separated by commas"
                    />
                  ) : (
                    <p>{user.portfolio_images || "Not provided"}</p>
                  )}
                </div>

                {editing && (
                  <div className="field">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={formData.isAvailable}
                        onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
                      />
                      Available for bookings
                    </label>
                  </div>
                )}
              </div>
            )}
          </div>

          {editing && (
            <div className="profile-actions">
              <button onClick={handleCancel} className="btn-secondary" disabled={saving}>
                Cancel
              </button>
              <button onClick={handleSave} className="btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .profile-container {
          max-width: 800px;
          margin: 0 auto;
          padding: 2rem;
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }

        .profile-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 2rem;
        }

        .profile-header h1 {
          color: white;
          font-size: 2rem;
          font-weight: 700;
          margin: 0;
        }

        .back-btn {
          background: rgba(255, 255, 255, 0.2);
          color: white;
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.2s;
        }

        .back-btn:hover {
          background: rgba(255, 255, 255, 0.3);
        }

        .profile-loading, .profile-error {
          text-align: center;
          padding: 3rem;
          color: white;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid rgba(255, 255, 255, 0.3);
          border-top: 4px solid white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 1rem;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .message {
          padding: 1rem;
          border-radius: 8px;
          margin-bottom: 1rem;
          font-weight: 600;
        }

        .message.success {
          background: #10b981;
          color: white;
        }

        .message.error {
          background: #ef4444;
          color: white;
        }

        .profile-card {
          background: white;
          border-radius: 16px;
          padding: 2rem;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
        }

        .profile-avatar {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          margin-bottom: 2rem;
          padding-bottom: 2rem;
          border-bottom: 2px solid #f3f4f6;
        }

        .avatar-circle {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 2rem;
          font-weight: 700;
        }

        .profile-info h2 {
          margin: 0 0 0.5rem 0;
          font-size: 1.5rem;
          color: #1f2937;
        }

        .role-badge {
          background: #3b82f6;
          color: white;
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.875rem;
          font-weight: 600;
          display: inline-block;
          margin-bottom: 0.5rem;
        }

        .provider-stats {
          display: flex;
          gap: 1rem;
          align-items: center;
        }

        .rating {
          color: #f59e0b;
          font-weight: 600;
        }

        .reviews {
          color: #6b7280;
          font-size: 0.875rem;
        }

        .status {
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .status.available {
          background: #10b981;
          color: white;
        }

        .status.unavailable {
          background: #ef4444;
          color: white;
        }

        .field-group {
          margin-bottom: 2rem;
        }

        .field-group h3 {
          color: #1f2937;
          font-size: 1.25rem;
          font-weight: 700;
          margin-bottom: 1rem;
          padding-bottom: 0.5rem;
          border-bottom: 2px solid #e5e7eb;
        }

        .field {
          margin-bottom: 1.5rem;
        }

        .field label {
          display: block;
          font-weight: 600;
          color: #374151;
          margin-bottom: 0.5rem;
        }

        .field p {
          color: #6b7280;
          margin: 0;
          padding: 0.75rem 0;
        }

        .form-input, .form-textarea {
          width: 100%;
          padding: 0.75rem;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          font-size: 1rem;
          transition: border-color 0.2s;
        }

        .form-input:focus, .form-textarea:focus {
          outline: none;
          border-color: #3b82f6;
        }

        .checkbox-label {
          display: flex !important;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
        }

        .checkbox-label input[type="checkbox"] {
          width: auto;
        }

        .profile-actions {
          display: flex;
          gap: 1rem;
          justify-content: flex-end;
          margin-top: 2rem;
          padding-top: 2rem;
          border-top: 2px solid #f3f4f6;
        }

        .btn-primary, .btn-secondary {
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          border: none;
        }

        .btn-primary {
          background: #3b82f6;
          color: white;
        }

        .btn-primary:hover:not(:disabled) {
          background: #2563eb;
        }

        .btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-secondary {
          background: #f3f4f6;
          color: #374151;
        }

        .btn-secondary:hover {
          background: #e5e7eb;
        }

        @media (max-width: 768px) {
          .profile-container {
            padding: 1rem;
          }

          .profile-header {
            flex-direction: column;
            gap: 1rem;
            align-items: flex-start;
          }

          .profile-avatar {
            flex-direction: column;
            text-align: center;
          }

          .provider-stats {
            justify-content: center;
          }

          .profile-actions {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
}