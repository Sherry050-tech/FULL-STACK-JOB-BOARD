import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api";

export default function JobDetailsPage({ user }) {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Apply form state
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applyForm, setApplyForm] = useState({ phone: "", coverLetter: "", resumeURL: "" });
  const [applyLoading, setApplyLoading] = useState(false);
  const [applySuccess, setApplySuccess] = useState(false);
  const [applyError, setApplyError] = useState(null);

  useEffect(() => {
    const fetchJobDetails = async () => {
      setLoading(true);
      try {
        const res = await api.getJob(id);
        if (res.success && res.data) {
          setJob(res.data);
          setError(null);
        } else {
          setError("Job not found.");
        }
      } catch (err) {
        setError(err.message || "Failed to load job details.");
      } finally {
        setLoading(false);
      }
    };
    fetchJobDetails();
  }, [id]);

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!applyForm.resumeURL.trim()) {
      setApplyError("Resume URL is required.");
      return;
    }
    // Simple URL regex check
    const urlRegex = /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/;
    if (!urlRegex.test(applyForm.resumeURL.trim())) {
      setApplyError("Please provide a valid HTTP/HTTPS URL for your resume.");
      return;
    }

    setApplyLoading(true);
    setApplyError(null);

    try {
      const payload = {
        applicantName: user?.name || "Anonymous",
        email: user?.email || "",
        phone: applyForm.phone,
        coverLetter: applyForm.coverLetter,
        resumeURL: applyForm.resumeURL
      };
      const res = await api.applyForJob(id, payload);
      if (res.success) {
        setApplySuccess(true);
        setApplyForm({ phone: "", coverLetter: "", resumeURL: "" });
        setTimeout(() => {
          setShowApplyModal(false);
          setApplySuccess(false);
        }, 2000);
      }
    } catch (err) {
      setApplyError(err.message || "Failed to submit application.");
    } finally {
      setApplyLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh", color: "var(--color-text-primary)" }}>
        <div className="spinner" style={{ width: 40, height: 40, border: "3px solid rgba(255,255,255,0.1)", borderTop: "3px solid var(--color-primary)", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="job-details-page" style={{ textAlign: "center", paddingTop: "4rem" }}>
        <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>😕</div>
        <h2 style={{ marginBottom: "0.5rem" }}>{error || "Job not found"}</h2>
        <p style={{ color: "var(--color-text-muted)", marginBottom: "1.5rem" }}>
          This job listing may have been removed or the link is incorrect.
        </p>
        <Link to="/" className="btn-primary">← Back to jobs</Link>
      </div>
    );
  }

  return (
    <div className="job-details-page">
      {/* Back */}
      <Link to="/" className="back-btn">← Back to all jobs</Link>

      {/* Hero card */}
      <div className="job-details-hero">
        <img src={job.logo} alt={`${job.company} logo`} className="job-details-hero-logo" />
        <div className="job-details-hero-info">
          <h1 className="job-details-title">{job.title}</h1>
          <p className="job-details-company">{job.company}</p>
          <div className="job-details-badges">
            <span className="badge badge-location">📍 {job.location}</span>
            <span className="badge badge-type">{job.type}</span>
            <span className="badge badge-salary">💰 {job.salary}</span>
            <span
              className="badge"
              style={{ background: "rgba(255,255,255,0.05)", color: "var(--color-text-muted)", border: "1px solid var(--color-border)" }}
            >
              🕐 {job.postedAt}
            </span>
          </div>
        </div>
        <div className="job-details-apply-btn">
          {user?.role === "jobseeker" ? (
            <button
              id="apply-now-btn"
              className="btn-primary"
              onClick={() => {
                setApplyError(null);
                setApplySuccess(false);
                setShowApplyModal(true);
              }}
            >
              ✉️ Apply Now
            </button>
          ) : !user ? (
            <Link to="/login" className="btn-primary">
              🔑 Sign in to Apply
            </Link>
          ) : (
            <span style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
              Employers cannot apply
            </span>
          )}
        </div>
      </div>

      {/* Body + Sidebar */}
      <div className="job-details-layout">
        {/* Description */}
        <div className="job-details-body">
          <h2>About the Role</h2>
          <p>{job.description}</p>

          <div className="job-tags-section">
            <h3>Skills & Technologies</h3>
            <div className="job-tags" style={{ gap: "0.5rem" }}>
              {job.tags.map((tag) => (
                <span
                  key={tag}
                  className="badge"
                  style={{
                    background: "rgba(99,102,241,0.1)",
                    color: "var(--color-primary)",
                    border: "1px solid rgba(99,102,241,0.2)",
                    fontSize: "0.8125rem",
                    padding: "0.35rem 0.75rem",
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="job-sidebar">
          <div className="sidebar-card">
            <h3>Job Details</h3>
            <div className="sidebar-item">
              <div className="sidebar-item-icon">📍</div>
              <div className="sidebar-item-content">
                <small>Location</small>
                <span>{job.location}</span>
              </div>
            </div>
            <div className="sidebar-item">
              <div className="sidebar-item-icon">💼</div>
              <div className="sidebar-item-content">
                <small>Type</small>
                <span>{job.type}</span>
              </div>
            </div>
            <div className="sidebar-item">
              <div className="sidebar-item-icon">💰</div>
              <div className="sidebar-item-content">
                <small>Salary Range</small>
                <span>{job.salary}</span>
              </div>
            </div>
            <div className="sidebar-item">
              <div className="sidebar-item-icon">🕐</div>
              <div className="sidebar-item-content">
                <small>Posted</small>
                <span>{job.postedAt}</span>
              </div>
            </div>
          </div>

          <div className="sidebar-card">
            <h3>Company</h3>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
              }}
            >
              <img
                src={job.logo}
                alt={job.company}
                style={{ width: 40, height: 40, borderRadius: 8, objectFit: "cover", border: "1px solid var(--color-border)" }}
              />
              <div>
                <div style={{ fontWeight: 600, fontSize: "0.9375rem" }}>{job.company}</div>
                <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>Technology</div>
              </div>
            </div>
          </div>

          {user?.role === "jobseeker" ? (
            <button
              id="apply-sidebar-btn"
              className="btn-primary btn-full"
              onClick={() => {
                setApplyError(null);
                setApplySuccess(false);
                setShowApplyModal(true);
              }}
            >
              ✉️ Apply for this role
            </button>
          ) : !user ? (
            <Link to="/login" className="btn-primary btn-full" style={{ textAlign: "center", display: "block" }}>
              🔑 Sign in to Apply
            </Link>
          ) : (
            <button className="btn-primary btn-full" disabled style={{ opacity: 0.5, cursor: "not-allowed" }}>
              Jobseekers Only
            </button>
          )}
        </div>
      </div>

      {/* ── Apply Modal ── */}
      {showApplyModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(11, 13, 20, 0.85)",
            backdropFilter: "blur(8px)",
            zIndex: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
          }}
        >
          <div
            style={{
              backgroundColor: "var(--color-bg-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-card)",
              width: "100%",
              maxWidth: 500,
              padding: "2rem",
              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.5)",
              animation: "fadeIn 0.2s ease-out",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 700 }}>Apply for {job.title}</h2>
              <button
                onClick={() => setShowApplyModal(false)}
                style={{ background: "none", border: "none", color: "var(--color-text-muted)", cursor: "pointer", fontSize: "1.25rem" }}
              >
                ✕
              </button>
            </div>

            {applySuccess && (
              <div className="alert-success" style={{ marginBottom: "1.5rem" }}>
                🎉 Application submitted successfully!
              </div>
            )}

            {applyError && (
              <div className="alert-danger" style={{ backgroundColor: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.2)", color: "var(--color-danger)", padding: "0.75rem 1rem", borderRadius: 8, marginBottom: "1.5rem", fontSize: "0.875rem" }}>
                ❌ {applyError}
              </div>
            )}

            <form onSubmit={handleApplySubmit}>
              <div className="form-group" style={{ marginBottom: "1rem" }}>
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={user?.name || ""}
                  disabled
                  style={{ opacity: 0.7 }}
                />
              </div>

              <div className="form-group" style={{ marginBottom: "1rem" }}>
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  value={user?.email || ""}
                  disabled
                  style={{ opacity: 0.7 }}
                />
              </div>

              <div className="form-group" style={{ marginBottom: "1rem" }}>
                <label className="form-label" htmlFor="apply-phone">Phone Number</label>
                <input
                  id="apply-phone"
                  type="tel"
                  className="form-input"
                  placeholder="+1 (555) 000-0000"
                  value={applyForm.phone}
                  onChange={(e) => setApplyForm({ ...applyForm, phone: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ marginBottom: "1rem" }}>
                <label className="form-label" htmlFor="apply-resume">Resume URL *</label>
                <input
                  id="apply-resume"
                  type="url"
                  className="form-input"
                  placeholder="https://myportfolio.com/resume.pdf"
                  value={applyForm.resumeURL}
                  onChange={(e) => setApplyForm({ ...applyForm, resumeURL: e.target.value })}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: "1.5rem" }}>
                <label className="form-label" htmlFor="apply-cover">Cover Letter</label>
                <textarea
                  id="apply-cover"
                  className="form-input"
                  placeholder="Tell the employer why you're a great fit..."
                  rows={4}
                  value={applyForm.coverLetter}
                  onChange={(e) => setApplyForm({ ...applyForm, coverLetter: e.target.value })}
                  style={{ resize: "vertical", minHeight: 100 }}
                />
              </div>

              <div style={{ display: "flex", gap: "1rem", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  className="nav-btn"
                  style={{ background: "rgba(255,255,255,0.05)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)" }}
                  onClick={() => setShowApplyModal(false)}
                  disabled={applyLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={applyLoading}
                >
                  {applyLoading ? "Submitting..." : "Submit Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
