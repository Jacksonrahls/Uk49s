const TOKEN_KEY = "uk49s_admin_token";

// Which frontend app this build belongs to. App-specific API routes are
// namespaced under /api/:app (e.g. /api/app1/...) so the server can tell which
// frontend is calling. Results stay on the shared /api/results route. Override
// via VITE_APP_PREFIX when building a second frontend (e.g. "/app2").
// The base (default) app this frontend belongs to. Override with VITE_APP_PREFIX
// when building another frontend (e.g. "/app2").
const BASE_APP = "/app2";
const APP = import.meta.env.VITE_APP_PREFIX || BASE_APP;

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

// For multipart/form-data uploads — omit Content-Type so fetch sets the
// multipart boundary itself.
async function uploadRequest(path, formData, method = "POST") {
  const res = await fetch(`/api${path}`, {
    method,
    headers: getToken() ? { Authorization: `Bearer ${getToken()}` } : {},
    body: formData,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getResults: () => request("/results"),
  startChat: (visitorId, message, name) => request(`${APP}/chat/conversations`, { method: "POST", body: JSON.stringify({ visitorId, message, name }) }),
  sendChatMessage: (id, visitorId, message) => request(`${APP}/chat/conversations/${id}/messages`, { method: "POST", body: JSON.stringify({ visitorId, message }) }),
  getChat: (id, visitorId) => request(`${APP}/chat/conversations/${id}?visitorId=${encodeURIComponent(visitorId)}`),
  getAdminChats: () => request(`${APP}/chat/admin/conversations`),
  replyChat: (id, message) => request(`${APP}/chat/admin/conversations/${id}/messages`, { method: "POST", body: JSON.stringify({ message }) }),
  setChatStatus: (id, status) => request(`${APP}/chat/admin/conversations/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
  getPublicSettings: () => request(`${APP}/settings/public`).then((d) => d.settings),
  login: (username, password) =>
    request(`${APP}/admin/login`, { method: "POST", body: JSON.stringify({ username, password }) }),
  getSettings: () => request(`${APP}/admin/settings`),
  saveSettings: (settings) =>
    request(`${APP}/admin/settings`, { method: "PUT", body: JSON.stringify(settings) }),
  saveResults: (draws) =>
    request(`${APP}/admin/results`, { method: "PUT", body: JSON.stringify({ draws }) }),
  scrapeNow: () => request(`${APP}/admin/scrape-now`, { method: "POST" }),

  unlockFixedNumbers: (passcode) =>
    request(`${APP}/fixed-numbers/unlock`, { method: "POST", body: JSON.stringify({ passcode }) }),

  getFixedNumbers: () => request(`${APP}/admin/fixed-numbers`).then((d) => d.list),
  createFixedNumber: (entry) =>
    request(`${APP}/admin/fixed-numbers`, { method: "POST", body: JSON.stringify(entry) }),
  updateFixedNumber: (id, entry) =>
    request(`${APP}/admin/fixed-numbers/${id}`, { method: "PUT", body: JSON.stringify(entry) }),
  deleteFixedNumber: (id) => request(`${APP}/admin/fixed-numbers/${id}`, { method: "DELETE" }),

  getWinningProofs: () => request(`${APP}/winning-proofs`).then((d) => d.list),
  getAdminWinningProofs: () => request(`${APP}/admin/winning-proofs`).then((d) => d.list),
  uploadWinningProof: (file, caption) => {
    const formData = new FormData();
    formData.append("image", file);
    if (caption) formData.append("caption", caption);
    return uploadRequest(`${APP}/admin/winning-proofs`, formData);
  },
  deleteWinningProof: (id) => request(`${APP}/admin/winning-proofs/${id}`, { method: "DELETE" }),

  getTestimonials: () => request(`${APP}/testimonials`).then((d) => d.list),
  getAdminTestimonials: () => request(`${APP}/admin/testimonials`).then((d) => d.list),
  createTestimonial: (name, content, file) => {
    const formData = new FormData();
    if (file) formData.append("image", file);
    formData.append("name", name);
    formData.append("content", content);
    return uploadRequest(`${APP}/admin/testimonials`, formData);
  },
  updateTestimonial: (id, { name, content, file }) => {
    if (file) {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("name", name);
      formData.append("content", content);
      return uploadRequest(`${APP}/admin/testimonials/${id}`, formData, "PUT");
    }
    return request(`${APP}/admin/testimonials/${id}`, {
      method: "PUT",
      body: JSON.stringify({ name, content }),
    });
  },
  deleteTestimonial: (id) => request(`${APP}/admin/testimonials/${id}`, { method: "DELETE" }),
};
