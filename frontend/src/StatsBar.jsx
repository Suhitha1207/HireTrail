import { STATUSES } from "./statuses.js";

export default function StatsBar({ stats }) {
  return (
    <section className="stats-section">
      <div className="stats">
        <div className="stat">
          <span>{stats.total}</span>Total
        </div>
        {STATUSES.map((status) => (
          <div className={"stat status-" + status.toLowerCase()} key={status}>
            <span>{stats.by_status[status]}</span>
            <i className="dot"></i>
            {status}
          </div>
        ))}
        <div className="stat rate">
          <span>{stats.response_rate}%</span>Response rate
        </div>
      </div>

      {stats.total > 0 && (
        <div className="mix">
          {STATUSES.map((status) => (
            <div
              key={status}
              className={"status-" + status.toLowerCase()}
              style={{ width: (stats.by_status[status] * 100) / stats.total + "%" }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
