import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const roleLabels = { admin: 'Administrator', user: 'User', store_owner: 'Store Owner' };

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">⭐ StoreRate</div>
      <div className="navbar-actions">
        {user && (
          <>
            <span className="navbar-user">
              {user.name} · <strong>{roleLabels[user.role]}</strong>
            </span>
            <button className="btn-logout" onClick={handleLogout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}
