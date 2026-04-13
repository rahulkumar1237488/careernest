import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  FiBriefcase, FiClock, FiCheckCircle, FiXCircle, FiBookmark,
  FiUser, FiTrendingUp, FiArrowRight, FiUpload, FiDownload,
  FiMapPin, FiPhone, FiLinkedin, FiGithub, FiGlobe, FiAward,
  FiStar, FiEye, FiTrash2, FiEdit2, FiFileText
} from 'react-icons/fi';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './Dashboard.css';

const statusConfig = {
  Pending:     { icon: <FiClock />,        cls: 'status-pending',     label: 'Pending' },
  Reviewed:    { icon: <FiEye />,          cls: 'status-reviewed',    label: 'Reviewed' },
  Shortlisted: { icon: <FiStar />,         cls: 'status-shortlisted', label: 'Shortlisted' },
  Rejected:    { icon: <FiXCircle />,      cls: 'status-rejected',    label: 'Rejected' },
  Hired:       { icon: <FiCheckCircle />,  cls: 'status-hired',       label: 'Hired 🎉' },
};

export default function Dashboard() {
  const { user, login } = useAuth();
  const [applications, setApplications] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [uploadingResume, setUploadingResume] = useState(false);
  const resumeRef = useRef();

  useEffect(() => {
    Promise.all([API.get('/applications/my'), API.get('/profile/saved-jobs')])
      .then(([a, s]) => { setApplications(a.data); setSavedJobs(s.data); })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['pdf', 'doc', 'docx'].includes(ext)) return toast.error('Only PDF/DOC allowed');
    if (file.size > 5 * 1024 * 1024) return toast.error('Max file size is 5MB');

    setUploadingResume(true);
    try {
      const fd = new FormData();
      fd.append('resume', file);
      const res = await API.put('/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      login(localStorage.getItem('token'), res.data);
      toast.success('Resume uploaded successfully!');
    } catch { toast.error('Upload failed'); }
    finally { setUploadingResume(false); }
  };

  const handleWithdraw = async (id) => {
    if (!window.confirm('Withdraw this application?')) return;
    try {
      await API.delete(`/applications/${id}`);
      setApplications((prev) => prev.filter((a) => a.id !== id));
      toast.success('Application withdrawn');
    } catch { toast.error('Failed to withdraw'); }
  };

  const completion = getCompletion(user);

  const stats = [
    { label: 'Applied',     value: applications.length,                                          icon: <FiBriefcase />, color: 'blue' },
    { label: 'Shortlisted', value: applications.filter((a) => a.status === 'Shortlisted').length, icon: <FiStar />,      color: 'green' },
    { label: 'Pending',     value: applications.filter((a) => a.status === 'Pending').length,     icon: <FiClock />,     color: 'yellow' },
    { label: 'Hired',       value: applications.filter((a) => a.status === 'Hired').length,       icon: <FiCheckCircle />, color: 'purple' },
  ];

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div className="dashboard-page">
      <div className="container">

        {/* Welcome Banner */}
        <div className="welcome-banner">
          <div className="welcome-info">
            <div className="welcome-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
            <div>
              <h1>Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
              <p>{user?.currentJobTitle || 'Job Seeker'} {user?.currentCompany ? `at ${user.currentCompany}` : ''}</p>
            </div>
          </div>
          <div className="welcome-actions">
            <Link to="/jobs" className="btn btn-primary"><FiBriefcase /> Browse Jobs</Link>
            <Link to="/profile" className="btn btn-outline"><FiEdit2 /> Edit Profile</Link>
          </div>
        </div>

        {/* Stats */}
        <div className="dashboard-stats">
          {stats.map((s) => (
            <div key={s.label} className={`stat-box stat-${s.color}`}>
              <div className="stat-box-icon">{s.icon}</div>
              <div className="stat-box-value">{s.value}</div>
              <div className="stat-box-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Profile Completion Alert */}
        {completion < 80 && (
          <div className="profile-alert">
            <div className="profile-alert-left">
              <FiUser />
              <div>
                <strong>Your profile is {completion}% complete</strong>
                <p>Complete your profile to get 3x more recruiter views. Add skills, education, and resume.</p>
              </div>
            </div>
            <Link to="/profile" className="btn btn-primary btn-sm">Complete Now <FiArrowRight /></Link>
          </div>
        )}

        {/* Tabs */}
        <div className="dashboard-tabs">
          {[
            { key: 'overview',      label: 'Overview' },
            { key: 'applications',  label: `Applications (${applications.length})` },
            { key: 'saved',         label: `Saved Jobs (${savedJobs.length})` },
            { key: 'resume',        label: 'Resume' },
          ].map((t) => (
            <button key={t.key} className={`tab-btn ${activeTab === t.key ? 'active' : ''}`} onClick={() => setActiveTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW TAB ── */}
        {activeTab === 'overview' && (
          <div className="overview-grid">
            {/* Profile Card */}
            <div className="card p-3 profile-overview-card">
              <div className="pov-header">
                <div className="pov-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
                <div>
                  <h2>{user?.name}</h2>
                  <p>{user?.currentJobTitle || <span className="text-gray">No title set</span>}</p>
                  {user?.location && <p className="text-gray text-sm"><FiMapPin style={{ display: 'inline' }} /> {user.location}</p>}
                </div>
              </div>

              <div className="completion-section">
                <div className="flex-between mb-1">
                  <span className="text-sm font-semibold">Profile Strength</span>
                  <span className="text-sm text-primary font-bold">{completion}%</span>
                </div>
                <div className="completion-bar">
                  <div className="completion-fill" style={{ width: `${completion}%` }} />
                </div>
                <p className="text-xs text-gray mt-1">
                  {completion < 50 ? 'Beginner — add more details' : completion < 80 ? 'Intermediate — almost there!' : 'Strong profile ✓'}
                </p>
              </div>

              <div className="pov-details">
                {user?.phone && <div className="pov-detail"><FiPhone /> {user.phone}</div>}
                {user?.college && <div className="pov-detail"><FiAward /> {user.college}</div>}
                {user?.experience && <div className="pov-detail"><FiBriefcase /> {user.experience} experience</div>}
                {user?.linkedin && <a href={user.linkedin} target="_blank" rel="noreferrer" className="pov-detail link"><FiLinkedin /> LinkedIn</a>}
                {user?.github && <a href={user.github} target="_blank" rel="noreferrer" className="pov-detail link"><FiGithub /> GitHub</a>}
                {user?.portfolio && <a href={user.portfolio} target="_blank" rel="noreferrer" className="pov-detail link"><FiGlobe /> Portfolio</a>}
              </div>

              {user?.skills?.length > 0 && (
                <div className="pov-skills">
                  <p className="text-sm font-semibold mb-1">Skills</p>
                  <div className="skills-tags">
                    {user.skills.map((s) => <span key={s} className="badge badge-primary">{s}</span>)}
                  </div>
                </div>
              )}

              {user?.languages?.length > 0 && (
                <div className="pov-skills mt-2">
                  <p className="text-sm font-semibold mb-1">Languages</p>
                  <div className="skills-tags">
                    {user.languages.map((l) => <span key={l} className="badge badge-gray">{l}</span>)}
                  </div>
                </div>
              )}

              <Link to="/profile" className="btn btn-outline mt-2" style={{ width: '100%', justifyContent: 'center' }}>
                <FiEdit2 /> Edit Profile
              </Link>
            </div>

            {/* Right Column */}
            <div className="overview-right">
              {/* Quick Stats */}
              <div className="card p-3 mb-2">
                <h3 className="font-bold mb-2">Application Summary</h3>
                <div className="app-summary-grid">
                  {Object.entries(statusConfig).map(([status, cfg]) => {
                    const count = applications.filter((a) => a.status === status).length;
                    return (
                      <div key={status} className={`app-summary-item badge ${cfg.cls}`}>
                        {cfg.icon} {status}: <strong>{count}</strong>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recent Applications */}
              <div className="card p-3 mb-2">
                <div className="flex-between mb-2">
                  <h3 className="font-bold">Recent Applications</h3>
                  <button className="text-primary text-sm font-semibold" style={{ background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => setActiveTab('applications')}>View all</button>
                </div>
                {applications.length === 0 ? (
                  <div className="empty-state" style={{ padding: '1.5rem' }}>
                    <p>No applications yet. <Link to="/jobs" className="text-primary">Browse jobs</Link></p>
                  </div>
                ) : (
                  applications.slice(0, 3).map((app) => (
                    <div key={app.id} className="mini-app-card">
                      <div className="mini-app-logo">{app.job?.company?.charAt(0)}</div>
                      <div className="mini-app-info">
                        <p className="font-semibold text-sm">{app.job?.title}</p>
                        <p className="text-xs text-gray">{app.job?.company}</p>
                      </div>
                      <span className={`badge ${statusConfig[app.status]?.cls}`}>{app.status}</span>
                    </div>
                  ))
                )}
              </div>

              {/* Education & Certifications */}
              {(user?.college || user?.degree || user?.certifications) && (
                <div className="card p-3 mb-2">
                  <h3 className="font-bold mb-2">Education & Certifications</h3>
                  {user?.college && (
                    <div className="edu-item">
                      <div className="edu-icon"><FiAward /></div>
                      <div>
                        <p className="font-semibold text-sm">{user.degree || 'Degree'}</p>
                        <p className="text-xs text-gray">{user.college} {user.graduationYear && `• ${user.graduationYear}`}</p>
                      </div>
                    </div>
                  )}
                  {user?.certifications && (
                    <div className="mt-2">
                      <p className="text-sm font-semibold mb-1">Certifications</p>
                      <p className="text-sm text-gray" style={{ whiteSpace: 'pre-line' }}>{user.certifications}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Projects */}
              {user?.projects && (
                <div className="card p-3">
                  <h3 className="font-bold mb-2">Projects</h3>
                  <p className="text-sm text-gray" style={{ whiteSpace: 'pre-line' }}>{user.projects}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── APPLICATIONS TAB ── */}
        {activeTab === 'applications' && (
          <div className="applications-list">
            {applications.length === 0 ? (
              <div className="empty-state">
                <FiBriefcase style={{ fontSize: '3rem', color: 'var(--gray-300)' }} />
                <h3>No applications yet</h3>
                <p>Start applying to jobs and track your progress here</p>
                <Link to="/jobs" className="btn btn-primary mt-2">Browse Jobs</Link>
              </div>
            ) : (
              applications.map((app) => (
                <div key={app.id} className="application-card card">
                  <div className="app-company-logo">{app.job?.company?.charAt(0)}</div>
                  <div className="app-info">
                    <h3>{app.job?.title}</h3>
                    <p>{app.job?.company} • {app.job?.location}</p>
                    <div className="app-meta">
                      <span className="badge badge-gray">{app.job?.type}</span>
                      <span className="badge badge-gray">{app.job?.category}</span>
                      <span className="text-sm text-gray">Applied {new Date(app.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    </div>
                    {app.expectedSalary && <p className="text-xs text-gray mt-1">Expected: ₹{app.expectedSalary}</p>}
                  </div>
                  <div className="app-right">
                    <span className={`app-status badge ${statusConfig[app.status]?.cls}`}>
                      {statusConfig[app.status]?.icon} {app.status}
                    </span>
                    <div className="app-actions">
                      <Link to={`/jobs/${app.jobId}`} className="btn btn-outline btn-sm"><FiEye /></Link>
                      {app.status === 'Pending' && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleWithdraw(app.id)}><FiTrash2 /></button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── SAVED JOBS TAB ── */}
        {activeTab === 'saved' && (
          <div className="applications-list">
            {savedJobs.length === 0 ? (
              <div className="empty-state">
                <FiBookmark style={{ fontSize: '3rem', color: 'var(--gray-300)' }} />
                <h3>No saved jobs</h3>
                <p>Bookmark jobs you're interested in to apply later</p>
                <Link to="/jobs" className="btn btn-primary mt-2">Browse Jobs</Link>
              </div>
            ) : (
              savedJobs.map((job) => (
                <div key={job.id} className="application-card card">
                  <div className="app-company-logo">{job.company?.charAt(0)}</div>
                  <div className="app-info">
                    <h3>{job.title}</h3>
                    <p>{job.company} • {job.location}</p>
                    <div className="app-meta">
                      <span className="badge badge-gray">{job.type}</span>
                      <span className="badge badge-gray">{job.category}</span>
                      {job.salaryMin && <span className="text-sm text-gray">₹{(job.salaryMin / 100000).toFixed(1)}L - ₹{(job.salaryMax / 100000).toFixed(1)}L</span>}
                    </div>
                  </div>
                  <Link to={`/jobs/${job.id}`} className="btn btn-primary btn-sm">Apply Now</Link>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── RESUME TAB ── */}
        {activeTab === 'resume' && (
          <div className="resume-tab">
            <div className="card p-3 resume-upload-card">
              <div className="resume-header">
                <FiFileText className="resume-icon" />
                <div>
                  <h2>Your Resume</h2>
                  <p>Upload your resume in PDF or DOC format (max 5MB). Recruiters will see this when you apply.</p>
                </div>
              </div>

              {user?.resume ? (
                <div className="resume-current">
                  <div className="resume-file">
                    <FiFileText />
                    <div>
                      <p className="font-semibold">{user.resume}</p>
                      <p className="text-xs text-gray">Uploaded resume</p>
                    </div>
                  </div>
                  <div className="resume-file-actions">
                    <a
                      href={`http://localhost:5000/api/profile/resume/${user.resume}`}
                      className="btn btn-outline btn-sm"
                      target="_blank"
                      rel="noreferrer"
                    >
                      <FiDownload /> Download
                    </a>
                    <button className="btn btn-primary btn-sm" onClick={() => resumeRef.current.click()} disabled={uploadingResume}>
                      <FiUpload /> {uploadingResume ? 'Uploading...' : 'Replace'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="resume-empty" onClick={() => resumeRef.current.click()}>
                  <FiUpload />
                  <p>Click to upload your resume</p>
                  <span>PDF, DOC, DOCX up to 5MB</span>
                </div>
              )}

              <input
                type="file"
                ref={resumeRef}
                style={{ display: 'none' }}
                accept=".pdf,.doc,.docx"
                onChange={handleResumeUpload}
              />

              {!user?.resume && (
                <button className="btn btn-primary mt-2" onClick={() => resumeRef.current.click()} disabled={uploadingResume}>
                  <FiUpload /> {uploadingResume ? 'Uploading...' : 'Upload Resume'}
                </button>
              )}
            </div>

            {/* Resume Tips */}
            <div className="card p-3 mt-2">
              <h3 className="font-bold mb-2">📝 Resume Tips</h3>
              <ul className="resume-tips">
                {[
                  'Keep your resume to 1-2 pages maximum',
                  'Use action verbs like "Built", "Led", "Improved"',
                  'Quantify achievements (e.g. "Increased sales by 30%")',
                  'Tailor your resume for each job application',
                  'Include relevant keywords from the job description',
                  'Proofread carefully for spelling and grammar errors',
                ].map((tip) => (
                  <li key={tip}><FiCheckCircle /> {tip}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

function getCompletion(user) {
  if (!user) return 0;
  const fields = ['name', 'email', 'phone', 'location', 'bio', 'experience', 'education', 'college', 'currentJobTitle', 'linkedin', 'resume'];
  const filled = fields.filter((f) => {
    const v = user[f];
    return v && (Array.isArray(v) ? v.length > 0 : v !== '');
  }).length;
  const hasSkills = user.skills?.length > 0 ? 1 : 0;
  return Math.round(((filled + hasSkills) / (fields.length + 1)) * 100);
}
