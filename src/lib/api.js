import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

// Log API base URL in development
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  console.log('API Base URL:', API_BASE_URL);
}

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {  
    'Content-Type': 'application/json',
  },
  withCredentials: false, // Set to false for development, true if using cookies
  timeout: 30000, // 30 second timeout
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    // Check for employee token first, then admin token
    const employeeToken = typeof window !== 'undefined' ? localStorage.getItem('employeeToken') : null;
    const adminToken = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const token = employeeToken || adminToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Log CORS and network errors for debugging
    if (error.message === 'Network Error' || !error.response) {
      console.error('Network Error - Check if backend is running and CORS is configured:', {
        message: error.message,
        baseURL: API_BASE_URL,
        url: error.config?.url,
        method: error.config?.method,
      });
      return Promise.reject({
        ...error,
        message: error.message || 'Network Error - Check if backend server is running',
        isNetworkError: true,
      });
    }

    // Handle CORS errors
    if (error.code === 'ERR_NETWORK' || error.message?.includes('CORS')) {
      console.error('CORS Error:', {
        message: error.message,
        baseURL: API_BASE_URL,
        url: error.config?.url,
      });
    }

    if (error.response?.status === 401) {
      // Only redirect to login if it's an auth verification endpoint
      // For other endpoints, let the component handle the error
      const isAuthEndpoint = error.config?.url?.includes('/auth/verify') || 
                            error.config?.url?.includes('/auth/login');
      
      if (isAuthEndpoint && typeof window !== 'undefined') {
        // Token expired or invalid on auth endpoint - redirect to login
        const isEmployee = localStorage.getItem('employeeToken');
        if (isEmployee) {
          localStorage.removeItem('employeeToken');
          localStorage.removeItem('employee');
          window.location.href = '/employee/login';
        } else {
          localStorage.removeItem('token');
          localStorage.removeItem('admin');
          window.location.href = '/login';
        }
      }
      // For non-auth endpoints, just reject the promise so components can handle it
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
  verify: async () => {
    const response = await api.get('/auth/verify');
    return response.data;
  },
};

// Admin API
export const adminAPI = {
  getAll: async () => {
    const response = await api.get('/admin');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/admin/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/admin', data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/admin/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/admin/${id}`);
    return response.data;
  },
};

