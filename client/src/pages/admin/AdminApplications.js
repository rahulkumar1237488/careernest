import { useState, useEffect, useCallback } from 'react';
import { FiSearch, FiChevronDown } from 'react-icons/fi';
import API from '../../utils/api';
import toast from 'react-hot-toast';
import './Admin.css';

const STATUSES = ['Pending', 'Reviewed', 'Shortlisted', 'Rejected', 'Hired'];

const statusColors = {
  Pending: 'badge-warning',
  Reviewed: 'badge-primary',
  Shortlisted: 'badge-success',
  Rejected: 'badge-danger',
  Hired: 'badge-cyan',
};

export default function AdminApplications() {
  const [applications, setApplications] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (statusFilter) params.set('status', statusFilter);
      const res = await API.get(`/admin/applications?${params}`);
      setApplications(res.data.applications);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch { toast.error('Failed to load applications'); }
    finally { setLoading(false); }
  }, [page, statusFilter]);

  useEffect(() => { fetchApplications(); }, [fetchApplications]);

  const handleStatusChange = async (id, status) => {
    try {
      const res = await API.put(`/applications/${id}/status`, { status });
      setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, status: res.data.status } : a)));
      toast.success(`Status updated to ${status}`);
    } catch { toast.error('Failed to update status'); }
  };

  return (
    <div>
      <div className="admin-page-header">
        <div><h1>Applications</h1><p>{total} total applications</p></div>
      </div>

      <div className="admin-search-bar">
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {['', ...STATUSES].map((s) => (
            <button
              key={s || 'all'}
              className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => { setStatusFilter(s); setPage(1); }}
            >
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>

      <div className="admin-table-wrap overflow-x">
        {loading ? (
          <div className="flex-center" style={{ padding: '3rem' }}><div className="spinner" /></div>
        ) : applications.length === 0 ? (
          <div className="empty-state"><h3>No applications found</h3></div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Job</th>
                <th>Company</th>
                <th>Applied On</th>
                <th>Expected Salary</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{app.applicant?.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>{app.applicant?.email}</div>
                  </td>
                  <td style={{ fontWeight: 500 }}>{app.job?.title}</td>
                  <td>{app.job?.company}</td>
                  <td style={{ fontSize: '0.8rem' }}>{new Date(app.createdAt).toLocaleDateString()}</td>
                  <td>{app.expectedSalary || <span style={{ color: 'var(--gray-400)' }}>—</span>}</td>
                  <td><span className={`badge ${statusColors[app.status]}`}>{app.status}</span></td>
                  <td>
                    <div style={{ position: 'relative', display: 'inline-block' }}>
                      <select
                        className="form-input"
                        style={{ padding: '0.375rem 2rem 0.375rem 0.75rem', fontSize: '0.8rem', appearance: 'none', cursor: 'pointer', minWidth: 120 }}
                        value={app.status}
                        onChange={(e) => handleStatusChange(app.id, e.target.value)}
                      >
                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                      <FiChevronDown style={{ position: 'absolute', right: '0.5rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--gray-400)' }} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {pages > 1 && (
        <div className="pagination" style={{ marginTop: '1.5rem' }}>
          <button className="btn btn-outline btn-sm" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <button key={p} className={`page-btn ${page === p ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
          ))}
          <button className="btn btn-outline btn-sm" disabled={page === pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}
