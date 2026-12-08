import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, Lock } from 'lucide-react';
import './Navbar.css';

function Navbar({ user, onLogout }) {
  const [isOpen, setIsOpen] = React.useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/');
    setIsOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">🚗</span>
          <span className="brand-text">VehicleAuction</span>
        </Link>

        <button 
          className="menu-toggle" 
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <div className={`navbar-menu ${isOpen ? 'active' : ''}`}>
          <Link 
            to="/" 
            className="nav-link"
            onClick={() => setIsOpen(false)}
          >
            Browse Vehicles
          </Link>

          {user ? (
            <>
              <Link 
                to="/list-vehicle" 
                className="nav-link"
                onClick={() => setIsOpen(false)}
              >
                Sell Vehicle
              </Link>
              <Link 
                to="/my-purchases" 
                className="nav-link"
                onClick={() => setIsOpen(false)}
              >
                My Purchases
              </Link>
              <Link 
                to="/my-account" 
                className="nav-link"
                onClick={() => setIsOpen(false)}
              >
                My Account
              </Link>
              <button 
                className="nav-btn logout-btn"
                onClick={handleLogout}
              >
                <LogOut size={18} />
                Logout
              </button>
              <div className="user-info">
                <span>{user.username}</span>
              </div>
            </>
          ) : (
            <>
              <Link 
                to="/login" 
                className="nav-link"
                onClick={() => setIsOpen(false)}
              >
                Login
              </Link>
              <Link 
                to="/register" 
                className="nav-btn signup-btn"
                onClick={() => setIsOpen(false)}
              >
                Sign Up
              </Link>
              <Link 
                to="/admin/login" 
                className="nav-btn admin-btn"
                title="Admin Panel"
                onClick={() => setIsOpen(false)}
              >
                <Lock size={16} />
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
