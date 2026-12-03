const TOKEN_KEY = 'studylf_auth_token';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {}
}

async function apiFetch(path, options = {}) {
  const token = getStoredToken();
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(path, { ...options, headers });
  } catch {
    throw new Error('Unable to connect to the server.');
  }

  const contentType = res.headers.get('content-type') || '';
  let data = null;
  if (contentType.includes('application/json')) {
    try {
      data = await res.json();
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    if (res.status === 503 || data?.code === 'BACKEND_UNAVAILABLE' || data?.code === 'DB_UNAVAILABLE') {
      throw new Error('Unable to connect to the server.');
    }
    if (res.status === 401 && path.includes('/api/auth/login')) {
      throw new Error('Incorrect email or password.');
    }
    if (res.status === 400 && path.includes('/api/auth/login')) {
      throw new Error('Please complete all required fields.');
    }
    if (res.status >= 500) {
      throw new Error('Something went wrong. Please try again.');
    }
    throw new Error(data?.error || 'Something went wrong. Please try again.');
  }
  return data;
}

export const api = {
  health: () => apiFetch('/api/health'),
  getStartups: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiFetch(`/api/startups${qs ? `?${qs}` : ''}`);
  },
  getOpportunities: () => apiFetch('/api/opportunities'),

  // Auth
  register: (payload) =>
    apiFetch('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    apiFetch('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => apiFetch('/api/auth/me'),

  // File Uploads
  uploadDocument: async (file, category = 'general') => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('category', category);
    return apiFetch('/api/documents/upload', { method: 'POST', body: fd });
  },
  getDocumentUrl: (docId) => {
    const token = getStoredToken();
    return `/api/documents/${docId}?token=${encodeURIComponent(token)}`;
  },

  // Network Requests
  requestNetworkSession: (payload) =>
    apiFetch('/api/network/requests', { method: 'POST', body: JSON.stringify(payload) }),

  // Founder Workspace
  getFounderWorkspace: () => apiFetch('/api/founder/workspace'),
  saveFounderStartup: (payload) =>
    apiFetch('/api/founder/startup', { method: 'PUT', body: JSON.stringify(payload) }),
  applyToInvestor: (payload) =>
    apiFetch('/api/founder/applications', { method: 'POST', body: JSON.stringify(payload) }),
  applyToGrant: (grantId, payload) =>
    apiFetch(`/api/founder/grants/${grantId}/apply`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  submitAssignment: (id, payload) =>
    apiFetch(`/api/founder/assignments/${id}/submit`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  respondMeetingFounder: (id, payload) =>
    apiFetch(`/api/founder/meetings/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  respondOfferFounder: (id, payload) =>
    apiFetch(`/api/founder/offers/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  // Investor Workspace
  getInvestorWorkspace: () => apiFetch('/api/investor/workspace'),
  updateApplicationStatus: (id, payload) =>
    apiFetch(`/api/investor/applications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  createShortlist: (name) =>
    apiFetch('/api/investor/shortlists', { method: 'POST', body: JSON.stringify({ name }) }),
  addShortlistItems: (shortlistId, payload) =>
    apiFetch(`/api/investor/shortlists/${shortlistId}/items`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateShortlistNote: (shortlistId, startupId, privateNotes) =>
    apiFetch(`/api/investor/shortlists/${shortlistId}/items/${startupId}`, {
      method: 'PATCH',
      body: JSON.stringify({ privateNotes }),
    }),
  removeShortlistItem: (shortlistId, startupId) =>
    apiFetch(`/api/investor/shortlists/${shortlistId}/items/${startupId}`, { method: 'DELETE' }),
  createOffer: (payload) =>
    apiFetch('/api/investor/offers', { method: 'POST', body: JSON.stringify(payload) }),
  getOfferPdfUrl: (offerId) => {
    const token = getStoredToken();
    return `/api/offers/${offerId}/pdf?token=${encodeURIComponent(token)}`;
  },
  createAssignment: (payload) =>
    apiFetch('/api/investor/assignments', { method: 'POST', body: JSON.stringify(payload) }),
  reviewAssignment: (id, payload) =>
    apiFetch(`/api/investor/assignments/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  scheduleMeeting: (payload) =>
    apiFetch('/api/investor/meetings', { method: 'POST', body: JSON.stringify(payload) }),
  updateMeetingInvestor: (id, payload) =>
    apiFetch(`/api/investor/meetings/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  // Tags & AI
  createTag: (payload) =>
    apiFetch('/api/tags', { method: 'POST', body: JSON.stringify(payload) }),
  updateTag: (id, payload) =>
    apiFetch(`/api/tags/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteTag: (id) => apiFetch(`/api/tags/${id}`, { method: 'DELETE' }),
  runAiAssist: (payload) =>
    apiFetch('/api/ai/assist', { method: 'POST', body: JSON.stringify(payload) }),
};