// Home API
export const homeAPI = {
  get: async () => {
    const response = await api.get('/home');
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/home', data);
    return response.data;
  },
  update: async (id, data) => {
    const formData = new FormData();
    
    // Extract files from data.files if it exists
    const files = data.files || {};
    const payload = { ...data };
    delete payload.files;
    
    // Append all fields to FormData as JSON strings
    Object.keys(payload).forEach((key) => {
      if (payload[key] !== undefined && payload[key] !== null) {
        if (key === 'hero' || key === 'about' || key === 'video' || 
            key === 'serviceSection' || key === 'funFactSection' || 
            key === 'clientSection' || key === 'parallaxImage') {
          formData.append(key, JSON.stringify(payload[key]));
        } else {
          formData.append(key, payload[key]);
        }
      }
    });

    // Append files with correct fieldnames expected by backend
    // Video file: video_0
    if (files.video && files.video instanceof File) {
      formData.append('video_0', files.video);
    }
    
    // Parallax image: parallaxImage
    if (files.parallaxImage && files.parallaxImage instanceof File) {
      formData.append('parallaxImage', files.parallaxImage);
    }
    
    // Service images: serviceImage_0, serviceImage_1, etc.
    if (files.serviceImages && Array.isArray(files.serviceImages)) {
      files.serviceImages.forEach((file, index) => {
        if (file instanceof File) {
          formData.append(`serviceImage_${index}`, file);
        }
      });
    }
    
    // Client logos: clientLogo_0, clientLogo_1, etc.
    if (files.clientLogos && Array.isArray(files.clientLogos)) {
      files.clientLogos.forEach((file, index) => {
        if (file instanceof File) {
          formData.append(`clientLogo_${index}`, file);
        }
      });
    }

    const response = await api.put(id ? `/home/${id}` : '/home', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(id ? `/home/${id}` : '/home');
    return response.data;
  },
};

// About API
export const aboutAPI = {
  get: async () => {
    const response = await api.get('/about');
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/about', data);
    return response.data;
  },
  update: async (id, data) => {
    const formData = new FormData();
    
    Object.keys(data).forEach((key) => {
      if (data[key] !== undefined && data[key] !== null) {
        if (key === 'pageTitle' || key === 'aboutArea' || key === 'approachSection' || 
            key === 'infoSection' || key === 'mediaSection' || 
            key === 'awardsSection' || key === 'teamSection') {
          formData.append(key, JSON.stringify(data[key]));
        } else if (data[key] instanceof File) {
          formData.append(key, data[key]);
        } else {
          formData.append(key, data[key]);
        }
      }
    });

    const response = await api.put(id ? `/about/${id}` : '/about', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(id ? `/about/${id}` : '/about');
    return response.data;
  },
};

// Portfolio API
export const portfolioAPI = {
  get: async () => {
    const response = await api.get('/portfolio');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/portfolio/${id}`);
    return response.data;
  },
  create: async (data) => {
    const formData = new FormData();
    
    // Build payload object for the backend
    const payload = {};
    
    Object.keys(data).forEach((key) => {
      if (data[key] !== undefined && data[key] !== null) {
        if (key === 'recentWork' || key === 'projects') {
          payload[key] = data[key];
        } else if (data[key] instanceof File) {
          formData.append(key, data[key]);
        } else {
          payload[key] = data[key];
        }
      }
    });
    
    // Append payload as JSON string
    formData.append('payload', JSON.stringify(payload));

    const response = await api.post('/portfolio', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  update: async (id, data) => {
    const formData = new FormData();
    
    // Build payload object for the backend
    const payload = {};
    
    Object.keys(data).forEach((key) => {
      if (data[key] !== undefined && data[key] !== null) {
        if (key === 'recentWork' || key === 'projects') {
          payload[key] = data[key];
        } else if (data[key] instanceof File) {
          formData.append(key, data[key]);
        } else {
          payload[key] = data[key];
        }
      }
    });
    
    // Append payload as JSON string
    formData.append('payload', JSON.stringify(payload));

    const response = await api.put(id ? `/portfolio/${id}` : '/portfolio', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/portfolio/${id}`);
    return response.data;
  },
  // Project endpoints
  addProject: async (portfolioId, projectData) => {
    const response = await api.post(`/portfolio/${portfolioId}/projects`, projectData);
    return response.data;
  },
  getProjects: async (portfolioId) => {
    const response = await api.get(`/portfolio/${portfolioId}/projects`);
    return response.data;
  },
  getProjectById: async (portfolioId, projectId) => {
    const response = await api.get(`/portfolio/${portfolioId}/projects/${projectId}`);
    return response.data;
  },
  updateProject: async (portfolioId, projectId, projectData) => {
    const response = await api.put(`/portfolio/${portfolioId}/projects/${projectId}`, projectData);
    return response.data;
  },
  deleteProject: async (portfolioId, projectId) => {
    const response = await api.delete(`/portfolio/${portfolioId}/projects/${projectId}`);
    return response.data;
  },
};

// Services API
export const servicesAPI = {
  getAll: async () => {
    const response = await api.get('/services');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/services/${id}`);
    return response.data;
  },
  create: async (data) => {
    const formData = new FormData();
    
    Object.keys(data).forEach((key) => {
      if (data[key] !== undefined && data[key] !== null) {
        if (key === 'leftImage' || key === 'rightImage' || key === 'paragraphs') {
          if (key === 'paragraphs') {
            formData.append(key, JSON.stringify(data[key]));
          } else {
            formData.append(key, JSON.stringify(data[key]));
          }
        } else if (data[key] instanceof File) {
          formData.append(key, data[key]);
        } else {
          formData.append(key, data[key]);
        }
      }
    });

    const response = await api.post('/services', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  update: async (id, data) => {
    const formData = new FormData();
    
    Object.keys(data).forEach((key) => {
      if (data[key] !== undefined && data[key] !== null) {
        if (key === 'leftImage' || key === 'rightImage' || key === 'paragraphs') {
          if (key === 'paragraphs') {
            formData.append(key, JSON.stringify(data[key]));
          } else {
            formData.append(key, JSON.stringify(data[key]));
          }
        } else if (data[key] instanceof File) {
          formData.append(key, data[key]);
        } else {
          formData.append(key, data[key]);
        }
      }
    });

    const response = await api.put(`/services/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/services/${id}`);
    return response.data;
  },
};

// Employee Management API
export const employeeAPI = {
  create: async (data) => {
    const response = await api.post('/employees', data);
    return response.data;
  },
  getProfile: async () => {
    const response = await api.get('/employees/profile');
    return response.data;
  },
  getAll: async (params = {}) => {
    const response = await api.get('/employees', { params });
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/employees/${id}`);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/employees/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/employees/${id}`);
    return response.data;
  },
  login: async (email, password) => {
    const response = await api.post('/employees/auth/login', { email, password });
    return response.data;
  },
  getLoginHistory: async (employeeId, params = {}) => {
    const response = await api.get(`/employees/${employeeId}/login-history`, { params });
    return response.data;
  },
  getAllLoginHistory: async (params = {}) => {
    const response = await api.get('/employees/login-history/all', { params });
    return response.data;
  },
};

// Attendance API
export const attendanceAPI = {
  clockIn: async (data) => {
    const response = await api.post('/attendance/clock-in', data);
    return response.data;
  },
  clockOut: async (data) => {
    const response = await api.post('/attendance/clock-out', data);
    return response.data;
  },
  getHistory: async (params = {}) => {
    const response = await api.get('/attendance/history', { params });
    return response.data;
  },
  getToday: async () => {
    const response = await api.get('/attendance/today');
    return response.data;
  },
  getReports: async (params = {}) => {
    const response = await api.get('/attendance/reports', { params });
    return response.data;
  },
  mark: async (data) => {
    const response = await api.post('/attendance/mark', data);
    return response.data;
  },
};

// Timesheet API
export const timesheetAPI = {
  create: async (data) => {
    const response = await api.post('/timesheet', data);
    return response.data;
  },
  getAll: async (params = {}) => {
    const response = await api.get('/timesheet', { params });
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/timesheet/${id}`, data);
    return response.data;
  },
  submit: async (id) => {
    const response = await api.post(`/timesheet/${id}/submit`);
    return response.data;
  },
  approve: async (id) => {
    const response = await api.post(`/timesheet/${id}/approve`);
    return response.data;
  },
  reject: async (id, reason) => {
    const response = await api.post(`/timesheet/${id}/reject`, { rejectionReason: reason });
    return response.data;
  },
  getReports: async (params = {}) => {
    const response = await api.get('/timesheet/reports', { params });
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/timesheet/${id}`);
    return response.data;
  },
};

// Task API
export const taskAPI = {
  create: async (data) => {
    const response = await api.post('/tasks', data);
    return response.data;
  },
  getAll: async (params = {}) => {
    const response = await api.get('/tasks', { params });
    return response.data;
  },
  getMyTasks: async (params = {}) => {
    const response = await api.get('/tasks/my-tasks', { params });
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/tasks/${id}`);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/tasks/${id}`, data);
    return response.data;
  },
  addComment: async (id, text) => {
    const response = await api.post(`/tasks/${id}/comments`, { text });
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/tasks/${id}`);
    return response.data;
  },
  getUpcoming: async (days = 7) => {
    const response = await api.get('/tasks/upcoming', { params: { days } });
    return response.data;
  },
};

