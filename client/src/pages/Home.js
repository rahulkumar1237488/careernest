import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FiSearch, FiMapPin, FiBriefcase, FiUsers, FiTrendingUp, FiCheckCircle, FiArrowRight } from 'react-icons/fi';
import API from '../utils/api';
import JobCard from '../components/JobCard';
import './Home.css';

const categories = [
  { name: 'Technology', icon: '💻', count: '12,000+' },
  { name: 'Marketing', icon: '📢', count: '5,400+' },
  { name: 'Finance', icon: '💰', count: '7,200+' },
  { name: 'Design', icon: '🎨', count: '3,800+' },
  { name: 'Healthcare', icon: '🏥', count: '6,100+' },
  { name: 'Education', icon: '📚', count: '4,500+' },
  { name: 'Sales', icon: '📈', count: '8,900+' },
  { name: 'Operations', icon: '⚙️', count: '5,700+' },
];

const companies = ['Google', 'Microsoft', 'Amazon', 'Flipkart', 'Infosys', 'TCS', 'Wipro', 'HCL'];

export default function Home() {
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/jobs?limit=6').then((res) => setFeaturedJobs(res.data.jobs)).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (location) params.set('location', location);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-bg" />
        <div className="container hero-content">
          <div className="hero-badge"><FiTrendingUp /> 50,000+ Jobs Available</div>
          <h1>Find Your <span>Dream Job</span><br />With CareerNest</h1>
          <p>Connect with top companies across India. Your next career opportunity is just a search away.</p>

          <form className="search-bar" onSubmit={handleSearch}>
            <div className="search-field">
              <FiSearch className="search-icon" />
              <input
                type="text"
                placeholder="Job title, skills, or company"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="search-divider" />
            <div className="search-field">
              <FiMapPin className="search-icon" />
              <input
                type="text"
                placeholder="City or location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-lg search-btn">
              <FiSearch /> Search Jobs
            </button>
          </form>

          <div className="hero-tags">
            <span>Popular:</span>
            {['React Developer', 'Data Analyst', 'Product Manager', 'UI/UX Designer'].map((t) => (
              <button key={t} onClick={() => navigate(`/jobs?search=${t}`)} className="tag-btn">{t}</button>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {[
              { icon: <FiBriefcase />, value: '50,000+', label: 'Active Jobs' },
              { icon: <FiUsers />, value: '2M+', label: 'Job Seekers' },
              { icon: '🏢', value: '10,000+', label: 'Companies' },
              { icon: <FiCheckCircle />, value: '500K+', label: 'Placements' },
            ].map((stat, i) => (
              <div key={i} className="stat-card">
                <div className="stat-icon">{stat.icon}</div>
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section">
        <div className="container">
          <div className="text-center mb-3">
            <h2 className="section-title">Browse by Category</h2>
            <p className="section-subtitle">Explore thousands of job opportunities across all industries</p>
          </div>
          <div className="categories-grid">
            {categories.map((cat) => (
              <Link key={cat.name} to={`/jobs?category=${cat.name}`} className="category-card card">
                <span className="cat-icon">{cat.icon}</span>
                <h3>{cat.name}</h3>
                <p>{cat.count} jobs</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      {featuredJobs.length > 0 && (
        <section className="section bg-light">
          <div className="container">
            <div className="flex-between mb-3">
              <div>
                <h2 className="section-title">Featured Jobs</h2>
                <p className="section-subtitle" style={{ marginBottom: 0 }}>Hand-picked opportunities from top companies</p>
              </div>
              <Link to="/jobs" className="btn btn-outline">View All <FiArrowRight /></Link>
            </div>
            <div className="grid-3">
              {featuredJobs.map((job) => <JobCard key={job.id} job={job} />)}
            </div>
          </div>
        </section>
      )}

      {/* Top Companies */}
      <section className="section">
        <div className="container">
          <div className="text-center mb-3">
            <h2 className="section-title">Top Hiring Companies</h2>
            <p className="section-subtitle">Join thousands of professionals working at leading companies</p>
          </div>
          <div className="companies-grid">
            {companies.map((c) => (
              <div key={c} className="company-chip card">
                <div className="company-chip-logo">{c.charAt(0)}</div>
                <span>{c}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <div className="cta-content">
              <h2>Ready to Take the Next Step?</h2>
              <p>Create your free profile and get discovered by top recruiters across India.</p>
              <div className="cta-btns">
                <Link to="/register" className="btn btn-primary btn-lg">Get Started Free</Link>
                <Link to="/jobs" className="btn btn-outline btn-lg" style={{ color: 'white', borderColor: 'white' }}>Browse Jobs</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
