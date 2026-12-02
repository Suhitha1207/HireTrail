import StatusSelect from "./StatusSelect.jsx";
import { formatDate } from "./formatDate.js";

export default function JobTable({ jobs, onEdit, onStatusChange, onDelete }) {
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
                <a href={job.link} target="_blank" rel="noreferrer">{job.company} ↗</a>
              ) : (
                job.company
              )}
            </td>
            <td>{job.role}</td>
            <td className="date">{formatDate(job.applied_on)}</td>
            <td>
              <StatusSelect job={job} onStatusChange={onStatusChange} />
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
