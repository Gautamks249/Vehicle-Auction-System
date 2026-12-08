import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Heart, Share2, MapPin, Gauge, Zap, Users, TrendingUp, Download } from 'lucide-react';
import Countdown from '../components/Countdown';
import './VehicleDetailsPage.css';

function VehicleDetailsPage({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bidAmount, setBidAmount] = useState('');
  const [bidError, setBidError] = useState('');
  const [bidSuccess, setBidSuccess] = useState('');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [bidPollingInterval, setBidPollingInterval] = useState(null);

  useEffect(() => {
    fetchVehicle();
    // Poll for bid updates every 2 seconds
    const interval = setInterval(fetchBids, 2000);
    setBidPollingInterval(interval);
    return () => clearInterval(interval);
  }, [id]);

  const fetchBids = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/bids/${id}`);
      if (response.ok) {
        const data = await response.json();
        setBids(data);
      }
    } catch (error) {
      console.error('Error fetching bids:', error);
    }
  };

  const fetchVehicle = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/vehicles/${id}`);
      if (!response.ok) throw new Error('Vehicle not found');
      const data = await response.json();
      setVehicle(data);
      setBids(data.bidHistory || []);
    } catch (error) {
      console.error('Error fetching vehicle:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBid = async (e) => {
    e.preventDefault();
    setBidError('');
    setBidSuccess('');

    if (!user) {
      navigate('/login');
      return;
    }

    if (!bidAmount || parseFloat(bidAmount) <= vehicle.currentBid) {
      setBidError(`Bid must be higher than $${vehicle.currentBid.toLocaleString()}`);
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/bids', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          vehicleId: id,
          amount: parseFloat(bidAmount)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setBidError(data.message || 'Bid failed');
        return;
      }

      setBidSuccess(`Your bid of $${parseFloat(bidAmount).toLocaleString()} has been placed!`);
      setBidAmount('');
      fetchVehicle();
      setTimeout(() => setBidSuccess(''), 3000);
    } catch (error) {
      setBidError(error.message || 'An error occurred');
    }
  };

  // Buying via "Buy Now" is disabled. Vehicles are marked sold only after admin approves the highest bid.

  if (loading) {
    return <div className="loading-container">Loading vehicle details...</div>;
  }

  if (!vehicle) {
    return <div className="error-container">Vehicle not found</div>;
  }

  // Support both single image and images array
  const images = Array.isArray(vehicle.images) ? vehicle.images : (vehicle.image ? [vehicle.image] : ['https://via.placeholder.com/800x600?text=Vehicle']);

  return (
    <div className="vehicle-details-page">
      <button className="back-btn" onClick={() => navigate('/')}>
        <ChevronLeft size={24} />
        Back to Listings
      </button>

      <div className="details-container">
        {/* Image Gallery */}
        <div className="gallery-section">
          <div className={`main-image ${vehicle.status === 'sold' ? 'sold' : ''}`}>
            <img src={images[currentImageIndex] || images[0]} alt="Vehicle" />
            <span className="vehicle-status">{vehicle.status === 'sold' ? '✓ SOLD' : 'ACTIVE'}</span>
          </div>

          {images.length > 1 && (
            <div className="thumbnails">
              {images.map((img, idx) => (
                <img
                  key={idx}
                  src={img}
                  alt={`Thumbnail ${idx}`}
                  className={`thumbnail ${idx === currentImageIndex ? 'active' : ''}`}
                  onClick={() => setCurrentImageIndex(idx)}
                />
              ))}
            </div>
          )}

          <div className="image-actions">
            <button className="action-btn">
              <Heart size={20} />
            </button>
            <button className="action-btn">
              <Share2 size={20} />
            </button>
          </div>
        </div>

        {/* Details */}
        <div className="details-section">
          <h1>{vehicle.year} {vehicle.make} {vehicle.model}</h1>
          <Countdown endTime={vehicle.auctionEndsAt} className="details-countdown" />
          <p className="condition-badge">{vehicle.condition}</p>

          {/* Specs Grid */}
          <div className="specs-grid">
            <div className="spec-item">
              <Gauge size={20} />
              <div>
                <span className="spec-label">Mileage</span>
                <span className="spec-value">{vehicle.mileage.toLocaleString()} miles</span>
              </div>
            </div>
            <div className="spec-item">
              <Zap size={20} />
              <div>
                <span className="spec-label">Fuel Type</span>
                <span className="spec-value">{vehicle.fuelType}</span>
              </div>
            </div>
            <div className="spec-item">
              <span className="spec-icon">⚙️</span>
              <div>
                <span className="spec-label">Transmission</span>
                <span className="spec-value">{vehicle.transmission}</span>
              </div>
            </div>
            <div className="spec-item">
              <span className="spec-icon">🎨</span>
              <div>
                <span className="spec-label">Color</span>
                <span className="spec-value">{vehicle.color}</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="description-section">
            <h3>Description</h3>
            <p>{vehicle.description}</p>
          </div>

          {/* Seller Info */}
          <div className="seller-section">
            <h3>Seller Information</h3>
            <div className="seller-card">
              <div className="seller-header">
                <div className="seller-avatar">
                  {vehicle.sellerInfo.fullName.charAt(0)}
                </div>
                <div className="seller-info">
                  <h4>{vehicle.sellerInfo.fullName}</h4>
                  <p className="seller-username">@{vehicle.sellerInfo.username}</p>
                </div>
              </div>
              <div className="seller-details">
                <p><strong>📧 Email:</strong> {vehicle.sellerInfo.email}</p>
                <p><strong>📞 Phone:</strong> {vehicle.sellerInfo.phone}</p>
                <p><strong>📍 Location:</strong> {vehicle.sellerInfo.city}, {vehicle.sellerInfo.state}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bidding Section */}
        <div className="bidding-section">
          {/* Pricing Card */}
          <div className="pricing-card">
            <div className="price-item">
              <span className="price-label">Starting Bid</span>
              <span className="price-value">${vehicle.startingBid.toLocaleString()}</span>
            </div>

            <div className="divider"></div>

            <div className="price-item highlight">
              <span className="price-label">Current Bid</span>
              <span className="price-value current">${vehicle.currentBid.toLocaleString()}</span>
            </div>

            {bids.length > 0 && (
              <p className="bid-count">
                <TrendingUp size={16} />
                {bids.length} bids placed
              </p>
            )}
          </div>

          {/* Bid History */}
          {bids.length > 0 && (
            <div className="bid-history">
              <div className="bid-history-header">
                <h3>
                  <Users size={20} />
                  Bidding History ({bids.length})
                </h3>
                {bids.length > 0 && (
                  <span className="highest-bidder">
                    🏆 Highest: ${bids[0].amount.toLocaleString()}
                  </span>
                )}
              </div>
              <div className="bids-list">
                {bids.map((bid, index) => (
                  <div key={bid.id} className={`bid-item ${index === 0 ? 'highest-bid' : ''}`}>
                    <div className="bid-left">
                      <div className="bid-rank">
                        {index === 0 && <span className="badge highest">1st</span>}
                        {index === 1 && <span className="badge second">2nd</span>}
                        {index === 2 && <span className="badge third">3rd</span>}
                        {index > 2 && <span className="badge other">#{index + 1}</span>}
                      </div>
                      <div className="bid-details">
                        <span className="bidder-name">
                          {bid.bidderInfo?.fullName || 'Anonymous'}
                          {index === 0 && <span className="leading-badge">LEADING</span>}
                        </span>
                        <span className="bid-time">
                          {new Date(bid.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <div className="bid-right">
                      <span className={`bid-amount ${index === 0 ? 'highest' : ''}`}>
                        ${bid.amount.toLocaleString()}
                      </span>
                      {bid.approved && (
                        <span className="bid-status approved">✓ Approved</span>
                      )}
                      {bid.rejected && (
                        <span className="bid-status rejected">✗ Rejected</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bid Form */}
          {vehicle.status !== 'sold' && (
            <>
            <form onSubmit={handleBid} className="bid-form">
                <h3>Place Your Bid</h3>
                
                {bidError && <div className="alert error-alert">{bidError}</div>}
                {bidSuccess && <div className="alert success-alert">{bidSuccess}</div>}

                {user && (!user.verified || !user.approved) && (
                  <div className="alert warning-alert">
                    ⏳ Your account is pending approval. Once approved by admin, you can place bids.
                  </div>
                )}

                <div className="form-group">
                  <label>Your Bid Amount</label>
                  <div className="bid-input-group">
                    <span className="currency">$</span>
                    <input
                      type="number"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      placeholder={vehicle.currentBid.toString()}
                      min={vehicle.currentBid}
                      step="100"
                      disabled={user && (!user.verified || !user.approved)}
                    />
                  </div>
                  <small>Minimum bid: ${(vehicle.currentBid + 100).toLocaleString()}</small>
                </div>

                <button 
                  type="submit" 
                  className="bid-btn"
                  disabled={!user || (user && (!user.verified || !user.approved))}
                >
                  {!user ? 'Log in to Bid' : (user && (!user.verified || !user.approved) ? 'Pending Admin Approval' : 'Place Bid')}
                </button>

                {!user && (
                  <p className="auth-required">
                    <a onClick={() => navigate('/login')}>Log in</a> to place a bid
                  </p>
                )}
              </form>

              {/* Buy Now removed: vehicles are sold only after admin approves highest bid */}
            </>
          )}

          {vehicle.status === 'sold' && (
            <div className="sold-badge">
              ✓ This vehicle has been sold
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default VehicleDetailsPage;
