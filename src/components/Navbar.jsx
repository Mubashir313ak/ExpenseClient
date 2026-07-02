import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="row" style={{ gap: 28 }}>
        <div className="brand">
          <span className="dot">$</span>
          Expenses
        </div>
        <div className="nav-links">
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          <NavLink to="/transactions">Transactions</NavLink>
          <NavLink to="/categories">Categories</NavLink>
        </div>
      </div>
      <div className="nav-right">
        <span className="muted" style={{ fontSize: 14 }}>
          {user?.name}
        </span>
        <button className="btn ghost sm" onClick={logout}>
          Log out
        </button>
      </div>
    </nav>
  );
}
