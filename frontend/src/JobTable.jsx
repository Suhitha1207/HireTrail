// The table of jobs. It doesn't change any data itself: it calls the
// functions it was given (onEdit, onStatusChange, onDelete) from App.
import { STATUSES } from "./statuses.js";

// "2026-12-02" -> "2 Dec 2026"
function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC", // the date has no time, so don't shift it by time zone
  });
}

export default function JobTable({ jobs, onEdit, onStatusChange, onDelete }) {
  if (jobs.length === 0) {
    return <p className="empty">No applications yet. Add one above.</p>;
  }

  return (
    <table>
      <thead>
        <tr>
          <th>Company</th>
          <th>Role</th>
          <th>Applied</th>
          <th>Status</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {jobs.map((job) => (
          <tr key={job.id}>
            <td>
              {job.link ? (
                <a href={job.link} target="_blank" rel="noreferrer">{job.company}</a>
              ) : (
                job.company
              )}
            </td>
            <td>{job.role}</td>
            <td className="date">{formatDate(job.applied_on)}</td>
            <td>
              <select value={job.status} onChange={(e) => onStatusChange(job, e.target.value)}>
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </td>
            <td className="actions">
              <button className="link" onClick={() => onEdit(job)}>Edit</button>
              <button className="link danger" onClick={() => onDelete(job)}>Delete</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
