// Shows the numbers at the top: total, count per status, response rate.
import { STATUSES } from "./statuses.js";

export default function StatsBar({ stats }) {
  return (
    <section className="stats">
      <div className="stat">
        <span>{stats.total}</span>Total
      </div>
      {STATUSES.map((status) => (
        <div className="stat" key={status}>
          <span>{stats.by_status[status]}</span>
          {status}
        </div>
      ))}
      <div className="stat">
        <span>{stats.response_rate}%</span>Response rate
      </div>
    </section>
  );
}
