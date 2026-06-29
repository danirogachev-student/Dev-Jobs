import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../core/auth/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        <Link to="/" className="brand">
          Dev<span>Jobs</span>
        </Link>
        <div className="nav-links">
          <Link to="/jobs">Jobs</Link>
          {user && <Link to="/dashboard">Dashboard</Link>}
          {user?.role === 'CANDIDATE' && <Link to="/bookmarks">Bookmarks</Link>}
          {user ? (
            <>
              <Link to="/profile">{user.name}</Link>
              <button className="btn btn-ghost" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register" className="btn btn-primary">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
