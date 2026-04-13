import { useState, useEffect, useCallback } from 'react';
import {
  FiSearch, FiEdit2, FiTrash2, FiUser, FiMail, FiPhone,
  FiMapPin, FiEye, FiBriefcase, FiBook, FiAward, FiDownload,
  FiLinkedin, FiGithub, FiGlobe, FiX, FiBookmark, FiFileText,
  FiCalendar, FiStar
} from 'react-icons/fi';
import API from '../../utils/api';
import toast from 'react-hot-toast';
import './Admin.css';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  // View modal
  const [viewUser, setViewUser] = useState(null);
  const [userApps, setUserApps] = useState([]);
  const [userSavedCount, setUserSavedCount] = useState(0);
  const [viewLoading, setViewLoading] = useState(false);

  // Edit modal
  const [editUser, setEditUser] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', location: '', experience: '' });
  const [saving, setSaving] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (search) params.set('search', search);
      const res = await API.get(`/admin/users?${params}`);
      setUsers(res.data.users);
      setTotal(res.data.total);
      setPages(res.data.pages || 1);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const openView = async (user) => {
    setViewUser(user);
    setViewLoading(true);
    try {
      const [appsRes, savedRes] = await Promise.all([
        API.get(`/admin/users/${user.id}/applications`),
        API.get(`/admin/users/${user.id}/saved-count`),
      ]);
      setUserApps(appsRes.data);
      setUserSavedCount(savedRes.data.count);
    } catch { toast.error('Failed to load user details'); }
    finally { setViewLoading(false); }
  };

  const openEdit = (user) => {
    setEditUser(user);
    setForm({ name: user.name, phone: user.phone || '', location: user.location || '', experience: user.experience || '' });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await API.put(`/admin/users/${editUser.id}`, form);
      setUsers((prev) => prev.map((u) => (u.id === editUser.id ? res.data : u)));
      if (viewUser?.id === editUser.id) setViewUser(res.data);
      toast.success('User updated!');
      setEditUser(null);
    } catch { toast.error('Failed to update'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user and all their data?')) return;
    try {
      await API.delete(`/admin/users/${id}`);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      if (viewUser?.id === id) setViewUser(null);
      toast.success('User deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const statusColors = {
    Pending: 'badge-warning', Reviewed: 'badge-primary',
    Shortlisted: 'badge-success', Rejected: 'badge-danger', Hired: 'badge-cyan',
  };

  return (
    <div>
      <div className="admin-page-header">
        <div><h1>Users Management</h1><p>{total} registered users</p></div>
      </div>

      <div className="admin-search-bar">
        <div className="admin-search-input">
          <FiSearch />
          <input placeholder="Search by name or email..." value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
      </div>

      <div className="admin-table-wrap overflow-x">
        {loading ? (
          <div className="flex-center" style={{ padding: '3rem' }}><div className="spinner" /></div>
        ) : users.length === 0 ? (
          <div className="empty-state"><h3>No users found</h3></div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Phone</th>
                <th>Location</th>
                <th>Experience</th>
                <th>Skills</th>
                <th>Resume</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="user-table-avatar">{user.name?.charAt(0)}</div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{user.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>{user.phone || <span style={{ color: 'var(--gray-400)' }}>—</span>}</td>
                  <td>{user.location || <span style={{ color: 'var(--gray-400)' }}>—</span>}</td>
                  <td>{user.experience || <span style={{ color: 'var(--gray-400)' }}>—</span>}</td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                      {user.skills?.slice(0, 2).map((s) => (
                        <span key={s} className="badge badge-primary" style={{ fontSize: '0.7rem' }}>{s}</span>
                      ))}
                      {user.skills?.length > 2 && (
                        <span className="badge badge-gray" style={{ fontSize: '0.7rem' }}>+{user.skills.length - 2}</span>
                      )}
                      {!user.skills?.length && <span style={{ color: 'var(--gray-400)' }}>—</span>}
                    </div>
                  </td>
                  <td>
                    {user.resume ? (
                      <a
                        href={`http://localhost:5000/api/profile/resume/${user.resume}`}
                        target="_blank" rel="noreferrer"
                        className="btn btn-outline btn-sm"
                        title="Download Resume"
                      >
                        <FiDownload /> Resume
                      </a>
                    ) : <span style={{ color: 'var(--gray-400)' }}>—</span>}
                  </td>
                  <td style={{ fontSize: '0.8rem' }}>{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="table-actions">
                      <button className="btn btn-primary btn-sm" onClick={() => openView(user)} title="View Full Profile">
                        <FiEye />
                      </button>
                      <button className="btn btn-outline btn-sm" onClick={() => openEdit(user)} title="Edit">
                        <FiEdit2 />
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(user.id)} title="Delete">
                        <FiTrash2 />
                      </button>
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

      {/* ── FULL USER DETAIL MODAL ── */}
      {viewUser && (
        <div className="admin-modal-overlay" onClick={() => setViewUser(null)}>
          <div className="admin-modal user-detail-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>User Profile</h2>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-outline btn-sm" onClick={() => openEdit(viewUser)}><FiEdit2 /> Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(viewUser.id)}><FiTrash2 /></button>
                <button className="modal-close" onClick={() => setViewUser(null)}><FiX /></button>
              </div>
            </div>

            {viewLoading ? (
              <div className="flex-center" style={{ padding: '3rem' }}><div className="spinner" /></div>
            ) : (
              <div className="user-detail-body">
                {/* Header */}
                <div className="ud-header">
                  <div className="ud-avatar">{viewUser.name?.charAt(0)}</div>
                  <div className="ud-header-info">
                    <h2>{viewUser.name}</h2>
                    <p>{viewUser.currentJobTitle || 'Job Seeker'}{viewUser.currentCompany ? ` at ${viewUser.currentCompany}` : ''}</p>
                    <div className="ud-header-meta">
                      {viewUser.email && <span><FiMail /> {viewUser.email}</span>}
                      {viewUser.phone && <span><FiPhone /> {viewUser.phone}</span>}
                      {viewUser.location && <span><FiMapPin /> {viewUser.location}</span>}
                    </div>
                  </div>
                  <div className="ud-quick-stats">
                    <div className="ud-stat"><FiBriefcase /><strong>{userApps.length}</strong><span>Applied</span></div>
                    <div className="ud-stat"><FiBookmark /><strong>{userSavedCount}</strong><span>Saved</span></div>
                    <div className="ud-stat">
                      <FiStar />
                      <strong>{userApps.filter((a) => a.status === 'Shortlisted' || a.status === 'Hired').length}</strong>
                      <span>Shortlisted</span>
                    </div>
                  </div>
                </div>

                <div className="ud-grid">
                  {/* Left Column */}
                  <div className="ud-left">
                    {/* Personal Info */}
                    <div className="ud-section">
                      <h4><FiUser /> Personal Information</h4>
                      <div className="ud-info-grid">
                        <div className="ud-info-item"><span>Full Name</span><strong>{viewUser.name}</strong></div>
                        <div className="ud-info-item"><span>Email</span><strong>{viewUser.email}</strong></div>
                        {viewUser.phone && <div className="ud-info-item"><span>Phone</span><strong>{viewUser.phone}</strong></div>}
                        {viewUser.location && <div className="ud-info-item"><span>Location</span><strong>{viewUser.location}</strong></div>}
                        {viewUser.dob && <div className="ud-info-item"><span>Date of Birth</span><strong>{new Date(viewUser.dob).toLocaleDateString()}</strong></div>}
                        {viewUser.gender && <div className="ud-info-item"><span>Gender</span><strong>{viewUser.gender}</strong></div>}
                        <div className="ud-info-item"><span>Joined</span><strong>{new Date(viewUser.createdAt).toLocaleDateString()}</strong></div>
                      </div>
                    </div>

                    {/* Professional */}
                    <div className="ud-section">
                      <h4><FiBriefcase /> Professional Details</h4>
                      <div className="ud-info-grid">
                        {viewUser.currentJobTitle && <div className="ud-info-item"><span>Current Title</span><strong>{viewUser.currentJobTitle}</strong></div>}
                        {viewUser.currentCompany && <div className="ud-info-item"><span>Company</span><strong>{viewUser.currentCompany}</strong></div>}
                        {viewUser.experience && <div className="ud-info-item"><span>Experience</span><strong>{viewUser.experience}</strong></div>}
                        {viewUser.expectedSalary && <div className="ud-info-item"><span>Expected Salary</span><strong>₹{viewUser.expectedSalary}</strong></div>}
                        {viewUser.noticePeriod && <div className="ud-info-item"><span>Notice Period</span><strong>{viewUser.noticePeriod}</strong></div>}
                      </div>
                      {viewUser.bio && (
                        <div className="ud-bio">
                          <span>Bio</span>
                          <p>{viewUser.bio}</p>
                        </div>
                      )}
                    </div>

                    {/* Skills */}
                    {viewUser.skills?.length > 0 && (
                      <div className="ud-section">
                        <h4><FiStar /> Skills</h4>
                        <div className="ud-tags">
                          {viewUser.skills.map((s) => <span key={s} className="badge badge-primary">{s}</span>)}
                        </div>
                      </div>
                    )}

                    {/* Languages */}
                    {viewUser.languages?.length > 0 && (
                      <div className="ud-section">
                        <h4>Languages</h4>
                        <div className="ud-tags">
                          {viewUser.languages.map((l) => <span key={l} className="badge badge-gray">{l}</span>)}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Column */}
                  <div className="ud-right">
                    {/* Education */}
                    <div className="ud-section">
                      <h4><FiBook /> Education</h4>
                      {viewUser.college || viewUser.degree ? (
                        <div className="ud-edu-card">
                          <div className="ud-edu-icon"><FiAward /></div>
                          <div>
                            <strong>{viewUser.degree || 'Degree not specified'}</strong>
                            <p>{viewUser.education && `${viewUser.education} • `}{viewUser.college}</p>
                            {viewUser.graduationYear && <p className="text-xs text-gray">Class of {viewUser.graduationYear}</p>}
                          </div>
                        </div>
                      ) : <p className="text-gray text-sm">No education info added</p>}

                      {viewUser.certifications && (
                        <div className="ud-certs">
                          <p className="text-sm font-semibold mb-1">Certifications</p>
                          <p className="text-sm text-gray" style={{ whiteSpace: 'pre-line' }}>{viewUser.certifications}</p>
                        </div>
                      )}
                    </div>

                    {/* Online Presence */}
                    {(viewUser.linkedin || viewUser.github || viewUser.portfolio) && (
                      <div className="ud-section">
                        <h4><FiGlobe /> Online Presence</h4>
                        <div className="ud-links">
                          {viewUser.linkedin && (
                            <a href={viewUser.linkedin} target="_blank" rel="noreferrer" className="ud-link">
                              <FiLinkedin /> LinkedIn
                            </a>
                          )}
                          {viewUser.github && (
                            <a href={viewUser.github} target="_blank" rel="noreferrer" className="ud-link">
                              <FiGithub /> GitHub
                            </a>
                          )}
                          {viewUser.portfolio && (
                            <a href={viewUser.portfolio} target="_blank" rel="noreferrer" className="ud-link">
                              <FiGlobe /> Portfolio
                            </a>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Resume */}
                    <div className="ud-section">
                      <h4><FiFileText /> Resume</h4>
                      {viewUser.resume ? (
                        <div className="ud-resume-box">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <FiFileText style={{ fontSize: '1.75rem', color: 'var(--primary)' }} />
                            <div>
                              <p className="font-semibold text-sm">{viewUser.resume}</p>
                              <p className="text-xs text-gray">Uploaded resume</p>
                            </div>
                          </div>
                          <a
                            href={`http://localhost:5000/api/profile/resume/${viewUser.resume}`}
                            target="_blank" rel="noreferrer"
                            className="btn btn-primary btn-sm"
                          >
                            <FiDownload /> Download
                          </a>
                        </div>
                      ) : (
                        <p className="text-gray text-sm">No resume uploaded</p>
                      )}
                    </div>

                    {/* Projects */}
                    {viewUser.projects && (
                      <div className="ud-section">
                        <h4>Projects</h4>
                        <p className="text-sm text-gray" style={{ whiteSpace: 'pre-line' }}>{viewUser.projects}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Applications History */}
                <div className="ud-section ud-apps-section">
                  <h4><FiBriefcase /> Application History ({userApps.length})</h4>
                  {userApps.length === 0 ? (
                    <p className="text-gray text-sm">No applications yet</p>
                  ) : (
                    <div className="ud-apps-table">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Job Title</th>
                            <th>Company</th>
                            <th>Applied On</th>
                            <th>Expected Salary</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {userApps.map((app) => (
                            <tr key={app.id}>
                              <td style={{ fontWeight: 600 }}>{app.job?.title}</td>
                              <td>{app.job?.company}</td>
                              <td style={{ fontSize: '0.8rem' }}>{new Date(app.createdAt).toLocaleDateString()}</td>
                              <td>{app.expectedSalary || '—'}</td>
                              <td><span className={`badge ${statusColors[app.status]}`}>{app.status}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── EDIT MODAL ── */}
      {editUser && (
        <div className="admin-modal-overlay" onClick={() => setEditUser(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>Edit User — {editUser.name}</h2>
              <button className="modal-close" onClick={() => setEditUser(null)}><FiX /></button>
            </div>
            <form onSubmit={handleUpdate} className="admin-modal-body">
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label"><FiUser /> Full Name</label>
                  <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label"><FiMail /> Email</label>
                  <input className="form-input" value={editUser.email} disabled style={{ background: 'var(--gray-50)' }} />
                </div>
                <div className="form-group">
                  <label className="form-label"><FiPhone /> Phone</label>
                  <input className="form-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label"><FiMapPin /> Location</label>
                  <input className="form-input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label"><FiBriefcase /> Experience</label>
                  <select className="form-input" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })}>
                    <option value="">Select</option>
                    {['Fresher', '0-1 years', '1-3 years', '3-5 years', '5-8 years', '8+ years'].map((e) => <option key={e}>{e}</option>)}
                  </select>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setEditUser(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Update User'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