// Analytics API
export const analyticsAPI = {
  getDashboard: async () => {
    const response = await api.get('/analytics/dashboard');
    return response.data;
  },
};

// Announcements API
export const announcementAPI = {
  create: async (data) => {
    const response = await api.post('/announcements', data);
    return response.data;
  },
  getAll: async (params = {}) => {
    const response = await api.get('/announcements', { params });
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/announcements/${id}`);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/announcements/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/announcements/${id}`);
    return response.data;
  },
};

// Offer Letters API
export const offerLetterAPI = {
  create: async (data) => {
    const response = await api.post('/offer-letters', data);
    return response.data;
  },
  getAll: async (params = {}) => {
    const response = await api.get('/offer-letters', { params });
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/offer-letters/${id}`);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/offer-letters/${id}`, data);
    return response.data;
  },
  send: async (id, expiresAt) => {
    const response = await api.post(`/offer-letters/${id}/send`, { expiresAt });
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/offer-letters/${id}`);
    return response.data;
  },
};

// Certifications API
export const certificationAPI = {
  create: async (data) => {
    const response = await api.post('/certifications', data);
    return response.data;
  },
  getAll: async (params = {}) => {
    const response = await api.get('/certifications', { params });
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/certifications/${id}`);
    return response.data;
  },
  getByEmployee: async (employeeId) => {
    const response = await api.get(`/certifications/employee/${employeeId}`);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/certifications/${id}`, data);
    return response.data;
  },
  verify: async (id) => {
    const response = await api.post(`/certifications/${id}/verify`);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/certifications/${id}`);
    return response.data;
  },
};

