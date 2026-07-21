import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";

export default function DashboardPage({ user }) {
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form state for posting job
  const [form, setForm] = useState({
    title: "",
    description: "",
    requirements: "",
    salaryMin: "",
    salaryMax: "",
    type: "full-time",
    location: "",
    company: "",
    deadline: ""
  });
  const [formLoading, setFormLoading] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState(null);

  // Load dashboard data
  const loadDashboardData = async () => {
    try {
      setError(null);
      // Fetch companies, jobs, and applications in parallel
      const [companiesRes, jobsRes, appsRes] = await Promise.all([
        api.getCompanies(),
        api.getJobs(),
        api.getApplications()
      ]);

      if (companiesRes.success) setCompanies(companiesRes.data);
      if (jobsRes.success) setJobs(jobsRes.data);
      if (appsRes.success) setApplications(appsRes.data);

      // Pre-select first company in form if available
      if (companiesRes.success && companiesRes.data.length > 0) {
        setForm(f => ({ ...f, company: companiesRes.data[0]._id }));
      }
    } catch (err) {
      console.error("Dashboard load error", err);
      setError(err.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handlePostJob = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.location || !form.company || !form.deadline) {
      setFormError("Please fill out all required fields.");
      return;
    }

    setFormLoading(true);
    setFormError(null);
    setFormSuccess(false);

    try {
      const payload = {
        title: form.title,
        description: form.description,
        // Convert comma separated string to array
        requirements: form.requirements.split(",").map(r => r.trim()).filter(Boolean),
        salaryMin: form.salaryMin ? Number(form.salaryMin) : undefined,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : undefined,
        type: form.type,
        location: form.location,
        company: form.company,
        deadline: new Date(form.deadline)
      };

      const res = await api.createJob(payload);
      if (res.success) {
        setFormSuccess(true);
        // Reset form except company dropdown
        setForm({
          title: "",
          description: "",
          requirements: "",
          salaryMin: "",
          salaryMax: "",
          type: "full-time",
          location: "",
          company: form.company,
          deadline: ""
        });
        // Refetch data
        await loadDashboardData();
        // Clear success message after 3 seconds
        setTimeout(() => setFormSuccess(false), 3000);
      }
    } catch (err) {
      setFormError(err.message || "Failed to post job.");
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh", color: "var(--color-text-primary)" }}>
        <div className="spinner" style={{ width: 40, height: 40, border: "3px solid rgba(255,255,255,0.1)", borderTop: "3px solid var(--color-primary)", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-page" style={{ textAlign: "center", paddingTop: "4rem" }}>
        <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>⚠️</div>
        <h2>Something went wrong</h2>
        <p style={{ color: "var(--color-text-muted)", marginBottom: "1.5rem" }}>{error}</p>
        <button onClick={loadDashboardData} className="btn-primary">Retry</button>
      </div>
    );
  }

  const isEmployer = user?.role === "employer";
  const isJobseeker = user?.role === "jobseeker";
  const displayName = user?.name ?? "Guest";

  // Filter lists based on role
  // Jobseeker applications: filter by email
  const myApplications = applications.filter(app => {
    const appEmail = app.email || "";
    return appEmail.toLowerCase() === user?.email?.toLowerCase();
  });

  // Employer posted jobs: filter by user reference ID
  const myPostedJobs = jobs.filter(job => {
    const postedById = job.postedBy?._id || job.postedBy;
    return postedById === user?._id;
  });

  // Employer received applications: filter applications for jobs posted by this employer
  const myPostedJobIds = myPostedJobs.map(j => j.id);
  const receivedApplications = applications.filter(app => {
    const appJobId = app.job?._id || app.job;
    return myPostedJobIds.includes(appJobId);
  });

  return (
    <div className="dashboard-page">
      {/* Welcome Banner */}
      <div className="dashboard-welcome">
        <div className="dashboard-welcome-text">
          <h1>Hey, {displayName} 👋</h1>
          <p>Role: <span style={{ textTransform: "capitalize", fontWeight: 600, color: "var(--color-primary)" }}>{user?.role}</span></p>
          <p>{isEmployer ? "Post new openings and manage candidate responses." : "Here's a snapshot of your job search activity."}</p>
        </div>
        <div className="dashboard-welcome-avatar">{isEmployer ? "🏢" : "🧑‍💻"}</div>
      </div>

      {/* Stats Row */}
      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-card-icon">{isEmployer ? "📝" : "🔖"}</div>
          <div className="stat-card-number">{isEmployer ? myPostedJobs.length : 3}</div>
          <div className="stat-card-label">{isEmployer ? "Jobs posted" : "Saved jobs"}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon">📨</div>
          <div className="stat-card-number">{isEmployer ? receivedApplications.length : myApplications.length}</div>
          <div className="stat-card-label">{isEmployer ? "Applications received" : "Applications sent"}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon">👀</div>
          <div className="stat-card-number">{isEmployer ? receivedApplications.filter(a => a.status === "pending").length : myApplications.filter(a => a.status === "pending").length}</div>
          <div className="stat-card-label">Pending review</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon">🎯</div>
          <div className="stat-card-number">{isEmployer ? receivedApplications.filter(a => a.status === "accepted").length : 12}</div>
          <div className="stat-card-label">{isEmployer ? "Accepted candidates" : "Profile views"}</div>
        </div>
      </div>

      {/* EMPLOYER VIEW */}
      {isEmployer && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "2rem", marginTop: "2rem" }}>
          {/* Post a Job Form Card */}
          <div
            style={{
              background: "var(--color-bg-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-card)",
              padding: "2rem"
            }}
          >
            <h2 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "1.5rem" }}>📢 Post a New Job Opening</h2>
            
            {formSuccess && (
              <div className="alert-success" style={{ marginBottom: "1.5rem" }}>
                🎉 Job posting created successfully!
              </div>
            )}

            {formError && (
              <div className="alert-danger" style={{ backgroundColor: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.2)", color: "var(--color-danger)", padding: "0.75rem 1rem", borderRadius: 8, marginBottom: "1.5rem", fontSize: "0.875rem" }}>
                ❌ {formError}
              </div>
            )}

            <form onSubmit={handlePostJob} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div className="form-group" style={{ gridColumn: "span 2" }}>
                <label className="form-label" htmlFor="job-title">Job Title *</label>
                <input
                  id="job-title"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Senior Frontend Engineer"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="job-company">Company *</label>
                <select
                  id="job-company"
                  className="form-input"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  style={{ backgroundColor: "var(--color-bg-surface)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)", cursor: "pointer" }}
                  required
                >
                  <option value="" disabled>Select a company</option>
                  {companies.map(c => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="job-location">Location *</label>
                <input
                  id="job-location"
                  type="text"
                  className="form-input"
                  placeholder="e.g. San Francisco, CA or Remote"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="job-type">Job Type *</label>
                <select
                  id="job-type"
                  className="form-input"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  style={{ backgroundColor: "var(--color-bg-surface)", color: "var(--color-text-primary)", border: "1px solid var(--color-border)", cursor: "pointer" }}
                  required
                >
                  <option value="full-time">Full-time</option>
                  <option value="part-time">Part-time</option>
                  <option value="remote">Remote</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="job-deadline">Application Deadline *</label>
                <input
                  id="job-deadline"
                  type="date"
                  className="form-input"
                  value={form.deadline}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="job-salmin">Minimum Salary ($)</label>
                <input
                  id="job-salmin"
                  type="number"
                  className="form-input"
                  placeholder="e.g. 100000"
                  value={form.salaryMin}
                  onChange={(e) => setForm({ ...form, salaryMin: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="job-salmax">Maximum Salary ($)</label>
                <input
                  id="job-salmax"
                  type="number"
                  className="form-input"
                  placeholder="e.g. 140000"
                  value={form.salaryMax}
                  onChange={(e) => setForm({ ...form, salaryMax: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ gridColumn: "span 2" }}>
                <label className="form-label" htmlFor="job-requirements">Skills & Requirements (comma separated) *</label>
                <input
                  id="job-requirements"
                  type="text"
                  className="form-input"
                  placeholder="e.g. React, Node.js, Mongoose"
                  value={form.requirements}
                  onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                  required
                />
              </div>

              <div className="form-group" style={{ gridColumn: "span 2" }}>
                <label className="form-label" htmlFor="job-desc">Job Description *</label>
                <textarea
                  id="job-desc"
                  className="form-input"
                  placeholder="Provide a detailed description of the role responsibilities..."
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  style={{ resize: "vertical", minHeight: 120 }}
                  required
                />
              </div>

              <div style={{ gridColumn: "span 2", display: "flex", justifyContent: "flex-end", marginTop: "0.5rem" }}>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={formLoading}
                  style={{ width: "200px" }}
                >
                  {formLoading ? "Creating Listing..." : "Post Job Opening"}
                </button>
              </div>
            </form>
          </div>

          {/* Employer Posted Jobs List */}
          <div>
            <h2 className="dashboard-section-title">💼 Active Job Postings ({myPostedJobs.length})</h2>
            {myPostedJobs.length > 0 ? (
              <div className="dashboard-placeholder-list">
                {myPostedJobs.map((job) => (
                  <div key={job.id} className="placeholder-item" style={{ flexDirection: "column", alignItems: "flex-start", gap: "1rem", padding: "1.5rem" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                        <img src={job.logo} alt={job.company} className="placeholder-item-logo" />
                        <div className="placeholder-item-info">
                          <strong>{job.title}</strong>
                          <small>{job.company} &middot; {job.location} &middot; {job.type}</small>
                        </div>
                      </div>
                      <Link to={`/jobs/${job.id}`} className="btn-primary" style={{ fontSize: "0.8rem", padding: "0.35rem 0.75rem" }}>View Public page</Link>
                    </div>

                    {/* Applications received for this job */}
                    <div style={{ width: "100%", borderTop: "1px solid var(--color-border)", paddingTop: "0.75rem" }}>
                      <h4 style={{ fontSize: "0.85rem", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
                        Candidates Applications ({applications.filter(a => (a.job?._id || a.job) === job.id).length})
                      </h4>
                      {applications.filter(a => (a.job?._id || a.job) === job.id).length > 0 ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                          {applications.filter(a => (a.job?._id || a.job) === job.id).map(app => (
                            <div key={app._id} style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid var(--color-border)", borderRadius: 8, padding: "0.75rem", fontSize: "0.8125rem" }}>
                              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.25rem" }}>
                                <strong>👤 {app.applicantName}</strong>
                                <span style={{ color: "var(--color-text-muted)" }}>✉️ {app.email}</span>
                              </div>
                              {app.phone && <div style={{ color: "var(--color-text-muted)", marginBottom: "0.25rem" }}>📞 Phone: {app.phone}</div>}
                              {app.coverLetter && <p style={{ color: "var(--color-text-muted)", marginBottom: "0.5rem", fontStyle: "italic" }}>"{app.coverLetter}"</p>}
                              <a href={app.resumeURL} target="_blank" rel="noopener noreferrer" style={{ color: "var(--color-accent)", textDecoration: "none", fontWeight: 600 }}>📄 View Resume URL</a>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p style={{ fontSize: "0.8rem", color: "var(--color-text-faint)" }}>No applications received yet.</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state" style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-card)" }}>
                <div className="empty-state-icon">📁</div>
                <h3>No jobs posted</h3>
                <p>Use the form above to post your first job opening.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* JOBSEEKER VIEW */}
      {isJobseeker && (
        <>
          {/* Saved Jobs */}
          <h2 className="dashboard-section-title">🔖 Saved Jobs (Static)</h2>
          <div className="dashboard-placeholder-list">
            {jobs.slice(0, 3).map((job) => (
              <div key={job.id} className="placeholder-item">
                <img src={job.logo} alt={job.company} className="placeholder-item-logo" />
                <div className="placeholder-item-info">
                  <strong>{job.title}</strong>
                  <small>{job.company} &middot; {job.location}</small>
                </div>
                <span className="placeholder-status status-saved">Saved</span>
                <Link
                  to={`/jobs/${job.id}`}
                  style={{ fontSize: "0.8rem", color: "var(--color-primary)", fontWeight: 600, textDecoration: "none", marginLeft: "0.5rem" }}
                >
                  View →
                </Link>
              </div>
            ))}
          </div>

          {/* Applied Jobs */}
          <h2 className="dashboard-section-title">📨 My Applications ({myApplications.length})</h2>
          {myApplications.length > 0 ? (
            <div className="dashboard-placeholder-list">
              {myApplications.map((app) => {
                const appliedJob = app.job;
                const jobTitle = appliedJob?.title || "Unknown Role";
                const companyName = appliedJob?.company?.name || "Company";
                return (
                  <div key={app._id} className="placeholder-item">
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <div style={{ width: 40, height: 40, borderRadius: 8, backgroundColor: "var(--color-primary-glow)", color: "var(--color-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>
                        {companyName.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="placeholder-item-info">
                        <strong>{jobTitle}</strong>
                        <small>{companyName} &middot; Applied on {new Date(app.appliedAt).toLocaleDateString()}</small>
                      </div>
                    </div>
                    <span className="placeholder-status status-reviewing" style={{ textTransform: "capitalize" }}>
                      {app.status}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state" style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-card)" }}>
              <div className="empty-state-icon">📨</div>
              <h3>No applications sent</h3>
              <p>Apply for jobs in the listings page to see them here.</p>
              <Link to="/" className="btn-primary" style={{ marginTop: "1rem" }}>Browse Jobs</Link>
            </div>
          )}
        </>
      )}

      {/* CTA */}
      <div
        style={{
          textAlign: "center",
          marginTop: "2.5rem",
          padding: "2rem",
          background: "var(--color-bg-surface)",
          border: "1px solid var(--color-border)",
          borderRadius: 14,
        }}
      >
        <p style={{ color: "var(--color-text-muted)", marginBottom: "1rem" }}>
          Ready to find your next opportunity?
        </p>
        <Link to="/" className="btn-primary">Browse all jobs →</Link>
      </div>
    </div>
  );
}
