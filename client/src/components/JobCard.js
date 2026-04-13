import { Link } from 'react-router-dom';
import { FiMapPin, FiClock, FiDollarSign, FiBookmark, FiUsers } from 'react-icons/fi';
import './JobCard.css';

const typeColors = {
  'Full-time': 'badge-success',
  'Part-time': 'badge-warning',
  'Remote': 'badge-cyan',
  'Contract': 'badge-primary',
  'Internship': 'badge-gray',
};

export default function JobCard({ job, onSave, isSaved }) {
  const salary = job.salaryMin
    ? `₹${(job.salaryMin / 100000).toFixed(1)}L - ₹${(job.salaryMax / 100000).toFixed(1)}L`
    : 'Not disclosed';

  const daysAgo = Math.floor((Date.now() - new Date(job.createdAt)) / 86400000);

  return (
    <div className="job-card card">
      <div className="job-card-header">
        <div className="company-logo">
          {job.companyLogo ? (
            <img src={job.companyLogo} alt={job.company} />
          ) : (
            <span>{job.company?.charAt(0)}</span>
          )}
        </div>
        <div className="job-meta">
          <h3 className="job-title">
            <Link to={`/jobs/${job.id}`}>{job.title}</Link>
          </h3>
          <p className="job-company">{job.company}</p>
        </div>
        {onSave && (
          <button
            className={`save-btn ${isSaved ? 'saved' : ''}`}
            onClick={() => onSave(job.id)}
            title={isSaved ? 'Unsave' : 'Save job'}
          >
            <FiBookmark />
          </button>
        )}
      </div>

      <div className="job-tags">
        <span className={`badge ${typeColors[job.type] || 'badge-gray'}`}>{job.type}</span>
        <span className="badge badge-gray">{job.category}</span>
        <span className="badge badge-gray">{job.experience}</span>
      </div>

      <div className="job-info">
        <span><FiMapPin /> {job.location}</span>
        <span><FiDollarSign /> {salary}</span>
        <span><FiUsers /> {job.applicationsCount || 0} applicants</span>
      </div>

      <div className="job-card-footer">
        <span className="job-date"><FiClock /> {daysAgo === 0 ? 'Today' : `${daysAgo}d ago`}</span>
        <Link to={`/jobs/${job.id}`} className="btn btn-primary btn-sm">Apply Now</Link>
      </div>
    </div>
  );
}
