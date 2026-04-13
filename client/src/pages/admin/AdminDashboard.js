import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiBriefcase, FiUsers, FiFileText, FiTrendingUp } from 'react-icons/fi';
import API from '../../utils/api';
import './Admin.css';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/admin/stats').then((res) => setStats(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex-center" style={{ padding: '4rem' }}><div className="spinner" /></div>;

  const statCards = [
    { label: 'Total Users', value: stats?.totalUsers, icon: <FiUsers />, color: 'icon-blue', link: '/admin/users' },
    { label: 'Total Jobs', value: stats?.totalJobs, icon: <FiBriefcase />, color: 'icon-green', link: '/admin/jobs' },
    { label: 'Applications', value: stats?.totalApplications, icon: <FiFileText />, color: 'icon-yellow', link: '/admin/applications' },
    { label: 'Active Jobs', value: stats?.activeJobs, icon: <FiTrendingUp />, color: 'icon-purple', link: '/admin/jobs' },
  ];

  const statusColors = {
    Pending: 'badge-warning',
    Reviewed: 'badge-primary',
    Shortlisted: 'badge-success',
    Rejected: 'badge-danger',
    Hired: 'badge-cyan',
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to CareerNest Admin Panel</p>
        </div>
      </div>

      <div className="admin-stats-grid">
        {statCards.map((s) => (
          <Link key={s.label} to={s.link} className="admin-stat-card" style={{ textDecoration: 'none' }}>
            <div className={`admin-stat-icon ${s.color}`}>{s.icon}</div>
            <div>
              <div className="admin-stat-value">{s.value?.toLocaleString()}</div>
              <div className="admin-stat-label">{s.label}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid-2">
        {/* Recent Applications */}
        <div className="admin-table-wrap">
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>Recent Applications</h3>
            <Link to="/admin/applications" className="text-primary text-sm font-semibold">View all</Link>
          </div>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Job</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats?.recentApplications?.map((app) => (
                <tr key={app.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{app.applicant?.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>{app.applicant?.email}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{app.job?.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>{app.job?.company}</div>
                  </td>
                  <td><span className={`badge ${statusColors[app.status]}`}>{app.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Recent Jobs */}
        <div className="admin-table-wrap">
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>Recent Jobs</h3>
            <Link to="/admin/jobs" className="text-primary text-sm font-semibold">View all</Link>
          </div>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Company</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats?.recentJobs?.map((job) => (
                <tr key={job.id}>
                  <td style={{ fontWeight: 600 }}>{job.title}</td>
                  <td>{job.company}</td>
                  <td>
                    <span className={`badge ${job.isActive ? 'badge-success' : 'badge-danger'}`}>
                      {job.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
