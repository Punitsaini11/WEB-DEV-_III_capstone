const cls = { pending: "warn", approved: "ok", rejected: "bad" };
export default function StatusBadge({ status }) {
  return <span className={`badge ${cls[status] || ""}`}>{status}</span>;
}
