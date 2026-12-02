// The main component. It holds the data (state) and passes it down
// to the smaller components as "props".
import { useEffect, useState } from "react";
import * as api from "./api.js";
import StatsBar from "./StatsBar.jsx";
import JobForm from "./JobForm.jsx";
import JobTable from "./JobTable.jsx";
import { STATUSES } from "./statuses.js";

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState(null);
  const [editingJob, setEditingJob] = useState(null); // the job being edited, or null
  const [filter, setFilter] = useState(""); // "" means show all
  const [error, setError] = useState("");

  // Load jobs and stats from Flask. Called on start and after every change.
  async function loadData() {
    try {
      setJobs(await api.getJobs());
      setStats(await api.getStats());
      setError("");
    } catch (err) {
      setError("Could not reach the server. Is Flask running?");
    }
  }

  // useEffect with [] runs once, when the page first opens.
  useEffect(() => {
    loadData();
  }, []);

  // Called by JobForm when the form is submitted.
  async function handleSave(jobData) {
    try {
      if (editingJob) {
        await api.updateJob(editingJob.id, jobData);
        setEditingJob(null);
      } else {
        await api.addJob(jobData);
      }
      await loadData();
      return true; // tells the form it can clear itself
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function handleStatusChange(job, newStatus) {
    await api.updateJob(job.id, { status: newStatus });
    await loadData();
  }

  async function handleDelete(job) {
    if (!window.confirm(`Delete ${job.role} at ${job.company}?`)) return;
    await api.deleteJob(job.id);
    await loadData();
  }

  // Only show the jobs that match the filter.
  const visibleJobs = filter ? jobs.filter((job) => job.status === filter) : jobs;

  return (
    <main>
      <h1>Job Tracker</h1>
      {error && <p className="error">{error}</p>}

      {stats && <StatsBar stats={stats} />}

      <JobForm
        key={editingJob ? editingJob.id : "new"} // fresh form when switching jobs
        job={editingJob}
        onSave={handleSave}
        onCancel={() => setEditingJob(null)}
      />

      <div className="toolbar">
        <h2>Applications</h2>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      <JobTable
        jobs={visibleJobs}
        onEdit={setEditingJob}
        onStatusChange={handleStatusChange}
        onDelete={handleDelete}
      />
    </main>
  );
}
