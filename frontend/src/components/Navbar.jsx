import { Bell, ShieldCheck } from "lucide-react";
import { useLocation } from "react-router-dom";

const pageNames = {
  "/": "Overview",
  "/profile": "Credit Profile",
  "/simulator": "Repayment Simulator",
  "/loan-calculator": "Loan Affordability",
  "/assistant": "Credit Assistant",
};

export default function Navbar() {
  const location = useLocation();
  const title = pageNames[location.pathname] || "Overview";

  return (
    <header className="topbar">
      <div>
        <div className="breadcrumb">WORKSPACE / {title.toUpperCase()}</div>
        <h2>{title}</h2>
      </div>

      <div className="topbar-right">
        <div className="secure-label">
          <ShieldCheck size={15} />
          <span>Personal workspace</span>
        </div>

        <div className="notification-icon">
          <Bell size={19} />
        </div>

        <div className="avatar">U</div>
      </div>
    </header>
  );
}
