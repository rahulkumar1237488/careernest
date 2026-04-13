import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FiBriefcase, FiGrid, FiUsers, FiFileText,
  FiLogOut, FiMenu, FiX, FiSettings, FiHome
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import './Admin.css';

const navItems = [
  { path: '/admin', label: 'Dashboard', icon: <FiGrid />, exact: true },
  { path: '/admin/jobs', label: 'Jobs', icon: <FiBriefcase /> },
  { path: '/admin/users', label: 'Users', icon: <FiUsers /> },
  { path: '/admin/applications', label: 'Applications', icon: <FiFileText /> },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };

  const isActive = (item) =>
    item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path);

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-brand">
          <img src="/logo.png" alt="CareerNest" style={{ width: 100, height: 100, objectFit: 'contain' }} />
          <button className="sidebar-close" onClick={() => setSidebarOpen(false)}><FiX /></button>
        </div>

        <nav className="admin-nav">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`admin-nav-item ${isActive(item) ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <Link to="/" className="admin-nav-item"><FiHome /><span>View Site</span></Link>
          <button className="admin-nav-item danger" onClick={handleLogout}><FiLogOut /><span>Logout</span></button>
        </div>
      </aside>

      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <div className="admin-main">
        <header className="admin-topbar">
          <button className="menu-toggle-admin" onClick={() => setSidebarOpen(true)}><FiMenu /></button>
          <div className="admin-topbar-right">
            <div className="admin-user">
              <div className="admin-avatar">{user?.name?.charAt(0)}</div>
              <div>
                <p className="admin-user-name">{user?.name}</p>
                <p className="admin-user-role">Administrator</p>
              </div>
            </div>
          </div>
        </header>

        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
