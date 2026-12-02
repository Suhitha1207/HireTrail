import { STATUSES } from "./statuses.js";
import StatusSelect from "./StatusSelect.jsx";
import { formatDate } from "./formatDate.js";

export default function JobBoard({ jobs, onEdit, onStatusChange, onDelete }) {
  return (
    <div className="board">
      {STATUSES.map((status) => {
        const columnJobs = jobs.filter((job) => job.status === status);
        return (
          <section className={"column status-" + status.toLowerCase()} key={status}>
            <h3>
              {status} <span>{columnJobs.length}</span>
            </h3>
            {columnJobs.map((job) => (
              <div className="card" key={job.id}>
                <strong>
                  {job.link ? (
                    <a href={job.link} target="_blank" rel="noreferrer">{job.company} ↗</a>
                  ) : (
                    job.company
                  )}
                </strong>
                <div>{job.role}</div>
                <div className="date">{formatDate(job.applied_on)}</div>
                <div className="card-footer">
                  <StatusSelect job={job} onStatusChange={onStatusChange} />
                  <span className="actions">
                    <button className="link" onClick={() => onEdit(job)}>Edit</button>
                    <button className="link danger" onClick={() => onDelete(job)}>Delete</button>
                  </span>
                </div>
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}
