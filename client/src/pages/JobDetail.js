import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  FiMapPin, FiClock, FiDollarSign, FiBriefcase, FiUsers,
  FiCalendar, FiBookmark, FiShare2, FiCheckCircle, FiArrowLeft
} from 'react-icons/fi';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './JobDetail.css';

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [form, setForm] = useState({ coverLetter: '', expectedSalary: '', availableFrom: '' });
  const [resumeFile, setResumeFile] = useState(null);

  useEffect(() => {
    API.get(`/jobs/${id}`)
      .then((res) => setJob(res.data))
      .catch(() => toast.error('Job not found'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (user) {
      API.get('/profile/saved-jobs')
        .then((res) => setIsSaved(res.data.some((j) => j.id === Number(id))))
        .catch(() => {});
    }
  }, [user, id]);

  const handleSave = async () => {
    if (!user) return navigate('/login');
    try {
      const res = await API.post(`/jobs/${id}/save`);
      setIsSaved(res.data.saved);
      toast.success(res.data.saved ? 'Job saved!' : 'Job removed from saved');
    } catch {
      toast.error('Failed to save job');
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setApplying(true);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => data.append(k, v));
      if (resumeFile) data.append('resume', resumeFile);
      await API.post(`/applications/${job.id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setApplied(true);
      setShowForm(false);
      toast.success('Application submitted successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!job) return <div className="container mt-3"><p>Job not found.</p></div>;

  const salary = job.salaryMin
    ? `₹${(job.salaryMin / 100000).toFixed(1)}L - ₹${(job.salaryMax / 100000).toFixed(1)}L`
    : 'Not disclosed';

  return (
    <div className="job-detail-page">
      <div className="container">
        <Link to="/jobs" className="back-link"><FiArrowLeft /> Back to Jobs</Link>

        <div className="job-detail-layout">
          {/* Main Content */}
          <div className="job-detail-main">
            <div className="job-detail-header card">
              <div className="jd-company-info">
                <div className="jd-logo">
                  {job.companyLogo ? <img src={job.companyLogo} alt={job.company} /> : job.company?.charAt(0)}
                </div>
                <div>
                  <h1>{job.title}</h1>
                  <p className="jd-company">{job.company}</p>
                </div>
              </div>

              <div className="jd-meta-grid">
                <div className="jd-meta-item"><FiMapPin /> {job.location}</div>
                <div className="jd-meta-item"><FiBriefcase /> {job.type}</div>
                <div className="jd-meta-item"><FiDollarSign /> {salary}</div>
                <div className="jd-meta-item"><FiClock /> {job.experience}</div>
                <div className="jd-meta-item"><FiUsers /> {job.applicationsCount} applicants</div>
                {job.deadline && (
                  <div className="jd-meta-item"><FiCalendar /> Apply by {new Date(job.deadline).toLocaleDateString()}</div>
                )}
              </div>

              <div className="jd-actions">
                {applied ? (
                  <div className="applied-badge"><FiCheckCircle /> Applied Successfully</div>
                ) : (
                  <button className="btn btn-primary btn-lg" onClick={() => user ? setShowForm(true) : navigate('/login')}>
                    Apply Now
                  </button>
                )}
                <button
                  className={`btn btn-outline ${isSaved ? 'btn-saved' : ''}`}
                  onClick={handleSave}
                  style={isSaved ? { background: '#e0e7ff', color: 'var(--primary)', borderColor: 'var(--primary)' } : {}}
                >
                  <FiBookmark style={isSaved ? { fill: 'var(--primary)' } : {}} />
                  {isSaved ? 'Saved' : 'Save Job'}
                </button>
                <button className="btn btn-outline"><FiShare2 /> Share</button>
              </div>
            </div>

            {/* Description */}
            <div className="card p-3 mt-2">
              <h2>Job Description</h2>
              <p className="jd-description">{job.description}</p>

              {job.responsibilities?.length > 0 && (
                <>
                  <h3>Responsibilities</h3>
                  <ul className="jd-list">
                    {job.responsibilities.map((r, i) => <li key={i}><FiCheckCircle /> {r}</li>)}
                  </ul>
                </>
              )}

              {job.requirements?.length > 0 && (
                <>
                  <h3>Requirements</h3>
                  <ul className="jd-list">
                    {job.requirements.map((r, i) => <li key={i}><FiCheckCircle /> {r}</li>)}
                  </ul>
                </>
              )}

              {job.skills?.length > 0 && (
                <>
                  <h3>Required Skills</h3>
                  <div className="skills-tags">
                    {job.skills.map((s) => <span key={s} className="badge badge-primary">{s}</span>)}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="job-detail-sidebar">
            <div className="card p-3">
              <h3>Job Overview</h3>
              <div className="overview-list">
                <div className="overview-item">
                  <span className="ov-label">Category</span>
                  <span className="ov-value">{job.category}</span>
                </div>
                <div className="overview-item">
                  <span className="ov-label">Job Type</span>
                  <span className="ov-value">{job.type}</span>
                </div>
                <div className="overview-item">
                  <span className="ov-label">Experience</span>
                  <span className="ov-value">{job.experience}</span>
                </div>
                <div className="overview-item">
                  <span className="ov-label">Openings</span>
                  <span className="ov-value">{job.openings}</span>
                </div>
                <div className="overview-item">
                  <span className="ov-label">Posted</span>
                  <span className="ov-value">{new Date(job.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {!applied && (
              <div className="card p-3 mt-2 apply-cta">
                <h3>Ready to Apply?</h3>
                <p>Submit your application and take the next step in your career.</p>
                <button
                  className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => user ? setShowForm(true) : navigate('/login')}
                >
                  Apply for this Job
                </button>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* Application Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Apply for {job.title}</h2>
              <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form onSubmit={handleApply} className="modal-body">
              <div className="form-group">
                <label className="form-label">Cover Letter</label>
                <textarea
                  className="form-input"
                  rows={5}
                  placeholder="Tell the employer why you're a great fit..."
                  value={form.coverLetter}
                  onChange={(e) => setForm({ ...form, coverLetter: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Expected Salary (₹ per annum)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. 8,00,000"
                  value={form.expectedSalary}
                  onChange={(e) => setForm({ ...form, expectedSalary: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Available From</label>
                <input
                  type="date"
                  className="form-input"
                  value={form.availableFrom}
                  onChange={(e) => setForm({ ...form, availableFrom: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Resume (PDF/DOC, max 5MB)</label>
                <input
                  type="file"
                  className="form-input"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setResumeFile(e.target.files[0])}
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={applying}>
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
