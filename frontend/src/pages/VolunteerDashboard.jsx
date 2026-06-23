import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import FoodCard from '../components/FoodCard';

const API_BASE = '/api';

const VolunteerDashboard = () => {
  const { user, token } = useAuth();
  const [availableFoods, setAvailableFoods] = useState([]);
  const [myFoods, setMyFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('available');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [availableRes, claimsRes] = await Promise.all([
        fetch(`${API_BASE}/food/all`),
        fetch(`${API_BASE}/food/my-claims`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (availableRes.ok) {
        const data = await availableRes.json();
        setAvailableFoods(data);
      }

      if (claimsRes.ok) {
        const data = await claimsRes.json();
        setMyFoods(data);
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
        setMessage('✅ Food claimed successfully!');
        fetchData();
      } else {
        setMessage(data.message || 'Failed to claim.');
      }
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('Network error. Please try again.');
    }
  };

  const handleCollect = async (foodId) => {
    try {
      const res = await fetch(`${API_BASE}/food/collect/${foodId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (res.ok) {
        setMessage('✅ Food marked as collected!');
        fetchData();
      } else {
        setMessage(data.message || 'Failed to mark as collected.');
      }
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('Network error. Please try again.');
    }
  };

  const claimedFoods = myFoods.filter((f) => f.status === 'claimed');
  const collectedFoods = myFoods.filter((f) => f.status === 'collected');

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>
              <span>🙋</span> Volunteer Dashboard
            </h1>
            <p>Hey <strong>{user?.name}</strong>! Help collect and deliver food to those in need.</p>
          </div>
        </div>

        {/* Stats */}
        <div className="dashboard-stats">
          <div className="dash-stat-card stat-available">
            <span className="dash-stat-number">{availableFoods.length}</span>
            <span className="dash-stat-label">Available Now</span>
          </div>
          <div className="dash-stat-card stat-claimed">
            <span className="dash-stat-number">{claimedFoods.length}</span>
            <span className="dash-stat-label">Pending Pickup</span>
          </div>
          <div className="dash-stat-card stat-collected">
            <span className="dash-stat-number">{collectedFoods.length}</span>
            <span className="dash-stat-label">Delivered</span>
          </div>
        </div>

        {message && (
          <div className={`message ${message.includes('✅') ? 'message-success' : 'message-error'}`}>
            {message}
          </div>
        )}

        {/* Tabs */}
        <div className="dashboard-tabs">
          <button
            className={`tab-btn ${activeTab === 'available' ? 'active' : ''}`}
            onClick={() => setActiveTab('available')}
          >
            🍛 Available ({availableFoods.length})
          </button>
          <button
            className={`tab-btn ${activeTab === 'claimed' ? 'active' : ''}`}
            onClick={() => setActiveTab('claimed')}
          >
            🤝 Pending Pickup ({claimedFoods.length})
          </button>
          <button
            className={`tab-btn ${activeTab === 'collected' ? 'active' : ''}`}
            onClick={() => setActiveTab('collected')}
          >
            ✅ Delivered ({collectedFoods.length})
          </button>
        </div>

        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading...</p>
          </div>
        ) : error ? (
          <div className="message message-error">{error}</div>
        ) : activeTab === 'available' ? (
          availableFoods.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">🍽️</span>
              <h3>No food available right now</h3>
              <p>Check back later for new donations!</p>
            </div>
          ) : (
            <div className="food-grid">
              {availableFoods.map((food) => (
                <FoodCard key={food._id} food={food} onClaim={handleClaim} />
              ))}
            </div>
          )
        ) : activeTab === 'claimed' ? (
          claimedFoods.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">📋</span>
              <h3>No pending pickups</h3>
              <p>Claim food from the available listings to get started!</p>
            </div>
          ) : (
            <div className="food-grid">
              {claimedFoods.map((food) => (
                <FoodCard key={food._id} food={food} onCollect={handleCollect} showActions={true} />
              ))}
            </div>
          )
        ) : (
          collectedFoods.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">📦</span>
              <h3>No deliveries yet</h3>
              <p>Your completed deliveries will appear here.</p>
            </div>
          ) : (
            <div className="food-grid">
              {collectedFoods.map((food) => (
                <FoodCard key={food._id} food={food} showActions={false} />
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default VolunteerDashboard;
