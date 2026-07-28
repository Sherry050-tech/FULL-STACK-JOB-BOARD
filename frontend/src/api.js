const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

/**
 * Helper to make API calls with automatic Authorization header attachment.
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  
  // Set up headers
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  // Auto-attach token if stored in localStorage
  const token = localStorage.getItem("token");
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      // Throw formatted error message from backend if available
      const errMsg = data.message || data.error || "Something went wrong";
      throw new Error(errMsg);
    }

    return data;
  } catch (error) {
    console.error(`API Error in ${endpoint}:`, error);
    throw error;
  }
}

/**
 * Maps backend job object structure to frontend UI model.
 */
export const mapBackendJobToFrontend = (job) => {
  if (!job) return null;

  // Format company logo or use avatar fallback
  let logoUrl = job.company?.logo;
  if (!logoUrl || logoUrl.endsWith('.jpg') || logoUrl.endsWith('.png')) {
    const companyName = job.company?.name || 'Company';
    logoUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(companyName)}&background=635BFF&color=fff&size=64&bold=true&font-size=0.4`;
  }

  // Format type (capitalize)
  const formattedType = job.type
    ? job.type.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('-')
    : 'Full-time';

  // Format salary
  let formattedSalary = 'N/A';
  if (job.salaryMin && job.salaryMax) {
    formattedSalary = `$${(job.salaryMin / 1000)}k – $${(job.salaryMax / 1000)}k`;
  } else if (job.salaryMin) {
    formattedSalary = `$${(job.salaryMin / 1000)}k+`;
  } else if (job.salaryMax) {
    formattedSalary = `Up to $${(job.salaryMax / 1000)}k`;
  }

  // Calculate relative time or simple date
  const postedDate = job.createdAt || job.postedDate || new Date();
  const diffTime = Math.abs(new Date() - new Date(postedDate));
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  let formattedPostedAt = `${diffDays} days ago`;
  if (diffDays === 0) formattedPostedAt = 'Today';
  else if (diffDays === 1) formattedPostedAt = '1 day ago';

  return {
    id: job._id,
    title: job.title,
    company: job.company?.name || 'Unknown Company',
    companyId: job.company?._id || job.company,
    location: job.location,
    type: formattedType,
    salary: formattedSalary,
    tags: job.requirements || [],
    postedAt: formattedPostedAt,
    logo: logoUrl,
    description: job.description,
    postedBy: job.postedBy,
    deadline: job.deadline,
    isActive: job.isActive,
    rawJob: job
  };
};

export const api = {
  // Auth endpoints
  login: async (email, password) => {
    return request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  register: async (name, email, password, role) => {
    return request("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password, role }),
    });
  },

  getCurrentUser: async () => {
    return request("/auth/me");
  },

  // Jobs endpoints
  getJobs: async (filters = {}) => {
    const queryParams = new URLSearchParams();
    if (filters.keyword) {
      queryParams.append("keyword", filters.keyword);
    }
    if (filters.type && filters.type !== "All") {
      // Map frontend type e.g., 'Full-time' to 'full-time'
      queryParams.append("type", filters.type.toLowerCase());
    }

    const queryString = queryParams.toString() ? `?${queryParams.toString()}` : "";
    const res = await request(`/jobs${queryString}`);
    
    // Map backend jobs to frontend structure
    if (res.success && Array.isArray(res.data)) {
      res.data = res.data.map(mapBackendJobToFrontend);
    }
    return res;
  },

  getJob: async (id) => {
    const res = await request(`/jobs/${id}`);
    if (res.success && res.data) {
      res.data = mapBackendJobToFrontend(res.data);
    }
    return res;
  },

  createJob: async (jobData) => {
    return request("/jobs", {
      method: "POST",
      body: JSON.stringify(jobData),
    });
  },

  // Companies endpoints
  getCompanies: async () => {
    return request("/companies");
  },

  // Applications endpoints
  applyForJob: async (jobId, applicationData) => {
    return request(`/jobs/${jobId}/applications`, {
      method: "POST",
      body: JSON.stringify(applicationData),
    });
  },

  getApplications: async () => {
    return request("/applications");
  }
};
