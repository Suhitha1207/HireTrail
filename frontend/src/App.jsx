import { useEffect, useState } from "react";
import * as api from "./api.js";
import StatsBar from "./StatsBar.jsx";
import JobForm from "./JobForm.jsx";
import JobTable from "./JobTable.jsx";
import JobBoard from "./JobBoard.jsx";
import { STATUSES } from "./statuses.js";

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState(null);
  const [editingJob, setEditingJob] = useState(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("list");
  const [error, setError] = useState("");

  async function loadData() {
    try {
      setJobs(await api.getJobs());
      setStats(await api.getStats());
      setError("");
    } catch (err) {
      setError("Could not load your applications. Please refresh the page.");
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSave(jobData) {
    try {
      if (editingJob) {
        await api.updateJob(editingJob.id, jobData);
        setEditingJob(null);
      } else {
        await api.addJob(jobData);
      }
      await loadData();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  function handleEdit(job) {
    setEditingJob(job);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleStatusChange(job, newStatus) {
    try {
      await api.updateJob(job.id, { status: newStatus });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(job) {
    if (!window.confirm(`Delete ${job.role} at ${job.company}?`)) return;
    try {
      await api.deleteJob(job.id);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  // the board has a column per status, so it only uses the search box
  const searchText = search.trim().toLowerCase();
  const visibleJobs = jobs.filter((job) => {
    const matchesSearch =
      job.company.toLowerCase().includes(searchText) ||
      job.role.toLowerCase().includes(searchText);
    const matchesStatus = view === "board" || !statusFilter || job.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  function renderJobs() {
    if (jobs.length === 0) {
      return <p className="empty">No applications yet. Add one above.</p>;
    }
    const props = {
      jobs: visibleJobs,
      onEdit: handleEdit,
      onStatusChange: handleStatusChange,
      onDelete: handleDelete,
    };
    if (view === "board") {
      return <JobBoard {...props} />;
    }
    if (visibleJobs.length === 0) {
      return <p className="empty">No applications match your filters.</p>;
    }
    return <JobTable {...props} />;
  }

  return (
    <main>
      <h1>
        HireTrail <small>Track job applications from Applied to Offer</small>
      </h1>
      {error && <p className="error">{error}</p>}

      {stats && <StatsBar stats={stats} />}

      <JobForm
        key={editingJob ? editingJob.id : "new"}
        job={editingJob}
        onSave={handleSave}
        onCancel={() => setEditingJob(null)}
      />

      <div className="toolbar">
        <h2>Applications</h2>
        <div className="filters">
          <input
            type="search"
            placeholder="Search company or role"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {view === "list" && (
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          )}
          <div className="toggle">
            <button className={view === "list" ? "active" : ""} onClick={() => setView("list")}>
              List
            </button>
            <button className={view === "board" ? "active" : ""} onClick={() => setView("board")}>
              Board
            </button>
          </div>
        </div>
      </div>

      {renderJobs()}
    </main>
  );
}
