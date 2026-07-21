import { useState, useEffect } from "react";
import JobCard from "../components/JobCard";
import SearchBar from "../components/SearchBar";
import FilterBar from "../components/FilterBar";
import { api } from "../api";

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchJobs = async () => {
      setLoading(true);
      try {
        const res = await api.getJobs({ keyword: query, type: activeFilter });
        if (active && res.success) {
          setJobs(res.data);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load jobs.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    // Debounce search input by 300ms
    const timer = setTimeout(() => {
      fetchJobs();
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, activeFilter]);

  return (
    <>
      {/* ── Hero ── */}
      <section className="hero">
        <div className="hero-badge">
          ✨ &nbsp;New jobs added daily
        </div>
        <h1 className="hero-title">
          Find Your Next <br />
          <span className="gradient-text">Tech Dream Job</span>
        </h1>
        <p className="hero-subtitle">
          Browse hand-picked opportunities at the world's most innovative
          companies — from startups to FAANG.
        </p>
        <div className="hero-stats">
          <div className="hero-stat">
            <div className="hero-stat-number">10+</div>
            <div className="hero-stat-label">Open roles</div>
          </div>
          <div className="hero-stat-divider" />
          <div className="hero-stat">
            <div className="hero-stat-number">10</div>
            <div className="hero-stat-label">Top companies</div>
          </div>
          <div className="hero-stat-divider" />
          <div className="hero-stat">
            <div className="hero-stat-number">4</div>
            <div className="hero-stat-label">Job types</div>
          </div>
        </div>
      </section>

      {/* ── Search & Filter ── */}
      <div className="search-filter-section">
        <SearchBar query={query} setQuery={setQuery} />
        <FilterBar activeFilter={activeFilter} setActiveFilter={setActiveFilter} />
      </div>

      {/* ── Job Grid ── */}
      <section className="jobs-section">
        <div className="jobs-header">
          <p className="jobs-count">
            Found <strong>{jobs.length}</strong> active roles
          </p>
        </div>

        <div className="jobs-grid">
          {loading ? (
            <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "center", padding: "4rem 0" }}>
              <div className="spinner" style={{ width: 40, height: 40, border: "3px solid rgba(255,255,255,0.1)", borderTop: "3px solid var(--color-primary)", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
            </div>
          ) : error ? (
            <div className="empty-state" style={{ gridColumn: "1 / -1" }}>
              <div className="empty-state-icon">⚠️</div>
              <h3>Error loading jobs</h3>
              <p>{error}</p>
            </div>
          ) : jobs.length > 0 ? (
            jobs.map((job, i) => (
              <JobCard
                key={job.id}
                job={job}
                style={{ animationDelay: `${i * 0.05}s` }}
              />
            ))
          ) : (
            <div className="empty-state" style={{ gridColumn: "1 / -1" }}>
              <div className="empty-state-icon">🔭</div>
              <h3>No jobs found</h3>
              <p>Try adjusting your search or filter to find what you're looking for.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
