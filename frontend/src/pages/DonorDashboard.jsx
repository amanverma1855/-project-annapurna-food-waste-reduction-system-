import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FoodCard from '../components/FoodCard';

const API_BASE = '/api';

const DonorDashboard = () => {
  const { user, token } = useAuth();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDonations();
  }, []);

  const fetchDonations = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/food/my-donations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setDonations(data);
      } else {
        setError('Failed to load donations.');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    total: donations.length,
    available: donations.filter((d) => d.status === 'available').length,
    claimed: donations.filter((d) => d.status === 'claimed').length,
    collected: donations.filter((d) => d.status === 'collected').length,
  };

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>
              <span>🏫</span> Donor Dashboard
            </h1>
            <p>Welcome back, <strong>{user?.name}</strong>! Manage your food donations here.</p>
          </div>
          <Link to="/add-food" className="btn btn-primary">
            ➕ Add New Donation
          </Link>
        </div>

        {/* Stats */}
        <div className="dashboard-stats">
          <div className="dash-stat-card">
            <span className="dash-stat-number">{stats.total}</span>
            <span className="dash-stat-label">Total Donations</span>
          </div>
          <div className="dash-stat-card stat-available">
            <span className="dash-stat-number">{stats.available}</span>
            <span className="dash-stat-label">Available</span>
          </div>
          <div className="dash-stat-card stat-claimed">
            <span className="dash-stat-number">{stats.claimed}</span>
            <span className="dash-stat-label">Claimed</span>
          </div>
          <div className="dash-stat-card stat-collected">
            <span className="dash-stat-number">{stats.collected}</span>
            <span className="dash-stat-label">Collected</span>
          </div>
        </div>

        {/* Donations List */}
        <h2 className="section-title">Your Donations</h2>

        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading your donations...</p>
          </div>
        ) : error ? (
          <div className="message message-error">{error}</div>
        ) : donations.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🍽️</span>
            <h3>No donations yet</h3>
            <p>Start donating surplus food from your hostel or mess!</p>
            <Link to="/add-food" className="btn btn-primary">
              Add Your First Donation
            </Link>
          </div>
        ) : (
          <div className="food-grid">
            {donations.map((food) => (
              <FoodCard key={food._id} food={food} showActions={false} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DonorDashboard;
