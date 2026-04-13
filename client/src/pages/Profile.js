import { useState, useRef } from 'react';
import {
  FiUser, FiMail, FiPhone, FiMapPin, FiSave, FiBriefcase,
  FiBook, FiLinkedin, FiGithub, FiGlobe, FiUpload, FiDownload,
  FiAward, FiFileText, FiCalendar, FiEdit2
} from 'react-icons/fi';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './Profile.css';

const SECTIONS = ['Personal', 'Professional', 'Education', 'Online Presence', 'Resume'];

export default function Profile() {
  const { user, login } = useAuth();
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState('Personal');
  const [uploadingResume, setUploadingResume] = useState(false);
  const resumeRef = useRef();

  const [form, setForm] = useState({
    name:           user?.name || '',
    phone:          user?.phone || '',
    location:       user?.location || '',
    bio:            user?.bio || '',
    dob:            user?.dob || '',
    gender:         user?.gender || '',
    // Professional
    currentJobTitle: user?.currentJobTitle || '',
    currentCompany:  user?.currentCompany || '',
    experience:      user?.experience || '',
    expectedSalary:  user?.expectedSalary || '',
    noticePeriod:    user?.noticePeriod || '',
    skills:          user?.skills?.join(', ') || '',
    languages:       user?.languages?.join(', ') || '',
    // Education
    education:       user?.education || '',
    college:         user?.college || '',
    degree:          user?.degree || '',
    graduationYear:  user?.graduationYear || '',
    certifications:  user?.certifications || '',
    projects:        user?.projects || '',
    // Online
    linkedin:        user?.linkedin || '',
    github:          user?.github || '',
    portfolio:       user?.portfolio || '',
  });

  const set = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await API.put('/profile', form);
      login(localStorage.getItem('token'), res.data);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['pdf', 'doc', 'docx'].includes(ext)) return toast.error('Only PDF/DOC allowed');
    if (file.size > 5 * 1024 * 1024) return toast.error('Max 5MB');
    setUploadingResume(true);
    try {
      const fd = new FormData();
      fd.append('resume', file);
      const res = await API.put('/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      login(localStorage.getItem('token'), res.data);
      toast.success('Resume uploaded!');
    } catch { toast.error('Upload failed'); }
    finally { setUploadingResume(false); }
  };

  const completion = getCompletion(user);

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-layout">

          {/* Sidebar */}
          <aside className="profile-sidebar">
            <div className="card p-3 text-center">
              <div className="profile-avatar-large">{user?.name?.charAt(0).toUpperCase()}</div>
              <h2 className="mt-2" style={{ fontSize: '1.1rem', fontWeight: 700 }}>{user?.name}</h2>
              <p className="text-gray text-sm">{user?.currentJobTitle || 'Job Seeker'}</p>
              <p className="text-gray text-sm">{user?.email}</p>
              {user?.location && <p className="text-gray text-sm mt-1"><FiMapPin style={{ display: 'inline' }} /> {user.location}</p>}

              <div className="profile-completion mt-2">
                <div className="flex-between mb-1">
                  <span className="text-xs text-gray">Profile Strength</span>
                  <span className="text-xs font-bold text-primary">{completion}%</span>
                </div>
                <div className="completion-bar">
                  <div className="completion-fill" style={{ width: `${completion}%` }} />
                </div>
                <p className="text-xs text-gray mt-1">
                  {completion < 50 ? '🔴 Weak' : completion < 80 ? '🟡 Good' : '🟢 Strong'}
                </p>
              </div>
            </div>

            {/* Section Nav */}
            <div className="card mt-2" style={{ overflow: 'hidden' }}>
              {SECTIONS.map((s) => (
                <button
                  key={s}
                  className={`profile-nav-btn ${activeSection === s ? 'active' : ''}`}
                  onClick={() => setActiveSection(s)}
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Skills Preview */}
            {user?.skills?.length > 0 && (
              <div className="card p-3 mt-2">
                <p className="text-sm font-semibold mb-1">Skills</p>
                <div className="skills-tags">
                  {user.skills.map((s) => <span key={s} className="badge badge-primary">{s}</span>)}
                </div>
              </div>
            )}
          </aside>

          {/* Form Area */}
          <div className="profile-form-area">
            <form onSubmit={handleSubmit}>

              {/* ── PERSONAL ── */}
              {activeSection === 'Personal' && (
                <div className="card p-3">
                  <div className="section-head"><FiUser /> Personal Information</div>
                  <div className="grid-2">
                    <div className="form-group">
                      <label className="form-label">Full Name *</label>
                      <input className="form-input" value={form.name} onChange={(e) => set('name', e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Email Address</label>
                      <input className="form-input" value={user?.email} disabled style={{ background: 'var(--gray-50)', cursor: 'not-allowed' }} />
                    </div>
                    <div className="form-group">
                      <label className="form-label"><FiPhone /> Phone Number</label>
                      <input className="form-input" placeholder="+91 98765 43210" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label"><FiMapPin /> Location</label>
                      <input className="form-input" placeholder="Mumbai, Maharashtra" value={form.location} onChange={(e) => set('location', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label"><FiCalendar /> Date of Birth</label>
                      <input type="date" className="form-input" value={form.dob} onChange={(e) => set('dob', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Gender</label>
                      <select className="form-input" value={form.gender} onChange={(e) => set('gender', e.target.value)}>
                        <option value="">Select gender</option>
                        {['Male', 'Female', 'Other', 'Prefer not to say'].map((g) => <option key={g}>{g}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Bio / Professional Summary</label>
                    <textarea className="form-input" rows={4} placeholder="Write a brief summary about yourself, your experience, and career goals..." value={form.bio} onChange={(e) => set('bio', e.target.value)} />
                  </div>
                  <SaveBtn saving={saving} />
                </div>
              )}

              {/* ── PROFESSIONAL ── */}
              {activeSection === 'Professional' && (
                <div className="card p-3">
                  <div className="section-head"><FiBriefcase /> Professional Details</div>
                  <div className="grid-2">
                    <div className="form-group">
                      <label className="form-label">Current Job Title</label>
                      <input className="form-input" placeholder="e.g. Software Engineer" value={form.currentJobTitle} onChange={(e) => set('currentJobTitle', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Current Company</label>
                      <input className="form-input" placeholder="e.g. Infosys" value={form.currentCompany} onChange={(e) => set('currentCompany', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Total Experience</label>
                      <select className="form-input" value={form.experience} onChange={(e) => set('experience', e.target.value)}>
                        <option value="">Select experience</option>
                        {['Fresher', '0-1 years', '1-3 years', '3-5 years', '5-8 years', '8-12 years', '12+ years'].map((e) => <option key={e}>{e}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Expected Salary (₹ per annum)</label>
                      <input className="form-input" placeholder="e.g. 8,00,000" value={form.expectedSalary} onChange={(e) => set('expectedSalary', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Notice Period</label>
                      <select className="form-input" value={form.noticePeriod} onChange={(e) => set('noticePeriod', e.target.value)}>
                        <option value="">Select notice period</option>
                        {['Immediate', '15 days', '1 month', '2 months', '3 months'].map((n) => <option key={n}>{n}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Skills <span className="text-gray text-xs">(comma separated)</span></label>
                    <input className="form-input" placeholder="React, Node.js, Python, MySQL, AWS..." value={form.skills} onChange={(e) => set('skills', e.target.value)} />
                    {form.skills && (
                      <div className="skills-preview">
                        {form.skills.split(',').filter((s) => s.trim()).map((s) => (
                          <span key={s} className="badge badge-primary">{s.trim()}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Languages Known <span className="text-gray text-xs">(comma separated)</span></label>
                    <input className="form-input" placeholder="English, Hindi, Tamil..." value={form.languages} onChange={(e) => set('languages', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Projects</label>
                    <textarea className="form-input" rows={4} placeholder="Describe your notable projects, one per line..." value={form.projects} onChange={(e) => set('projects', e.target.value)} />
                  </div>
                  <SaveBtn saving={saving} />
                </div>
              )}

              {/* ── EDUCATION ── */}
              {activeSection === 'Education' && (
                <div className="card p-3">
                  <div className="section-head"><FiBook /> Education Details</div>
                  <div className="grid-2">
                    <div className="form-group">
                      <label className="form-label">Degree / Qualification</label>
                      <input className="form-input" placeholder="e.g. B.Tech, MBA, MCA" value={form.degree} onChange={(e) => set('degree', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">College / University</label>
                      <input className="form-input" placeholder="e.g. IIT Delhi, Mumbai University" value={form.college} onChange={(e) => set('college', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Specialization / Branch</label>
                      <input className="form-input" placeholder="e.g. Computer Science, Finance" value={form.education} onChange={(e) => set('education', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Graduation Year</label>
                      <select className="form-input" value={form.graduationYear} onChange={(e) => set('graduationYear', e.target.value)}>
                        <option value="">Select year</option>
                        {Array.from({ length: 20 }, (_, i) => new Date().getFullYear() - i).map((y) => <option key={y}>{y}</option>)}
                        {[2025, 2026, 2027].map((y) => <option key={y}>{y}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label"><FiAward /> Certifications</label>
                    <textarea className="form-input" rows={4} placeholder="e.g. AWS Certified Developer&#10;Google Cloud Professional&#10;React Certification - Udemy" value={form.certifications} onChange={(e) => set('certifications', e.target.value)} />
                  </div>
                  <SaveBtn saving={saving} />
                </div>
              )}

              {/* ── ONLINE PRESENCE ── */}
              {activeSection === 'Online Presence' && (
                <div className="card p-3">
                  <div className="section-head"><FiGlobe /> Online Presence</div>
                  <div className="form-group">
                    <label className="form-label"><FiLinkedin /> LinkedIn Profile URL</label>
                    <input className="form-input" placeholder="https://linkedin.com/in/yourname" value={form.linkedin} onChange={(e) => set('linkedin', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label"><FiGithub /> GitHub Profile URL</label>
                    <input className="form-input" placeholder="https://github.com/yourname" value={form.github} onChange={(e) => set('github', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label"><FiGlobe /> Portfolio / Website URL</label>
                    <input className="form-input" placeholder="https://yourportfolio.com" value={form.portfolio} onChange={(e) => set('portfolio', e.target.value)} />
                  </div>
                  <div className="online-preview">
                    {form.linkedin && <a href={form.linkedin} target="_blank" rel="noreferrer" className="online-link"><FiLinkedin /> LinkedIn</a>}
                    {form.github && <a href={form.github} target="_blank" rel="noreferrer" className="online-link"><FiGithub /> GitHub</a>}
                    {form.portfolio && <a href={form.portfolio} target="_blank" rel="noreferrer" className="online-link"><FiGlobe /> Portfolio</a>}
                  </div>
                  <SaveBtn saving={saving} />
                </div>
              )}

              {/* ── RESUME ── */}
              {activeSection === 'Resume' && (
                <div className="card p-3">
                  <div className="section-head"><FiFileText /> Resume Upload</div>
                  <p className="text-gray text-sm mb-3">Upload your resume in PDF or DOC format (max 5MB). This will be used when you apply for jobs.</p>

                  {user?.resume ? (
                    <div className="resume-current-box">
                      <div className="resume-file-info">
                        <FiFileText style={{ fontSize: '2rem', color: 'var(--primary)' }} />
                        <div>
                          <p className="font-semibold">{user.resume}</p>
                          <p className="text-xs text-gray">Your current resume</p>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <a href={`http://localhost:5000/api/profile/resume/${user.resume}`} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                          <FiDownload /> Download
                        </a>
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => resumeRef.current.click()} disabled={uploadingResume}>
                          <FiUpload /> {uploadingResume ? 'Uploading...' : 'Replace Resume'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="resume-drop-zone" onClick={() => resumeRef.current.click()}>
                      <FiUpload />
                      <p>Click to upload your resume</p>
                      <span>PDF, DOC, DOCX — max 5MB</span>
                    </div>
                  )}

                  <input type="file" ref={resumeRef} style={{ display: 'none' }} accept=".pdf,.doc,.docx" onChange={handleResumeUpload} />

                  {!user?.resume && (
                    <button type="button" className="btn btn-primary mt-2" onClick={() => resumeRef.current.click()} disabled={uploadingResume}>
                      <FiUpload /> {uploadingResume ? 'Uploading...' : 'Upload Resume'}
                    </button>
                  )}
                </div>
              )}

            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

function SaveBtn({ saving }) {
  return (
    <button type="submit" className="btn btn-primary mt-1" disabled={saving}>
      <FiSave /> {saving ? 'Saving...' : 'Save Changes'}
    </button>
  );
}

function getCompletion(user) {
  if (!user) return 0;
  const fields = ['name', 'email', 'phone', 'location', 'bio', 'experience', 'education', 'college', 'currentJobTitle', 'linkedin', 'resume'];
  const filled = fields.filter((f) => {
    const v = user[f];
    return v && (Array.isArray(v) ? v.length > 0 : String(v).trim() !== '');
  }).length;
  const hasSkills = user.skills?.length > 0 ? 1 : 0;
  return Math.round(((filled + hasSkills) / (fields.length + 1)) * 100);
}
