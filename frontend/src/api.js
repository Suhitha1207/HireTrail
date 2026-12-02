// All calls to the Flask API live in this one file.
// Each function sends a request and returns the JSON answer.

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (response.status === 204) return null; // delete: nothing to read
  const data = await response.json();
  if (!response.ok) {
    // Flask sends {"error": "..."} when something is wrong.
    throw new Error(data.error || "Something went wrong");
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