// Company Settings API
export const companySettingsAPI = {
  get: async () => {
    const response = await api.get('/company-settings');
    return response.data;
  },
  update: async (data) => {
    const response = await api.put('/company-settings', data);
    return response.data;
  },
  updateLogo: async (logoUrl) => {
    const response = await api.put('/company-settings/logo', { logoUrl });
    return response.data;
  },
};

// Employee Onboarding API
export const employeeOnboardingAPI = {
  complete: async (data) => {
    const response = await api.put('/employees/onboarding', data);
    return response.data;
  },
};

// Holidays API
export const holidayAPI = {
  create: async (data) => {
    const response = await api.post('/holidays', data);
    return response.data;
  },
  getAll: async (params = {}) => {
    const response = await api.get('/holidays', { params });
    return response.data;
  },
  getUpcoming: async (days = 30) => {
    const response = await api.get('/holidays/upcoming', { params: { days } });
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/holidays/${id}`);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/holidays/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/holidays/${id}`);
    return response.data;
  },
};

// Leave Management API
export const leaveAPI = {
  apply: async (data) => {
    const response = await api.post('/leaves/apply', data);
    return response.data;
  },
  getMyLeaves: async (params = {}) => {
    const response = await api.get('/leaves/my-leaves', { params });
    return response.data;
  },
  getMyBalance: async () => {
    const response = await api.get('/leaves/my-balance');
    return response.data;
  },
  getTeamPending: async () => {
    const response = await api.get('/leaves/team-pending');
    return response.data;
  },
  approve: async (id, managerComments) => {
    const response = await api.post(`/leaves/${id}/approve`, { managerComments });
    return response.data;
  },
  reject: async (id, rejectionReason) => {
    const response = await api.post(`/leaves/${id}/reject`, { rejectionReason });
    return response.data;
  },
  cancel: async (id) => {
    const response = await api.put(`/leaves/${id}/cancel`);
    return response.data;
  },
  getAll: async (params = {}) => {
    const response = await api.get('/leaves', { params });
    return response.data;
  },
  allocateBalance: async (data) => {
    const response = await api.post('/leaves/allocate', data);
    return response.data;
  },
};

// Organization Chart API
export const orgChartAPI = {
  get: async (params = {}) => {
    const response = await api.get('/org-chart', { params });
    return response.data;
  },
  getEmployeeTeam: async (id) => {
    const response = await api.get(`/org-chart/employee/${id}/team`);
    return response.data;
  },
  getEmployeeHierarchy: async (id) => {
    const response = await api.get(`/org-chart/employee/${id}/hierarchy`);
    return response.data;
  },
  assignManager: async (employeeId, managerId) => {
    const response = await api.put(`/org-chart/employee/${employeeId}/manager`, { managerId });
    return response.data;
  },
  removeManager: async (employeeId) => {
    const response = await api.delete(`/org-chart/employee/${employeeId}/manager`);
    return response.data;
  },
};

// SEO API
export const seoAPI = {
  // Get SEO metadata for a specific page
  getByPage: async (page) => {
    const response = await api.get(`/seo/${encodeURIComponent(page)}`);
    return response.data;
  },
  
  // Get all SEO entries
  getAll: async () => {
    const response = await api.get('/seo');
    return response.data;
  },
  
  // Create or update SEO metadata (upsert)
  upsert: async (data) => {
    const response = await api.post('/seo', data);
    return response.data;
  },
};

// SEO Settings API
export const seoSettingsAPI = {
  // Get SEO settings (production flag, verification codes, etc.)
  get: async () => {
    const response = await api.get('/seo-settings');
    return response.data;
  },
  // Update SEO settings
  update: async (data) => {
    const response = await api.put('/seo-settings', data);
    return response.data;
  },
  // Get robots status (public endpoint, no auth needed)
  getRobotsStatus: async () => {
    const response = await api.get('/seo-settings/robots-status');
    return response.data;
  },
};

// Contact API
export const contactAPI = {
  // Get all contacts
  getAll: async (params = {}) => {
    const response = await api.get('/contact', { params });
    return response.data;
  },
  // Get contact by ID
  getById: async (id) => {
    const response = await api.get(`/contact/${id}`);
    return response.data;
  },
  // Update contact status
  updateStatus: async (id, data) => {
    const response = await api.put(`/contact/${id}`, data);
    return response.data;
  },
  // Delete contact
  delete: async (id) => {
    const response = await api.delete(`/contact/${id}`);
    return response.data;
  },
  // Get contact stats
  getStats: async () => {
    const response = await api.get('/contact/stats');
    return response.data;
  },
};

export default api;

