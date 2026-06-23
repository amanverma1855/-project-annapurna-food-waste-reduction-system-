import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'donor': return '/dashboard/donor';
      case 'ngo': return '/dashboard/ngo';
      case 'volunteer': return '/dashboard/volunteer';
      default: return '/';
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="navbar-logo">🍛</span>
          <span className="navbar-title">Project Annapurna</span>
        </Link>

        <div className="navbar-links">
          <Link to="/" className="nav-link">Home</Link>

          {isAuthenticated ? (
            <>
              {user?.role === 'donor' && (
                <Link to="/add-food" className="nav-link">Donate Food</Link>
              )}
              <Link to={getDashboardLink()} className="nav-link">Dashboard</Link>
              <div className="nav-user-info">
                <span className="nav-user-name">{user?.name}</span>
                <span className={`nav-role-badge role-${user?.role}`}>
                  {user?.role?.toUpperCase()}
                </span>
              </div>
              <button onClick={handleLogout} className="nav-logout-btn">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="nav-link nav-link-cta">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
