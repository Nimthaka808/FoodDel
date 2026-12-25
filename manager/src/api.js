export const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8080";

export const getToken = () => localStorage.getItem("managerToken");

export async function apiFetch(path, options = {}) {
  const headers = new Headers(options.headers || {});
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (response.status === 401 || response.status === 403) {
    localStorage.removeItem("managerToken");
    localStorage.removeItem("managerUser");
  }
  return response;
}

export async function readError(response, fallback) {
  try {
    const data = await response.json();
    return data.detail || data.message || fallback;
  } catch {
    return fallback;
  }
}
