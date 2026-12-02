import { STATUSES } from "./statuses.js";

export default function StatusSelect({ job, onStatusChange }) {
  return (
    <select
      className={"status-select status-" + job.status.toLowerCase()}
      value={job.status}
      onChange={(e) => onStatusChange(job, e.target.value)}
    >
      {STATUSES.map((s) => (
        <option key={s}>{s}</option>
      ))}
    </select>
  );
}
