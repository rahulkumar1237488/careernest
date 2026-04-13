import { useState, useEffect, useCallback } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiToggleLeft, FiToggleRight } from 'react-icons/fi';
import API from '../../utils/api';
import toast from 'react-hot-toast';
import './Admin.css';

const EMPTY_JOB = {
  title: '', company: '', location: '', type: 'Full-time', category: 'Technology',
  description: '', experience: '0-1 years', salary: { min: '', max: '' },
  skills: '', requirements: '', responsibilities: '', openings: 1, isActive: true,
};

const JOB_TYPES = ['Full-time', 'Part-time', 'Remote', 'Contract', 'Internship'];
const CATEGORIES = ['Technology', 'Marketing', 'Finance', 'Design', 'Healthcare', 'Education', 'Sales', 'Operations'];

export default function AdminJobs() {
  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editJob, setEditJob] = useState(null);
  const [form, setForm] = useState(EMPTY_JOB);
  const [saving, setSaving] = useState(false);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (search) params.set('search', search);
      const res = await API.get(`/jobs?${params}&isActive=all`);
      setJobs(res.data.jobs);
      setTotal(res.data.total);
    } catch { toast.error('Failed to load jobs'); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  const openCreate = () => { setEditJob(null); setForm(EMPTY_JOB); setShowModal(true); };
  const openEdit = (job) => {
    setEditJob(job);
    setForm({
      ...job,
      skills: job.skills?.join(', ') || '',
      requirements: job.requirements?.join('\n') || '',
      responsibilities: job.responsibilities?.join('\n') || '',
      salary: { min: job.salaryMin || '', max: job.salaryMax || '' },
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
        requirements: form.requirements.split('\n').filter(Boolean),
        responsibilities: form.responsibilities.split('\n').filter(Boolean),
      };
      if (editJob) {
        const res = await API.put(`/jobs/${editJob.id}`, payload);
        setJobs((prev) => prev.map((j) => (j.id === editJob.id ? res.data : j)));
        toast.success('Job updated!');
      } else {
        const res = await API.post('/jobs', payload);
        setJobs((prev) => [res.data, ...prev]);
        toast.success('Job created!');
      }
      setShowModal(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save job'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this job?')) return;
    try {
      await API.delete(`/jobs/${id}`);
      setJobs((prev) => prev.filter((j) => j.id !== id));
      toast.success('Job deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handleToggle = async (job) => {
    try {
      const res = await API.put(`/jobs/${job.id}`, { isActive: !job.isActive });
      setJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, isActive: res.data.isActive } : j)));
      toast.success(`Job ${res.data.isActive ? 'activated' : 'deactivated'}`);
    } catch { toast.error('Failed to update'); }
  };

  return (
    <div>
      <div className="admin-page-header">
        <div><h1>Jobs Management</h1><p>{total} total jobs</p></div>
        <button className="btn btn-primary" onClick={openCreate}><FiPlus /> Add Job</button>
      </div>

      <div className="admin-search-bar">
        <div className="admin-search-input">
          <FiSearch />
          <input placeholder="Search jobs..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
      </div>

      <div className="admin-table-wrap overflow-x">
        {loading ? (
          <div className="flex-center" style={{ padding: '3rem' }}><div className="spinner" /></div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Company</th>
                <th>Location</th>
                <th>Type</th>
                <th>Applications</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id}>
                  <td><div style={{ fontWeight: 600 }}>{job.title}</div><div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>{job.category}</div></td>
                  <td>{job.company}</td>
                  <td>{job.location}</td>
                  <td><span className="badge badge-gray">{job.type}</span></td>
                  <td>{job.applicationsCount}</td>
                  <td>
                    <span className={`badge ${job.isActive ? 'badge-success' : 'badge-danger'}`}>
                      {job.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button className="btn btn-outline btn-sm" onClick={() => openEdit(job)}><FiEdit2 /></button>
                      <button className="btn btn-sm" style={{ background: job.isActive ? '#fef3c7' : '#d1fae5', color: job.isActive ? '#92400e' : '#065f46', border: 'none' }} onClick={() => handleToggle(job)}>
                        {job.isActive ? <FiToggleRight /> : <FiToggleLeft />}
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(job.id)}><FiTrash2 /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Job Modal */}
      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>{editJob ? 'Edit Job' : 'Create New Job'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="admin-modal-body">
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Job Title *</label>
                  <input className="form-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Company *</label>
                  <input className="form-input" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Location *</label>
                  <input className="form-input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Job Type</label>
                  <select className="form-input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    {JOB_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Experience</label>
                  <select className="form-input" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })}>
                    {['Fresher', '0-1 years', '1-3 years', '3-5 years', '5-8 years', '8+ years'].map((e) => <option key={e}>{e}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Min Salary (₹)</label>
                  <input type="number" className="form-input" placeholder="500000" value={form.salary.min} onChange={(e) => setForm({ ...form, salary: { ...form.salary, min: e.target.value } })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Max Salary (₹)</label>
                  <input type="number" className="form-input" placeholder="1000000" value={form.salary.max} onChange={(e) => setForm({ ...form, salary: { ...form.salary, max: e.target.value } })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Openings</label>
                  <input type="number" className="form-input" min="1" value={form.openings} onChange={(e) => setForm({ ...form, openings: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-input" value={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.value === 'true' })}>
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea className="form-input" rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Skills (comma separated)</label>
                <input className="form-input" placeholder="React, Node.js, MongoDB" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Requirements (one per line)</label>
                <textarea className="form-input" rows={3} value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Responsibilities (one per line)</label>
                <textarea className="form-input" rows={3} value={form.responsibilities} onChange={(e) => setForm({ ...form, responsibilities: e.target.value })} />
              </div>

              <div className="admin-modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editJob ? 'Update Job' : 'Create Job'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
