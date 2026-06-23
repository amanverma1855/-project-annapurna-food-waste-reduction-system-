import { useAuth } from '../context/AuthContext';

const FoodCard = ({ food, onClaim, onCollect, showActions = true }) => {
  const { user, isAuthenticated } = useAuth();

  const getTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'available': return 'status-available';
      case 'claimed': return 'status-claimed';
      case 'collected': return 'status-collected';
      default: return '';
    }
  };

  const getExpiryInfo = () => {
    if (!food.expiresAt) return null;
    const expiry = new Date(food.expiresAt);
    const now = new Date();
    const isExpired = expiry < now;
    return {
      text: isExpired ? 'Expired' : `Expires: ${expiry.toLocaleString()}`,
      isExpired,
    };
  };

  const expiryInfo = getExpiryInfo();
  const canClaim =
    showActions &&
    isAuthenticated &&
    user?.role !== 'donor' &&
    food.status === 'available';
  const canCollect =
    showActions &&
    isAuthenticated &&
    food.status === 'claimed' &&
    (food.claimedBy?._id === user?.id || food.claimedBy === user?.id || food.donatedBy?._id === user?.id);

  return (
    <div className={`food-card ${getStatusClass(food.status)}`}>
      <div className="food-card-header">
        <h3 className="food-card-type">🍽️ {food.foodType}</h3>
        <span className={`food-card-status ${getStatusClass(food.status)}`}>
          {food.status.charAt(0).toUpperCase() + food.status.slice(1)}
        </span>
      </div>

      <div className="food-card-body">
        <div className="food-card-detail">
          <span className="food-card-icon">📦</span>
          <span><strong>Quantity:</strong> {food.quantity}</span>
        </div>
        <div className="food-card-detail">
          <span className="food-card-icon">📍</span>
          <span><strong>Location:</strong> {food.location}</span>
        </div>
        <div className="food-card-detail">
          <span className="food-card-icon">👤</span>
          <span><strong>Donor:</strong> {food.donatedBy?.name || 'Anonymous'}</span>
        </div>
        <div className="food-card-detail">
          <span className="food-card-icon">🕐</span>
          <span><strong>Posted:</strong> {getTimeAgo(food.createdAt)}</span>
        </div>

        {expiryInfo && (
          <div className={`food-card-detail ${expiryInfo.isExpired ? 'expired' : ''}`}>
            <span className="food-card-icon">⏰</span>
            <span>{expiryInfo.text}</span>
          </div>
        )}

        {food.claimedBy?.name && (
          <div className="food-card-detail">
            <span className="food-card-icon">✋</span>
            <span><strong>Claimed by:</strong> {food.claimedBy.name} ({food.claimedBy.role})</span>
          </div>
        )}
      </div>

      {(canClaim || canCollect) && (
        <div className="food-card-actions">
          {canClaim && (
            <button
              className="btn btn-claim"
              onClick={() => onClaim && onClaim(food._id)}
            >
              🤝 Claim Food
            </button>
          )}
          {canCollect && (
            <button
              className="btn btn-collect"
              onClick={() => onCollect && onCollect(food._id)}
            >
              ✅ Mark Collected
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default FoodCard;
