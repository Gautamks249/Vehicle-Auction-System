import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MapPin, Zap, Gauge } from 'lucide-react';
import Countdown from '../components/Countdown';
import './HomePage.css';

function HomePage() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [pollingInterval, setPollingInterval] = useState(null);

  useEffect(() => {
    fetchVehicles();
    
    // Poll for vehicle updates every 3 seconds
    const interval = setInterval(fetchVehicles, 3000);
    setPollingInterval(interval);
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, []);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/vehicles');
      if (!response.ok) throw new Error('Failed to fetch vehicles');
      const data = await response.json();
      setVehicles(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredVehicles = vehicles.filter(vehicle => {
    if (filter === 'all') return true;
    if (filter === 'electric') return vehicle.fuelType === 'Electric';
    if (filter === 'hybrid') return vehicle.fuelType === 'Hybrid';
    if (filter === 'luxury') return ['BMW', 'Mercedes-Benz', 'Tesla'].includes(vehicle.make);
    return true;
  });

  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-content">
          <h1>Find Your Dream Vehicle</h1>
          <p>Browse thousands of vehicles at unbeatable prices through our auction platform</p>
          <Link to="/register" className="hero-btn">Start Bidding Now</Link>
        </div>
      </section>

      <section className="filters-section">
        <div className="container">
          <h2>Browse Vehicles</h2>
          <div className="filter-buttons">
            <button 
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All Vehicles
            </button>
            <button 
              className={`filter-btn ${filter === 'electric' ? 'active' : ''}`}
              onClick={() => setFilter('electric')}
            >
              ⚡ Electric
            </button>
            <button 
              className={`filter-btn ${filter === 'hybrid' ? 'active' : ''}`}
              onClick={() => setFilter('hybrid')}
            >
              🔋 Hybrid
            </button>
            <button 
              className={`filter-btn ${filter === 'luxury' ? 'active' : ''}`}
              onClick={() => setFilter('luxury')}
            >
              👑 Luxury
            </button>
          </div>
        </div>
      </section>

      <section className="vehicles-section">
        <div className="container">
          {loading && <div className="loading">Loading vehicles...</div>}
          {error && <div className="error">Error: {error}</div>}
          
          {!loading && !error && (
            <>
              <p className="vehicles-count">{filteredVehicles.length} vehicles available</p>
              <div className="vehicles-grid">
                {filteredVehicles.map(vehicle => (
                  <Link 
                    to={`/vehicle/${vehicle.id}`} 
                    key={vehicle.id}
                    className={`vehicle-card ${vehicle.status === 'sold' ? 'sold' : ''}`}
                  >
                    <div className={`vehicle-image ${vehicle.status === 'sold' ? 'sold-image' : ''}`}>
                      <img 
                        src={vehicle.image || (vehicle.images && vehicle.images[0]) || 'https://via.placeholder.com/300x200?text=Vehicle'} 
                        alt={`${vehicle.make} ${vehicle.model}`}
                      />
                      <span className={`vehicle-status ${vehicle.status === 'sold' ? 'sold-badge' : 'active-badge'}`}>
                        {vehicle.status === 'sold' ? '✓ SOLD' : 'ACTIVE'}
                      </span>
                    </div>

                    <div className="vehicle-info">
                      <div className="vehicle-header">
                        <h3>{vehicle.year} {vehicle.make} {vehicle.model}</h3>
                        <button className="like-btn" onClick={(e) => { e.stopPropagation(); /* TODO: like action */ }}>
                          <Heart size={20} />
                        </button>
                      </div>

                      <p className="vehicle-condition">{vehicle.condition}</p>

                      <div className="vehicle-specs">
                        <div className="spec">
                          <Gauge size={16} />
                          <span>{vehicle.mileage.toLocaleString()} miles</span>
                        </div>
                        <div className="spec">
                          <Zap size={16} />
                          <span>{vehicle.fuelType}</span>
                        </div>
                        <div className="spec">
                          <span>📦 {vehicle.transmission}</span>
                        </div>
                      </div>

                      <p className="vehicle-description">{vehicle.description}</p>

                      <div className="vehicle-pricing">
                        <div className="price-info">
                          <span className="label">Current Bid</span>
                          <span className="price">${vehicle.currentBid.toLocaleString()}</span>
                        </div>
                        <div className="price-info">
                          <span className="label">Starting: ${vehicle.startingBid.toLocaleString()}</span>
                        </div>
                      </div>

+                      <Countdown endTime={vehicle.auctionEndsAt} className="vehicle-countdown" />
+
                      <button className="view-btn" onClick={(e) => { e.stopPropagation(); navigate(`/vehicle/${vehicle.id}`); }}>
                        {vehicle.status === 'sold' ? 'View Details' : 'View Details & Bid'}
                      </button>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

export default HomePage;
