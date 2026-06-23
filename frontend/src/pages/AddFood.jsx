import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_BASE = '/api';

const AddFood = () => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    foodType: '',
    quantity: '',
    location: '',
    expiresAt: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.foodType || !formData.quantity || !formData.location) {
      setError('Please fill in all required fields.');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/food/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          expiresAt: formData.expiresAt || null,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess('🎉 Food donation added successfully!');
        setFormData({ foodType: '', quantity: '', location: '', expiresAt: '' });
        setTimeout(() => navigate('/dashboard/donor'), 2000);
      } else {
        setError(data.message || 'Failed to add food donation.');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const commonFoods = ['Rice', 'Dal', 'Biryani', 'Roti', 'Sabzi', 'Khichdi', 'Curd Rice', 'Sambar'];

  return (
    <div className="add-food-page">
      <div className="add-food-card">
        <div className="auth-header">
          <span className="auth-emoji">🍛</span>
          <h2>Donate Food</h2>
          <p>Share surplus food and help reduce waste on campus</p>
        </div>

        {error && <div className="message message-error">{error}</div>}
        {success && <div className="message message-success">{success}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="foodType">Food Type *</label>
            <input
              type="text"
              id="foodType"
              name="foodType"
              placeholder="e.g. Rice, Dal, Biryani"
              value={formData.foodType}
              onChange={handleChange}
              required
              list="food-suggestions"
            />
            <datalist id="food-suggestions">
              {commonFoods.map((food) => (
                <option key={food} value={food} />
              ))}
            </datalist>
          </div>

          <div className="form-group">
            <label htmlFor="quantity">Quantity *</label>
            <input
              type="text"
              id="quantity"
              name="quantity"
              placeholder="e.g. 5 kg, 20 plates, 10 servings"
              value={formData.quantity}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="location">Location *</label>
            <input
              type="text"
              id="location"
              name="location"
              placeholder="e.g. Hostel A, Block B, Main Mess"
              value={formData.location}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="expiresAt">Expiry Date & Time (optional)</label>
            <input
              type="datetime-local"
              id="expiresAt"
              name="expiresAt"
              value={formData.expiresAt}
              onChange={handleChange}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? (
              <span className="btn-loading">
                <span className="spinner-small"></span> Adding Donation...
              </span>
            ) : (
              '🍽️ Add Food Donation'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddFood;
