import React from 'react';
import { Phone, Mail, MapPin, Facebook, Twitter, Instagram, Linkedin, Heart } from 'lucide-react';
import './Footer.css';

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Main Footer Content */}
        <div className="footer-content">
          {/* About Section */}
          <div className="footer-section">
            <h3>About Vehicle Auction</h3>
            <p>
              Your trusted online platform for buying and selling vehicles through secure auctions. 
              We bring transparency, fairness, and convenience to the automotive market.
            </p>
            <div className="footer-social">
              <a href="#facebook" title="Facebook" className="social-link">
                <Facebook size={20} />
              </a>
              <a href="#twitter" title="Twitter" className="social-link">
                <Twitter size={20} />
              </a>
              <a href="#instagram" title="Instagram" className="social-link">
                <Instagram size={20} />
              </a>
              <a href="#linkedin" title="LinkedIn" className="social-link">
                <Linkedin size={20} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-section">
            <h3>Quick Links</h3>
            <ul className="footer-links">
              <li><a href="/">Home</a></li>
              <li><a href="#browse">Browse Vehicles</a></li>
              <li><a href="#list">List Vehicle</a></li>
              <li><a href="#faq">FAQ</a></li>
              <li><a href="#blog">Blog</a></li>
              <li><a href="#careers">Careers</a></li>
            </ul>
          </div>

          {/* Support & Legal */}
          <div className="footer-section">
            <h3>Support & Legal</h3>
            <ul className="footer-links">
              <li><a href="#help">Help Center</a></li>
              <li><a href="#privacy">Privacy Policy</a></li>
              <li><a href="#terms">Terms & Conditions</a></li>
              <li><a href="#contact">Contact Us</a></li>
              <li><a href="#safety">Safety Tips</a></li>
              <li><a href="#sitemap">Sitemap</a></li>
            </ul>
          </div>

          {/* Contact Section */}
          <div className="footer-section">
            <h3>Contact Us</h3>
            <div className="contact-info">
              <div className="contact-item">
                <MapPin size={18} />
                <div>
                  <p className="contact-label">Address</p>
                  <p className="contact-value">lucknow,UP</p>
                </div>
              </div>
              <div className="contact-item">
                <Phone size={18} />
                <div>
                  <p className="contact-label">Phone</p>
                  <p className="contact-value"><a href="tel:+1-800-AUCTION">+91 7667894566</a></p>
                </div>
              </div>
              <div className="contact-item">
                <Mail size={18} />
                <div>
                  <p className="contact-label">Email</p>
                  <p className="contact-value"><a href="mailto:support@vehicleauction.com">akashrazz327@gmail.com</a></p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <div className="footer-bottom-content">
            <p className="copyright">
              &copy; {currentYear} Vehicle Auction System. All rights reserved.
            </p>
            <p className="made-with">
              Made with <Heart size={14} className="heart-icon" /> for vehicle enthusiasts worldwide
            </p>
          </div>
          <div className="footer-trust">
            <span className="trust-badge">🔒 Secure Transactions</span>
            <span className="trust-badge">✓ Verified Sellers</span>
            <span className="trust-badge">⭐ Trusted Since 2020</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
