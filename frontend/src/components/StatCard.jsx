import { TrendingUp } from "lucide-react";

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = "blue",
}) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>

        <div className={`stat-icon ${color}`}>{Icon && <Icon size={19} />}</div>
      </div>

      <h2>{value}</h2>

      <div className="stat-subtitle">
        <TrendingUp size={14} />
        <span>{subtitle}</span>
      </div>
    </div>
  );
}
