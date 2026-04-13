import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiFilter, FiX, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import JobCard from '../components/JobCard';
import toast from 'react-hot-toast';
import './Jobs.css';

const LIMIT = 10;
const JOB_TYPES = ['Full-time', 'Part-time', 'Remote', 'Contract', 'Internship'];
const CATEGORIES = ['Technology', 'Marketing', 'Finance', 'Design', 'Healthcare', 'Education', 'Sales', 'Operations'];

export default function Jobs() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [savedJobs, setSavedJobs] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const topRef = useRef(null);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    location: searchParams.get('location') || '',
    type: searchParams.get('type') || '',
    category: searchParams.get('category') || '',
    page: Number(searchParams.get('page')) || 1,
  });

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: LIMIT });
      Object.entries(filters).forEach(([k, v]) => v && params.set(k, v));
      const res = await API.get(`/jobs?${params}`);
      setJobs(res.data.jobs);
      setTotal(res.data.total);
      setPages(res.data.pages || 1);
      // scroll to top of results
      topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  useEffect(() => {
    if (user) {
      API.get('/profile/saved-jobs')
        .then((res) => setSavedJobs(res.data.map((j) => j.id)))
        .catch(() => {});
    }
  }, [user]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const handlePageChange = (p) => {
    setFilters((prev) => ({ ...prev, page: p }));
  };

  const handleSave = async (jobId) => {
    if (!user) return toast.error('Please login to save jobs');
    try {
      const res = await API.post(`/jobs/${jobId}/save`);
      setSavedJobs(res.data.savedJobs);
      toast.success(res.data.saved ? 'Job saved!' : 'Job unsaved');
    } catch {
      toast.error('Failed to save job');
    }
  };

  const clearFilters = () => {
    setFilters({ search: '', location: '', type: '', category: '', page: 1 });
    setSearchParams({});
  };

  const hasFilters = filters.search || filters.location || filters.type || filters.category;

  // Smart page numbers: show max 5 pages around current
  const getPageNumbers = () => {
    if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
    const cur = filters.page;
    const nums = new Set([1, pages]);
    for (let i = Math.max(2, cur - 2); i <= Math.min(pages - 1, cur + 2); i++) nums.add(i);
    return [...nums].sort((a, b) => a - b);
  };

  const pageNums = getPageNumbers();
  const start = (filters.page - 1) * LIMIT + 1;
  const end = Math.min(filters.page * LIMIT, total);

  return (
    <div className="jobs-page">
      {/* Header */}
      <div className="jobs-header">
        <div className="container">
          <h1>Find Your Perfect Job</h1>
          <p>{total.toLocaleString()} jobs available</p>
          <div className="jobs-search-bar">
            <div className="search-field-inline">
              <FiSearch />
              <input
                type="text"
                placeholder="Job title, skills, or company"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchJobs()}
              />
              {filters.search && (
                <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}
                  onClick={() => handleFilterChange('search', '')}>
                  <FiX />
                </button>
              )}
            </div>
            <button className="btn btn-primary" onClick={fetchJobs}><FiSearch /> Search</button>
            <button className="btn btn-outline filter-toggle-btn" onClick={() => setShowFilters(!showFilters)}>
              <FiFilter /> Filters {hasFilters && <span className="filter-dot" />}
            </button>
          </div>
        </div>
      </div>

      <div className="container jobs-layout">
        {/* Sidebar */}
        <aside className={`filters-sidebar ${showFilters ? 'open' : ''}`}>
          {showFilters && (
            <button className="filters-mobile-close" onClick={() => setShowFilters(false)}>
              <FiX /> Close Filters
            </button>
          )}
          <div className="filters-header">
            <h3>Filters</h3>
            {hasFilters && <button className="clear-btn" onClick={clearFilters}><FiX /> Clear all</button>}
          </div>

          <div className="filter-group">
            <label>Location</label>
            <input
              type="text"
              className="form-input"
              placeholder="City or state"
              value={filters.location}
              onChange={(e) => handleFilterChange('location', e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label>Job Type</label>
            <div className="filter-options">
              {JOB_TYPES.map((t) => (
                <label key={t} className="filter-option">
                  <input
                    type="radio"
                    name="type"
                    checked={filters.type === t}
                    onChange={() => handleFilterChange('type', filters.type === t ? '' : t)}
                  />
                  <span>{t}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <label>Category</label>
            <div className="filter-options">
              {CATEGORIES.map((c) => (
                <label key={c} className="filter-option">
                  <input
                    type="radio"
                    name="category"
                    checked={filters.category === c}
                    onChange={() => handleFilterChange('category', filters.category === c ? '' : c)}
                  />
                  <span>{c}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Jobs List */}
        <main className="jobs-main" ref={topRef}>
          {/* Active filter chips */}
          {hasFilters && (
            <div className="active-filters">
              {filters.search && <span className="filter-chip">{filters.search} <button onClick={() => handleFilterChange('search', '')}><FiX /></button></span>}
              {filters.location && <span className="filter-chip">{filters.location} <button onClick={() => handleFilterChange('location', '')}><FiX /></button></span>}
              {filters.type && <span className="filter-chip">{filters.type} <button onClick={() => handleFilterChange('type', '')}><FiX /></button></span>}
              {filters.category && <span className="filter-chip">{filters.category} <button onClick={() => handleFilterChange('category', '')}><FiX /></button></span>}
            </div>
          )}

          {loading ? (
            <div className="flex-center" style={{ padding: '4rem' }}>
              <div className="spinner" />
            </div>
          ) : jobs.length === 0 ? (
            <div className="empty-state">
              <FiSearch style={{ fontSize: '3rem', color: 'var(--gray-300)' }} />
              <h3>No jobs found</h3>
              <p>Try adjusting your search or filters</p>
              {hasFilters && <button className="btn btn-primary mt-2" onClick={clearFilters}>Clear Filters</button>}
            </div>
          ) : (
            <>
              <div className="jobs-count-bar">
                <span>Showing <strong>{start}–{end}</strong> of <strong>{total}</strong> jobs</span>
                <span className="jobs-page-info">Page {filters.page} of {pages}</span>
              </div>

              <div className="jobs-list">
                {jobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    onSave={handleSave}
                    isSaved={savedJobs.includes(job.id)}
                  />
                ))}
              </div>

              {/* Pagination */}
              {pages > 1 && (
                <div className="pagination">
                  <button
                    className="btn btn-outline btn-sm pag-btn"
                    disabled={filters.page === 1}
                    onClick={() => handlePageChange(filters.page - 1)}
                  >
                    <FiChevronLeft /> Prev
                  </button>

                  {pageNums.map((p, i) => (
                    <>
                      {i > 0 && pageNums[i] - pageNums[i - 1] > 1 && (
                        <span key={`dots-${p}`} className="pag-dots">…</span>
                      )}
                      <button
                        key={p}
                        className={`page-btn ${filters.page === p ? 'active' : ''}`}
                        onClick={() => handlePageChange(p)}
                      >
                        {p}
                      </button>
                    </>
                  ))}

                  <button
                    className="btn btn-outline btn-sm pag-btn"
                    disabled={filters.page === pages}
                    onClick={() => handlePageChange(filters.page + 1)}
                  >
                    Next <FiChevronRight />
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
