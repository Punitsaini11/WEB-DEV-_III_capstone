const BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

// Small Fetch API wrapper: adds JWT, parses JSON, throws readable errors.
export async function api(path, { method = "GET", body, token } = {}) {
  const t = token ?? localStorage.getItem("pawhome_token");
  const res = await fetch(`${BASE_URL}/api${path}`, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(t ? { Authorization: `Bearer ${t}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}
