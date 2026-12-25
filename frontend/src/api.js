export const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8080";

export const getCustomerToken = () => localStorage.getItem("customerToken");

export async function apiFetch(path, options = {}) {
  const headers = new Headers(options.headers || {});
  const token = getCustomerToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (response.status === 401) {
    localStorage.removeItem("customerToken");
    localStorage.removeItem("customerUser");
  }
  return response;
}

export async function readError(response, fallback = "Something went wrong") {
  try {
    const data = await response.json();
    return data.detail || data.message || fallback;
  } catch {
    return fallback;
  }
}
