import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FoodCard from '../components/FoodCard';

const API_BASE = '/api';

const Home = () => {
  const { isAuthenticated, user, token } = useAuth();
  const [foods, setFoods] = useState([]);
  const [stats, setStats] = useState({ totalDonations: 0, totalClaimed: 0, activeDonors: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [claimMessage, setClaimMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [foodsRes, statsRes] = await Promise.all([
        fetch(`${API_BASE}/food/all`),
        fetch(`${API_BASE}/food/stats`),
      ]);

      if (foodsRes.ok) {
        const foodsData = await foodsRes.json();
        setFoods(foodsData);
      }

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }
    } catch (err) {
      setError('Failed to load data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClaim = async (foodId) => {
    try {
      const res = await fetch(`${API_BASE}/food/claim/${foodId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (res.ok) {
        setClaimMessage('Food claimed successfully! 🎉');
        fetchData();
        setTimeout(() => setClaimMessage(''), 3000);
      } else {
        setClaimMessage(data.message || 'Failed to claim.');
      }
    } catch (err) {
      setClaimMessage('Network error. Please try again.');
    }
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="hero-title">
            <span className="hero-emoji">🍛</span>
            Project Annapurna
          </h1>
          <p className="hero-tagline">
            Reducing food waste, one meal at a time.<br />
            Connect donors with NGOs &amp; volunteers in real-time.
          </p>
          <div className="hero-actions">
            {isAuthenticated ? (
              <>
                {user?.role === 'donor' && (
                  <Link to="/add-food" className="btn btn-primary btn-lg">
                    🍽️ Donate Food Now
                  </Link>
                )}
                <Link
                  to={
                    user?.role === 'donor'
                      ? '/dashboard/donor'
                      : user?.role === 'ngo'
                      ? '/dashboard/ngo'
                      : '/dashboard/volunteer'
                  }
                  className="btn btn-outline btn-lg"
                >
                  📊 Go to Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary btn-lg">
                  Get Started
                </Link>
                <Link to="/login" className="btn btn-outline btn-lg">
                  Login
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-icon">🍲</span>
              <span className="stat-number">{stats.totalDonations}</span>
              <span className="stat-label">Total Donations</span>
            </div>
            <div className="stat-card">
              <span className="stat-icon">🤝</span>
              <span className="stat-number">{stats.totalClaimed}</span>
              <span className="stat-label">Meals Claimed</span>
            </div>
            <div className="stat-card">
              <span className="stat-icon">👥</span>
              <span className="stat-number">{stats.activeDonors}</span>
              <span className="stat-label">Active Donors</span>
            </div>
            <div className="stat-card">
              <span className="stat-icon">✅</span>
              <span className="stat-number">{stats.totalCollected || 0}</span>
              <span className="stat-label">Meals Collected</span>
            </div>
          </div>
        </div>
      </section>

      {/* Live Listings */}
      <section className="listings-section">
        <div className="container">
          <h2 className="section-title">
            <span>🔴</span> Live Food Listings
          </h2>

          {claimMessage && (
            <div className={`message ${claimMessage.includes('success') ? 'message-success' : 'message-error'}`}>
              {claimMessage}
            </div>
          )}

          {loading ? (
            <div className="loading-container">
              <div className="spinner"></div>
              <p>Loading available food...</p>
            </div>
          ) : error ? (
            <div className="message message-error">{error}</div>
          ) : foods.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">🍽️</span>
              <h3>No food available right now</h3>
              <p>Be the first to donate! Every meal counts.</p>
              {!isAuthenticated && (
                <Link to="/register" className="btn btn-primary">
                  Register as Donor
                </Link>
              )}
            </div>
          ) : (
            <div className="food-grid">
              {foods.map((food) => (
                <FoodCard key={food._id} food={food} onClaim={handleClaim} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works">
        <div className="container">
          <h2 className="section-title">How It Works</h2>
          <div className="steps-grid">
            <div className="step-card">
              <span className="step-number">1</span>
              <span className="step-icon">📝</span>
              <h3>Register</h3>
              <p>Sign up as a Donor, NGO, or Volunteer</p>
            </div>
            <div className="step-card">
              <span className="step-number">2</span>
              <span className="step-icon">🍛</span>
              <h3>Donate</h3>
              <p>Donors list surplus food with location &amp; quantity</p>
            </div>
            <div className="step-card">
              <span className="step-number">3</span>
              <span className="step-icon">🤝</span>
              <h3>Claim</h3>
              <p>NGOs and volunteers claim available food</p>
            </div>
            <div className="step-card">
              <span className="step-number">4</span>
              <span className="step-icon">✅</span>
              <h3>Collect</h3>
              <p>Pick up the food and mark as collected</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
