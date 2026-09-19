/**
 * ServiceBrands.tsx — Display all brands for a selected service
 */

import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { getCurrentUser, logoutUser } from "@/lib/auth";
import EnhancedBookingModal from "@/components/EnhancedBookingModal";

interface Brand {
  name: string;
  rating: string;
  reviews: string;
  location: string;
  price?: string;  // Individual brand pricing
  discount?: string; // Optional discount
  image?: string; // Brand/service image
  verified?: boolean; // Verified badge
  responseTime?: string; // Response time (e.g., "Within 30 mins")
}

interface SubOption {
  icon: string;
  label: string;
  price: string;
  duration: string;
  brands?: Brand[];
  subTreatments?: string[]; // Sub-options like "Detox Cleanup", "Casmara Cleanup"
}

interface ServiceOption {
  icon: string;
  label: string;
  price: string;
  duration: string;
  brands?: Brand[];
  subTreatments?: string[]; // Sub-options
}

export default function ServiceBrands() {
  const navigate = useNavigate();
  const location = useLocation();
  const [userName, setUserName] = useState("");
  
  // Coupon states
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponError, setCouponError] = useState("");
  const [originalPrice, setOriginalPrice] = useState(0);
  const [finalPrice, setFinalPrice] = useState(0);
  const [bookingLocation, setBookingLocation] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [selectedSubTreatment, setSelectedSubTreatment] = useState("");
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [bookingDetails, setBookingDetails] = useState<any>(null);
  
  // Available coupons
  const OFFERS = [
    { code: "FIRST30", discount: "30% OFF", title: "First Booking Offer", icon: "🎉" },
    { code: "WEEKEND20", discount: "20% OFF", title: "Weekend Special", icon: "✨" },
    { code: "CLEAN500", discount: "₹500 OFF", title: "Cleaning Combo", icon: "🧹" },
    { code: "AC15", discount: "15% OFF", title: "AC Service Deal", icon: "❄️" }
  ];
  
  // Get service data from navigation state
  const serviceData = location.state as {
    serviceName: string;
    serviceIcon: string;
    serviceColor: string;
    option: ServiceOption;
  } | null;

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      navigate("/login");
      return;
    }
    setUserName(user.name);

    // Redirect if no service data
    if (!serviceData) {
      navigate("/dashboard");
    }
  }, [navigate, serviceData]);

  function handleLogout() {
    logoutUser();
    navigate("/login");
  }

  function handleBookBrand(brand: Brand) {
    // Extract price from brand or service option
    const priceStr = brand.price || serviceData?.option.price || "₹0";
    const price = parseInt(priceStr.replace(/[^0-9]/g, ''));
    
    console.log("Opening booking modal for:", brand.name, "Price:", price);
    
    setSelectedBrand(brand);
    setOriginalPrice(price);
    setFinalPrice(price);
    setShowBookingModal(true);
    setCouponCode("");
    setAppliedCoupon(null);
    setCouponError("");
  }

  function applyCoupon() {
    setCouponError("");
    
    if (!couponCode.trim()) {
      setCouponError("Please enter a coupon code");
      return;
    }

    // Find matching coupon
    const coupon = OFFERS.find(offer => 
      offer.code.toUpperCase() === couponCode.toUpperCase()
    );

    if (!coupon) {
      setCouponError("Invalid coupon code");
      setAppliedCoupon(null);
      setFinalPrice(originalPrice);
      return;
    }

    // Calculate discount
    let discountAmount = 0;
    if (coupon.discount.includes('%')) {
      // Percentage discount
      const percentage = parseInt(coupon.discount);
      discountAmount = (originalPrice * percentage) / 100;
      console.log(`Percentage discount: ${percentage}% of ₹${originalPrice} = ₹${discountAmount}`);
    } else {
      // Fixed amount discount
      discountAmount = parseInt(coupon.discount.replace(/[^0-9]/g, ''));
      console.log(`Fixed discount: ₹${discountAmount}`);
    }

    // Round off the final price to nearest integer
    const newPrice = Math.round(Math.max(0, originalPrice - discountAmount));
    console.log(`Original: ₹${originalPrice}, Discount: ₹${discountAmount}, Final: ₹${newPrice}`);
    
    setFinalPrice(newPrice);
    setAppliedCoupon(coupon);
    setCouponError("");
  }

  function removeCoupon() {
    setAppliedCoupon(null);
    setCouponCode("");
    setFinalPrice(originalPrice);
    setCouponError("");
  }

  function confirmBooking() {
    if (serviceData?.option.subTreatments && serviceData.option.subTreatments.length > 0 && !selectedSubTreatment) {
      alert("Please select a treatment type");
      return;
    }

    if (!bookingLocation.trim()) {
      alert("Please enter your location");
      return;
    }

    if (!paymentMethod) {
      alert("Please select a payment method");
      return;
    }

    // Save booking
    const booking = {
      id: Date.now().toString(),
      serviceName: serviceData?.serviceName,
      serviceLabel: serviceData?.option.label,
      serviceIcon: serviceData?.serviceIcon,
      serviceOption: serviceData?.option.label,
      subTreatment: selectedSubTreatment || null,
      providerName: selectedBrand?.name,
      brandName: selectedBrand?.name,
      price: finalPrice,
      originalPrice: originalPrice,
      discount: appliedCoupon ? appliedCoupon.discount : null,
      location: bookingLocation,
      paymentMethod: paymentMethod,
      date: new Date().toLocaleDateString("en-IN"),
      bookingDate: new Date().toLocaleString(),
      status: "pending",
      image: selectedBrand?.image
    };

    // Get existing bookings
    const existingBookings = JSON.parse(localStorage.getItem("qs_bookings") || "[]");
    existingBookings.push(booking);
    localStorage.setItem("qs_bookings", JSON.stringify(existingBookings));

    // Show success popup instead of alert
    setBookingDetails(booking);
    setShowSuccessPopup(true);
    setShowBookingModal(false);
  }

  function closeSuccessPopup() {
    setShowSuccessPopup(false);
    navigate("/dashboard");
  }

  if (!serviceData) {
    return null;
  }

  const { serviceName, serviceIcon, serviceColor, option } = serviceData;
  const brands = option.brands || [];

  // Calculate starting price (lowest price among all brands)
  const getStartingPrice = () => {
    if (brands.length === 0) {
      return option.price;
    }
    
    const prices = brands
      .map(brand => {
        const priceStr = brand.price || option.price;
        return parseInt(priceStr.replace(/[^0-9]/g, ''));
      })
      .filter(price => !isNaN(price));
    
    if (prices.length === 0) {
      return option.price;
    }
    
    const minPrice = Math.min(...prices);
    return `Starting from ₹${minPrice}`;
  };

  return (
    <div className="service-brands-page">
      {/* Navbar */}
      <header className="db-nav">
        <div className="db-nav-left">
          <div className="db-logo" onClick={() => navigate("/dashboard")} style={{ cursor: "pointer" }}>
            ⚡ QuickServIndia
          </div>
        </div>
        <div className="db-nav-right">
          <span className="db-greeting">Hi, {userName.split(" ")[0]} 👋</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="brands-main">
        {/* Back Button */}
        <button onClick={() => navigate("/dashboard")} className="back-button">
          ← Back to Dashboard
        </button>

        {/* Service Header */}
        <div className="brands-header" style={{ background: `linear-gradient(135deg, ${serviceColor} 0%, hsl(210 85% 60%) 100%)` }}>
          <div className="brands-header-content">
            <span className="brands-header-icon">{serviceIcon}</span>
            <div>
              <h1 className="brands-title">{serviceName}</h1>
              <p className="brands-subtitle">{option.icon} {option.label}</p>
            </div>
          </div>
          <div className="brands-header-meta">
            <div className="meta-item">
              <span className="meta-label">Price</span>
              <span className="meta-value">{getStartingPrice()}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Duration</span>
              <span className="meta-value">{option.duration}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Providers</span>
              <span className="meta-value">{brands.length}</span>
            </div>
          </div>
        </div>

        {/* Brands Grid */}
        <div className="brands-container">
          <h2 className="brands-section-title">
            🏢 Available Service Providers ({brands.length})
          </h2>
          
          {brands.length === 0 ? (
            <div className="no-brands">
              <p>No providers available for this service yet.</p>
              <button onClick={() => navigate("/dashboard")} className="btn-primary">
                Back to Dashboard
              </button>
            </div>
          ) : (
            <div className="brands-grid">
              {brands.map((brand, index) => (
                <div key={index} className="brand-card">
                  {/* Brand Image */}
                  {brand.image && (
                    <div className="brand-card-image" style={{ backgroundImage: `url(${brand.image})` }}>
                      <div className="brand-card-image-overlay"></div>
                      {brand.discount && (
                        <div className="brand-discount-badge">{brand.discount} OFF</div>
                      )}
                      {brand.verified && (
                        <div className="brand-verified-badge">✓ Verified</div>
                      )}
                    </div>
                  )}
                  
                  <div className="brand-card-content">
                    <div className="brand-card-header">
                      <div className="brand-icon">🏢</div>
                      <div className="brand-info-main">
                        <h3 className="brand-name">{brand.name}</h3>
                        <p className="brand-location">📍 {brand.location}</p>
                      </div>
                    </div>
                    
                    <div className="brand-stats">
                      <div className="stat-item">
                        <span className="stat-icon">⭐</span>
                        <span className="stat-value">{brand.rating}</span>
                        <span className="stat-label">Rating</span>
                      </div>
                      <div className="stat-divider"></div>
                      <div className="stat-item">
                        <span className="stat-icon">💬</span>
                        <span className="stat-value">{brand.reviews}</span>
                        <span className="stat-label">Reviews</span>
                      </div>
                      {brand.responseTime && (
                        <>
                          <div className="stat-divider"></div>
                          <div className="stat-item">
                            <span className="stat-icon">⚡</span>
                            <span className="stat-value-small">{brand.responseTime}</span>
                          </div>
                        </>
                      )}
                    </div>

                    <div className="brand-details">
                      <div className="detail-row">
                        <span className="detail-label">Service:</span>
                        <span className="detail-value">{option.label}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Price:</span>
                        <span className="detail-value detail-price" style={{ color: serviceColor }}>
                          {brand.price || option.price}
                          {brand.discount && !brand.image && (
                            <span className="brand-discount-inline"> {brand.discount} OFF</span>
                          )}
                        </span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Duration:</span>
                        <span className="detail-value">{option.duration}</span>
                      </div>
                    </div>

                    <button 
                      className="brand-book-btn"
                      style={{ background: serviceColor }}
                      onClick={() => handleBookBrand(brand)}
                    >
                      Book with {brand.name.split(' ')[0]}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Enhanced Booking Modal with all features */}
      {showBookingModal && selectedBrand && serviceData && (
        <EnhancedBookingModal
          isOpen={showBookingModal}
          onClose={() => {
            setShowBookingModal(false);
            setSelectedBrand(null);
          }}
          service={{
            name: serviceData.serviceName,
            icon: serviceData.serviceIcon
          }}
          subOption={serviceData.option}
          brand={selectedBrand}
        />
      )}

      {/* Success Popup */}
      {showSuccessPopup && bookingDetails && (
        <>
          <div className="modal-overlay" onClick={closeSuccessPopup}>
            <div className="success-popup" onClick={(e) => e.stopPropagation()}>
              <div className="success-icon">
                ✓
              </div>
              <h2 className="success-title">Booking Confirmed!</h2>
              <p className="success-message">
                Your service has been successfully booked. We'll send you a confirmation shortly.
              </p>
              <div className="success-details">
                <div className="success-detail-row">
                  <span className="success-detail-label">Service:</span>
                  <span className="success-detail-value">{bookingDetails.serviceOption}</span>
                </div>
                {bookingDetails.subTreatment && (
                  <div className="success-detail-row">
                    <span className="success-detail-label">Treatment:</span>
                    <span className="success-detail-value">{bookingDetails.subTreatment}</span>
                  </div>
                )}
                <div className="success-detail-row">
                  <span className="success-detail-label">Provider:</span>
                  <span className="success-detail-value">{bookingDetails.brand}</span>
                </div>
                <div className="success-detail-row">
                  <span className="success-detail-label">Payment:</span>
                  <span className="success-detail-value">{bookingDetails.paymentMethod}</span>
                </div>
                <div className="success-detail-row">
                  <span className="success-detail-label">Total Amount:</span>
                  <span className="success-detail-value" style={{ color: '#10b981', fontSize: '18px' }}>
                    {bookingDetails.price}
                  </span>
                </div>
              </div>
              <button className="success-button" onClick={closeSuccessPopup}>
                Back to Dashboard
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
