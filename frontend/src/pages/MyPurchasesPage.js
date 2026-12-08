import React, { useState, useEffect } from 'react';
import { Download, TrendingUp } from 'lucide-react';
import './MyPurchasesPage.css';

function MyPurchasesPage({ user }) {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('purchases');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', address: '' });

  useEffect(() => {
    fetchPurchases();
  }, []);

  const fetchPurchases = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/purchases', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });

      if (response.ok) {
        const data = await response.json();
        setPurchases(data);
      }
    } catch (error) {
      console.error('Error fetching purchases:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadInvoice = async (purchaseId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/invoices/${purchaseId}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });

      if (response.ok) {
        const html = await response.text();
        const blob = new Blob([html], { type: 'text/html' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `invoice-${purchaseId}.html`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Error downloading invoice:', error);
    }
  };

  const startEdit = (transaction) => {
    setEditingId(transaction.id);
    setForm({
      fullName: transaction.buyerDetails?.fullName || user.name || '',
      phone: transaction.buyerDetails?.phone || '',
      email: transaction.buyerDetails?.email || user.email || '',
      address: transaction.buyerDetails?.address || ''
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({ fullName: '', phone: '', email: '', address: '' });
  };

  const saveBuyerDetails = async (purchaseId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/purchases/${purchaseId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ buyerDetails: form })
      });

      if (response.ok) {
        await fetchPurchases();
        cancelEdit();
      } else {
        console.error('Failed to save buyer details');
      }
    } catch (err) {
      console.error('Error saving buyer details:', err);
    }
  };

  const myPurchases = purchases.filter(p => p.buyerId === user.id);
  const mySales = purchases.filter(p => p.sellerId === user.id);

  const currentData = tab === 'purchases' ? myPurchases : mySales;

  return (
    <div className="my-purchases-page">
      <div className="page-container">
        <h1>Transaction History</h1>

        <div className="tabs">
          <button 
            className={`tab ${tab === 'purchases' ? 'active' : ''}`}
            onClick={() => setTab('purchases')}
          >
            💳 My Purchases ({myPurchases.length})
          </button>
          <button 
            className={`tab ${tab === 'sales' ? 'active' : ''}`}
            onClick={() => setTab('sales')}
          >
            🚗 My Sales ({mySales.length})
          </button>
        </div>

        <div className="content">
          {loading && <div className="loading">Loading transactions...</div>}

          {!loading && currentData.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <h2>No {tab === 'purchases' ? 'Purchases' : 'Sales'} Yet</h2>
              <p>You haven't {tab === 'purchases' ? 'purchased' : 'sold'} any vehicles yet</p>
            </div>
          )}

          {!loading && currentData.length > 0 && (
            <div className="transactions-grid">
              {currentData.map(transaction => (
                <div key={transaction.id} className="transaction-card">
                  <div className="transaction-header">
                    <span className="transaction-type">
                      {tab === 'purchases' ? '💳 Purchase' : '🚗 Sale'}
                    </span>
                    <span className="transaction-price">
                      ${transaction.purchasePrice.toLocaleString()}
                    </span>
                  </div>

                  <div className="transaction-details">
                    <p className="date">
                      {new Date(transaction.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>

                    <div className="parties">
                      {tab === 'purchases' ? (
                        <div className="party">
                          <span className="label">Sold by</span>
                          <span className="name">{transaction.buyerDetails?.fullName || 'Unknown'}</span>
                        </div>
                      ) : (
                        <div className="party">
                          <span className="label">Purchased by</span>
                          <span className="name">{transaction.buyerDetails?.fullName || 'Unknown'}</span>
                        </div>
                      )}
                    </div>

                    {transaction.buyerDetails && (
                      <div className="buyer-info">
                        <p><strong>📞</strong> {transaction.buyerDetails.phone}</p>
                        <p><strong>📧</strong> {transaction.buyerDetails.email}</p>
                        {transaction.buyerDetails.address && (
                          <p><strong>📍</strong> {transaction.buyerDetails.address}</p>
                        )}
                      </div>
                    )}

                    {/* Buyer detail editor for the buyer */}
                    {tab === 'purchases' && transaction.buyerId === user.id && (
                      <div className="buyer-edit-area">
                        {editingId === transaction.id ? (
                          <div className="buyer-edit-form">
                            <label>
                              Full name
                              <input type="text" value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} />
                            </label>
                            <label>
                              Phone
                              <input type="text" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
                            </label>
                            <label>
                              Email
                              <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                            </label>
                            <label>
                              Address
                              <input type="text" value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
                            </label>
                            <div style={{display: 'flex', gap: '8px', marginTop: '8px'}}>
                              <button className="action-btn edit" onClick={() => saveBuyerDetails(transaction.id)}>Save</button>
                              <button className="action-btn delete" onClick={cancelEdit}>Cancel</button>
                            </div>
                          </div>
                        ) : (
                          // show CTA to enter details if missing or allow re-edit
                          <div style={{marginTop: '8px'}}>
                            <button className="action-btn edit" onClick={() => startEdit(transaction)}>
                              {transaction.buyerDetails ? 'Edit Details' : 'Complete Details'}
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="transaction-actions">
                    <button 
                      className="action-btn download-btn"
                      onClick={() => downloadInvoice(transaction.id)}
                    >
                      <Download size={16} />
                      Invoice
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary Section */}
        <div className="summary-section">
          <h2>Summary</h2>
          <div className="summary-grid">
            <div className="summary-card">
              <TrendingUp size={24} className="icon" />
              <div>
                <span className="summary-label">Total {tab === 'purchases' ? 'Spent' : 'Earned'}</span>
                <span className="summary-value">
                  ${currentData.reduce((sum, t) => sum + t.purchasePrice, 0).toLocaleString()}
                </span>
              </div>
            </div>
            <div className="summary-card">
              <span className="icon">📊</span>
              <div>
                <span className="summary-label">{tab === 'purchases' ? 'Purchases' : 'Sales'}</span>
                <span className="summary-value">{currentData.length}</span>
              </div>
            </div>
            {currentData.length > 0 && (
              <div className="summary-card">
                <span className="icon">💰</span>
                <div>
                  <span className="summary-label">Average Price</span>
                  <span className="summary-value">
                    ${(currentData.reduce((sum, t) => sum + t.purchasePrice, 0) / currentData.length).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MyPurchasesPage;
