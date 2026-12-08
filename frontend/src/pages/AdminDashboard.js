import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LogOut, Users, Car, TrendingUp, ShoppingCart,
  DollarSign, BarChart3, PieChart, Clock, CheckCircle,
  AlertCircle, Eye, Edit, Trash2, Search
} from 'lucide-react';
import './AdminDashboard.css';

function AdminDashboard() {
  const navigate = useNavigate();
  const [adminUser, setAdminUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [pendingBids, setPendingBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [refreshInterval, setRefreshInterval] = useState(null);
  const [selectedVehicleBids, setSelectedVehicleBids] = useState(null);
  const [selectedVehicleForBids, setSelectedVehicleForBids] = useState(null);

  useEffect(() => {
    checkAdminAuth();
    fetchDashboardData();
    // Fetch pending bids now and then poll regularly
    fetchPendingBids();
    const interval = setInterval(() => {
      // Refresh pending bids irrespective of active tab to keep admin view up-to-date
      fetchPendingBids();
      // Also refresh vehicles if on vehicles tab
      if (activeTab === 'vehicles') fetchDashboardData();
    }, 5000);

    setRefreshInterval(interval);

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeTab]);

  // Dedicated fetch for pending bids with error handling
  const fetchPendingBids = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        setPendingBids([]);
        return;
      }

      const response = await fetch('http://localhost:5000/api/admin/pending-bids', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) {
        console.error('Failed to fetch pending bids:', response.status, response.statusText);
        setPendingBids([]);
        return;
      }

      const data = await response.json();
      setPendingBids(data);
    } catch (error) {
      console.error('Error fetching pending bids:', error);
      setPendingBids([]);
    }
  };

  const checkAdminAuth = () => {
    const token = localStorage.getItem('adminToken');
    const admin = localStorage.getItem('adminUser');

    if (!token || !admin) {
      navigate('/admin/login');
      return;
    }

    setAdminUser(JSON.parse(admin));
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch all data
      const [usersRes, vehiclesRes, purchasesRes, pendingBidsRes] = await Promise.all([
        fetch('http://localhost:5000/api/users'),
        fetch('http://localhost:5000/api/vehicles'),
        fetch('http://localhost:5000/api/purchases/admin/all'),
        fetch('http://localhost:5000/api/admin/pending-bids', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` }
        })
      ]);

      if (!usersRes.ok || !vehiclesRes.ok || !purchasesRes.ok) {
        throw new Error('Failed to fetch dashboard data');
      }

      const usersData = await usersRes.json();
      const vehiclesData = await vehiclesRes.json();
      const purchasesData = await purchasesRes.json();
      const pendingBidsData = pendingBidsRes.ok ? await pendingBidsRes.json() : [];

      setUsers(usersData);
      setVehicles(vehiclesData);
      setPurchases(purchasesData);
      setPendingBids(pendingBidsData);

      // Calculate stats
      const activeVehicles = vehiclesData.filter(v => v.status === 'active').length;
      const soldVehicles = vehiclesData.filter(v => v.status === 'sold').length;
      const totalBids = vehiclesData.reduce((sum, v) => sum + (v.bidHistory?.length || 0), 0);
      const totalRevenue = purchasesData.reduce((sum, p) => sum + (p.purchasePrice || 0), 0);
      const avgBidPerVehicle = vehiclesData.length > 0 ? (totalBids / vehiclesData.length).toFixed(2) : 0;

      setStats({
        totalUsers: usersData.length,
        totalVehicles: vehiclesData.length,
        activeVehicles,
        soldVehicles,
        totalBids,
        pendingBidsCount: pendingBidsData.length,
        totalPurchases: purchasesData.length,
        totalRevenue,
        avgBidPerVehicle,
        totalMileage: vehiclesData.reduce((sum, v) => sum + (v.mileage || 0), 0)
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      alert('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    navigate('/admin/login');
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        const response = await fetch(`http://localhost:5000/api/users/${userId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
          }
        });

        if (response.ok) {
          setUsers(users.filter(u => u.id !== userId));
          alert('User deleted successfully');
        }
      } catch (error) {
        alert('Error deleting user');
      }
    }
  };

  const handleApproveUser = async (userId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/admin/approve-user/${userId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setUsers(users.map(u => u.id === userId ? data.user : u));
        alert('User approved successfully');
      } else {
        alert('Failed to approve user');
      }
    } catch (error) {
      alert('Error approving user');
    }
  };

  const handleDeleteVehicle = async (vehicleId) => {
    if (window.confirm('Are you sure you want to delete this vehicle?')) {
      try {
        const response = await fetch(`http://localhost:5000/api/vehicles/${vehicleId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
          }
        });

        if (response.ok) {
          setVehicles(vehicles.filter(v => v.id !== vehicleId));
          alert('Vehicle deleted successfully');
        }
      } catch (error) {
        alert('Error deleting vehicle');
      }
    }
  };

  const handleViewVehicleBids = async (vehicleId) => {
    try {
      // Try to get bids from already fetched vehicles
      const vehicle = vehicles.find(v => v.id === vehicleId);
      if (vehicle && vehicle.bidHistory && vehicle.bidHistory.length > 0) {
        const sorted = [...vehicle.bidHistory].sort((a, b) => b.amount - a.amount);
        setSelectedVehicleForBids(vehicle);
        setSelectedVehicleBids(sorted);
        return;
      }

      // Otherwise fetch the vehicle details from API
      const resp = await fetch(`http://localhost:5000/api/vehicles/${vehicleId}`);
      if (!resp.ok) throw new Error('Failed to fetch vehicle bids');
      const data = await resp.json();
      const sorted = (data.bidHistory || []).sort((a, b) => b.amount - a.amount);
      setSelectedVehicleForBids(data);
      setSelectedVehicleBids(sorted);
    } catch (error) {
      console.error('Error fetching vehicle bids:', error);
      alert('Failed to load bids for this vehicle');
    }
  };

  const handleCloseVehicleBids = () => {
    setSelectedVehicleBids(null);
    setSelectedVehicleForBids(null);
  };

  const handleApproveBid = async (vehicleId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/admin/approve-bid/${vehicleId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        }
      });

      if (response.ok) {
        const result = await response.json();
        setPendingBids(pendingBids.filter(bid => bid.vehicleId !== vehicleId));
        alert('Highest bid approved! Purchase record created.');
        // Refresh dashboard to update vehicle status
        fetchDashboardData();
      } else {
        alert('Failed to approve bid');
      }
    } catch (error) {
      console.error('Error approving bid:', error);
      alert('Error approving bid');
    }
  };

  const handleRejectBid = async (bidId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/admin/reject-bid/${bidId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        }
      });

      if (response.ok) {
        setPendingBids(pendingBids.map(bid => ({
          ...bid,
          allBids: bid.allBids.map(b => b.id === bidId ? { ...b, status: 'rejected' } : b)
        })));
        alert('Bid rejected successfully');
        fetchDashboardData();
      } else {
        alert('Failed to reject bid');
      }
    } catch (error) {
      console.error('Error rejecting bid:', error);
      alert('Error rejecting bid');
    }
  };

  const filteredUsers = users.filter(user =>
    user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredVehicles = vehicles.filter(vehicle =>
    `${vehicle.year} ${vehicle.make} ${vehicle.model}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPurchases = purchases.filter(purchase =>
    purchase.vehicleId?.toString().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <div className="admin-header">
        <div className="header-content">
          <div className="header-left">
            <h1>🔐 Admin Dashboard</h1>
            <p>Welcome, {adminUser?.username}!</p>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="nav-tabs">
        <button
          className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          📊 Overview
        </button>
        <button
          className={`tab ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          👥 Users ({users.length})
        </button>
        <button
          className={`tab ${activeTab === 'vehicles' ? 'active' : ''}`}
          onClick={() => setActiveTab('vehicles')}
        >
          🚗 Vehicles ({vehicles.length})
        </button>
        <button
          className={`tab ${activeTab === 'bids' ? 'active' : ''}`}
          onClick={() => setActiveTab('bids')}
        >
          🏆 Pending Bids ({pendingBids.length})
        </button>
        <button
          className={`tab ${activeTab === 'purchases' ? 'active' : ''}`}
          onClick={() => setActiveTab('purchases')}
        >
          💳 Purchases ({purchases.length})
        </button>
      </div>

      <div className="dashboard-content">
        {/* Overview Tab */}
        {activeTab === 'overview' && stats && (
          <div className="tab-content">
            {/* Statistics Grid */}
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon users">
                  <Users size={24} />
                </div>
                <div className="stat-info">
                  <p className="stat-label">Total Users</p>
                  <p className="stat-value">{stats.totalUsers}</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon vehicles">
                  <Car size={24} />
                </div>
                <div className="stat-info">
                  <p className="stat-label">Total Vehicles</p>
                  <p className="stat-value">{stats.totalVehicles}</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon active">
                  <CheckCircle size={24} />
                </div>
                <div className="stat-info">
                  <p className="stat-label">Active Vehicles</p>
                  <p className="stat-value">{stats.activeVehicles}</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon sold">
                  <ShoppingCart size={24} />
                </div>
                <div className="stat-info">
                  <p className="stat-label">Sold Vehicles</p>
                  <p className="stat-value">{stats.soldVehicles}</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon bids">
                  <TrendingUp size={24} />
                </div>
                <div className="stat-info">
                  <p className="stat-label">Total Bids</p>
                  <p className="stat-value">{stats.totalBids}</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon pending">
                  <AlertCircle size={24} />
                </div>
                <div className="stat-info">
                  <p className="stat-label">Pending Bids</p>
                  <p className="stat-value">{stats.pendingBidsCount}</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon revenue">
                  <DollarSign size={24} />
                </div>
                <div className="stat-info">
                  <p className="stat-label">Total Revenue</p>
                  <p className="stat-value">${stats.totalRevenue.toLocaleString('en-US', { maximumFractionDigits: 0 })}</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">
                  <ShoppingCart size={24} />
                </div>
                <div className="stat-info">
                  <p className="stat-label">Total Purchases</p>
                  <p className="stat-value">{stats.totalPurchases}</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">
                  <BarChart3 size={24} />
                </div>
                <div className="stat-info">
                  <p className="stat-label">Avg Bids/Vehicle</p>
                  <p className="stat-value">{stats.avgBidPerVehicle}</p>
                </div>
              </div>
            </div>

            {/* Recent Activity Section */}
            <div className="activity-section">
              <h2>📈 Recent Activity</h2>

              <div className="activity-grid">
                {/* Recent Users */}
                <div className="activity-card">
                  <h3>Recent Users</h3>
                  <div className="activity-list">
                    {users.slice(-5).reverse().map(user => (
                      <div key={user.id} className="activity-item">
                        <div className="activity-icon">👤</div>
                        <div className="activity-details">
                          <p className="activity-title">{user.fullName}</p>
                          <p className="activity-subtitle">@{user.username}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Vehicles */}
                <div className="activity-card">
                  <h3>Recent Vehicles</h3>
                  <div className="activity-list">
                    {vehicles.slice(-5).reverse().map(vehicle => (
                      <div key={vehicle.id} className="activity-item">
                        <div className="activity-icon">🚗</div>
                        <div className="activity-details">
                          <p className="activity-title">{vehicle.year} {vehicle.make} {vehicle.model}</p>
                          <p className="activity-subtitle">${vehicle.currentBid.toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Purchases */}
                <div className="activity-card">
                  <h3>Recent Purchases</h3>
                  <div className="activity-list">
                    {purchases.slice(-5).reverse().map(purchase => (
                      <div key={purchase.id} className="activity-item">
                        <div className="activity-icon">💳</div>
                        <div className="activity-details">
                          <p className="activity-title">Purchase #{purchase.id}</p>
                          <p className="activity-subtitle">${purchase.purchasePrice.toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="tab-content">
            <div className="search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search users by name, username, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Full Name</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(user => (
                    <tr key={user.id}>
                      <td>#{user.id}</td>
                      <td>{user.fullName}</td>
                      <td>@{user.username}</td>
                      <td>{user.email}</td>
                      <td>{user.phone || '-'}</td>
                      <td>{user.city}, {user.state}</td>
                      <td>
                        <span className="status-badge" style={{
                          backgroundColor: (user.verified && user.approved) ? '#10b981' : (user.verified ? '#f59e0b' : '#ef4444')
                        }}>
                          {user.verified && user.approved ? '✓ Approved' : user.verified ? '⏳ Pending' : '✗ Not Verified'}
                        </span>
                      </td>
                      <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div className="action-buttons">
                          <button className="action-btn view" title="View">
                            <Eye size={16} />
                          </button>
                          {user.verified && !user.approved && (
                            <button
                              className="action-btn approve"
                              title="Approve"
                              onClick={() => handleApproveUser(user.id)}
                              style={{ backgroundColor: '#10b981', color: 'white' }}
                            >
                              ✓
                            </button>
                          )}
                          <button
                            className="action-btn delete"
                            title="Delete"
                            onClick={() => handleDeleteUser(user.id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Vehicles Tab */}
        {activeTab === 'vehicles' && (
          <div className="tab-content">
            <div className="search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search vehicles..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Vehicle</th>
                    <th>Status</th>
                    <th>Starting Bid</th>
                    <th>Current Bid</th>
                    <th>Bids</th>
                    <th>Mileage</th>
                    <th>Seller</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredVehicles.map(vehicle => (
                    <tr key={vehicle.id}>
                      <td>#{vehicle.id}</td>
                      <td>{vehicle.year} {vehicle.make} {vehicle.model}</td>
                      <td>
                        <span className={`badge ${vehicle.status}`}>
                          {vehicle.status.toUpperCase()}
                        </span>
                      </td>
                      <td>${vehicle.startingBid.toLocaleString()}</td>
                      <td>${vehicle.currentBid.toLocaleString()}</td>
                      <td>{vehicle.bidHistory?.length || 0}</td>
                      <td>{vehicle.mileage.toLocaleString()} mi</td>
                      <td>{vehicle.sellerInfo?.username || '-'}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="action-btn view"
                            title="View Bids"
                            onClick={() => handleViewVehicleBids(vehicle.id)}
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            className="action-btn delete"
                            title="Delete"
                            onClick={() => handleDeleteVehicle(vehicle.id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Vehicle Bids Details */}
            {selectedVehicleBids && selectedVehicleForBids && (
              <div className="vehicle-bids-panel">
                <div className="panel-header">
                  <h3>Bids for {selectedVehicleForBids.year} {selectedVehicleForBids.make} {selectedVehicleForBids.model} (ID #{selectedVehicleForBids.id})</h3>
                  <div style={{display: 'flex', gap: '8px', alignItems: 'center'}}>
                    <button
                      className="action-btn approve"
                      title="Approve Highest Bid"
                      onClick={() => {
                        if (window.confirm('Approve highest bid and mark vehicle as sold?')) {
                          handleApproveBid(selectedVehicleForBids.id);
                          handleCloseVehicleBids();
                        }
                      }}
                      disabled={!selectedVehicleBids || selectedVehicleBids.length === 0}
                    >
                      ✓
                    </button>
                    <button className="action-btn" onClick={handleCloseVehicleBids}>Close</button>
                  </div>
                </div>

                <div className="bids-list admin-view">
                  {selectedVehicleBids.length === 0 ? (
                    <p>No bids yet for this vehicle.</p>
                  ) : (
                    selectedVehicleBids.map((b, idx) => (
                      <div key={b.id} className={`bid-item ${idx === 0 ? 'highest-bid' : ''}`}>
                        <div className="bid-left">
                          <div className="bid-rank">#{idx + 1}</div>
                          <div className="bid-details">
                            <span className="bidder-name">{b.bidderName || b.bidderInfo?.fullName || 'Anonymous'}</span>
                            <span className="bid-time">{new Date(b.timestamp || b.createdAt).toLocaleString()}</span>
                          </div>
                        </div>
                        <div className="bid-right">
                          <span className={`bid-amount ${idx === 0 ? 'highest' : ''}`}>${b.amount.toLocaleString()}</span>
                          <span className={`bid-status ${b.status || (idx === 0 ? 'pending' : 'placed')}`}>{b.status || (idx === 0 ? 'pending' : 'placed')}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Purchases Tab */}
        {activeTab === 'purchases' && (
          <div className="tab-content">
            <div className="search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search purchases..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Purchase ID</th>
                    <th>Vehicle</th>
                    <th>Buyer</th>
                    <th>Seller</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPurchases.map(purchase => {
                    const vehicle = vehicles.find(v => v.id === purchase.vehicleId);
                    return (
                      <tr key={purchase.id}>
                        <td>#{purchase.id}</td>
                        <td>
                          {vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : 'Vehicle Deleted'}
                        </td>
                        <td>{purchase.buyerDetails?.fullName || purchase.buyerId}</td>
                        <td>{purchase.sellerInfo?.username || '-'}</td>
                        <td>${purchase.purchasePrice.toLocaleString()}</td>
                        <td>
                          <span className={`badge ${purchase.status}`}>
                            {purchase.status.toUpperCase()}
                          </span>
                        </td>
                        <td>{new Date(purchase.createdAt).toLocaleDateString()}</td>
                        <td>
                          <div className="action-buttons">
                            <button className="action-btn view" title="View">
                              <Eye size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pending Bids Tab */}
        {activeTab === 'bids' && (
          <div className="tab-content">
            {pendingBids.length === 0 ? (
              <div className="empty-state">
                <p>✅ No pending bids at the moment</p>
              </div>
            ) : (
              <div className="bids-container">
                {pendingBids.map(bid => {
                  const vehicle = vehicles.find(v => v.id === bid.vehicleId);
                  return (
                    <div key={bid.vehicleId} className="bid-card">
                      <div className="bid-card-header">
                        <div className="vehicle-info">
                          <h3>{vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : 'Vehicle Deleted'}</h3>
                          <p className="vehicle-id">Vehicle ID: #{bid.vehicleId}</p>
                        </div>
                        <div className="bid-stats">
                          <div className="stat">
                            <span className="label">Total Bids:</span>
                            <span className="value">{bid.totalBids}</span>
                          </div>
                          <div className="stat">
                            <span className="label">Bidders:</span>
                            <span className="value">{bid.biddersCount}</span>
                          </div>
                        </div>
                      </div>

                      <div className="highest-bid-section">
                        <h4>🏆 Highest Bid</h4>
                        <div className="highest-bid-info">
                          <div className="bid-details">
                            <p className="bidder-name">{bid.highestBid?.bidderName}</p>
                            <p className="bid-time">{new Date(bid.highestBid?.timestamp).toLocaleString()}</p>
                          </div>
                          <div className="bid-amount">${bid.highestBid?.amount.toLocaleString()}</div>
                        </div>

                        <div className="action-buttons">
                          <button
                            className="action-btn approve"
                            onClick={() => handleApproveBid(bid.vehicleId)}
                            title="Approve Bid"
                          >
                            ✓ Approve
                          </button>
                          <button
                            className="action-btn reject"
                            onClick={() => handleRejectBid(bid.highestBid?.id)}
                            title="Reject Bid"
                          >
                            ✕ Reject
                          </button>
                        </div>
                      </div>

                      <div className="all-bids-section">
                        <h4>📊 All Bids ({bid.allBids?.length || 0})</h4>
                        <div className="bids-list">
                          {bid.allBids?.map((b, index) => (
                            <div key={b.id} className={`bid-item ${index === 0 ? 'highest' : ''}`}>
                              <div className="bid-rank">#{index + 1}</div>
                              <div className="bid-info">
                                <p className="bidder">{b.bidderName}</p>
                                <p className="timestamp">{new Date(b.timestamp).toLocaleString()}</p>
                              </div>
                              <div className="bid-amount-col">${b.amount.toLocaleString()}</div>
                              <div className={`bid-status ${b.status}`}>{b.status}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
