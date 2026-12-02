async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (response.status === 204) return null;

  // error pages (e.g. while the server is starting) aren't JSON
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }
  return data;
}

export function getJobs() {
  return request("/api/jobs");
}

export function getStats() {
  return request("/api/stats");
}

export function addJob(job) {
  return request("/api/jobs", { method: "POST", body: JSON.stringify(job) });
}

export function updateJob(id, changes) {
  return request(`/api/jobs/${id}`, { method: "PUT", body: JSON.stringify(changes) });
}

export function deleteJob(id) {
  return request(`/api/jobs/${id}`, { method: "DELETE" });
}
