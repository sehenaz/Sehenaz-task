const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

async function apiFetch(path, { token, ...options } = {}) {
  const headers = options.headers || {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    const message = data?.message || "Request failed";
    throw new Error(message);
  }
  return data;
}

export const login = (credentials) =>
  apiFetch("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials)
  });

export const fetchTasks = (token) =>
  apiFetch("/api/tasks", { method: "GET", token });

export const createTask = (token, payload) =>
  apiFetch("/api/tasks", {
    method: "POST",
    token,
    body: JSON.stringify(payload)
  });

export const updateTask = (token, id, payload) =>
  apiFetch(`/api/tasks/${id}`, {
    method: "PUT",
    token,
    body: JSON.stringify(payload)
  });

export const deleteTask = (token, id) =>
  apiFetch(`/api/tasks/${id}`, { method: "DELETE", token });






