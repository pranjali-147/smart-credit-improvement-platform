import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  UserRound,
  Calculator,
  Wallet,
  MessageCircle,
  Activity,
} from "lucide-react";

const navItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Credit Profile", path: "/profile", icon: UserRound },
  { name: "Repayment Simulator", path: "/simulator", icon: Calculator },
  { name: "Loan Calculator", path: "/loan-calculator", icon: Wallet },
  { name: "AI Assistant", path: "/assistant", icon: MessageCircle },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Activity size={22} />
        </div>
        <div>
          <h2>Credify</h2>
          <span>SMART CREDIT PLATFORM</span>
        </div>
      </div>

      <div className="nav-section-label">WORKSPACE</div>

      <nav className="side-nav">
        {navItems.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            <Icon size={19} />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-help-icon">
          <Activity size={18} />
        </div>
        <div>
          <strong>Credit health matters</strong>
          <p>Small steps. Better habits.</p>
        </div>
      </div>
    </aside>
  );
}
