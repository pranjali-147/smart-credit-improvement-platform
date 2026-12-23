import { useEffect, useState } from "react";
import {
  Wallet,
  CreditCard,
  Activity,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";

import API from "../services/api";
import StatCard from "../components/StatCard";
import Loader from "../components/Loader";

export default function Dashboard() {
  const [profile, setProfile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await API.get("/credit");
        const profiles = response.data;

        if (!profiles.length) {
          setProfile(null);
          return;
        }

        const latestProfile = profiles[0];
        setProfile(latestProfile);

        const analysisResponse = await API.get(
          `/credit/${latestProfile.id}/analysis`,
        );

        setAnalysis(analysisResponse.data.analysis);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load dashboard. Check whether the backend is running.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  if (loading) return <Loader text="Preparing your credit dashboard..." />;

  if (error) {
    return (
      <div className="error-box">
        <AlertCircle size={20} />
        <p>{error}</p>
        <button
          className="secondary-button"
          onClick={() => window.location.reload()}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <CreditCard size={30} />
        </div>
        <h2>Let's understand your credit health</h2>
        <p>
          Add your financial details to generate your credit analysis,
          recommendations and repayment simulations.
        </p>
        <button className="primary-button" onClick={() => navigate("/profile")}>
          Create Credit Profile <ArrowRight size={17} />
        </button>
      </div>
    );
  }

  const utilisation = analysis?.creditUtilisation ?? 0;
  const dti = analysis?.debtToIncomeRatio ?? 0;

  const chartData = [
    { name: "Used", value: utilisation },
    { name: "Available", value: Math.max(0, 100 - utilisation) },
  ];

  return (
    <div className="page-stack">
      <section className="welcome-section">
        <div>
          <div className="eyebrow">YOUR FINANCIAL SNAPSHOT</div>
          <h1>Understand your credit. Improve with confidence.</h1>
          <p>
            Your credit profile, financial indicators and next steps — all in
            one place.
          </p>
        </div>

        <button className="primary-button" onClick={() => navigate("/profile")}>
          Update Profile <ArrowRight size={17} />
        </button>
      </section>

      <div className="info-banner">
        <Activity size={19} />
        <p>
          Your dashboard uses the financial details you provided. It does not
          display an official CIBIL or bureau credit score.
        </p>
      </div>

      <section className="stats-grid">
        <StatCard
          title="Monthly Income"
          value={formatCurrency(profile.monthly_income)}
          subtitle="Income provided"
          icon={Wallet}
          color="blue"
        />

        <StatCard
          title="Credit Utilisation"
          value={
            analysis?.creditUtilisation == null ? "N/A" : `${utilisation}%`
          }
          subtitle="Outstanding balance / credit limit"
          icon={CreditCard}
          color="purple"
        />

        <StatCard
          title="Debt-to-Income Ratio"
          value={analysis?.debtToIncomeRatio == null ? "N/A" : `${dti}%`}
          subtitle="Existing EMI / monthly income"
          icon={Activity}
          color="green"
        />

        <StatCard
          title="Outstanding Balance"
          value={formatCurrency(profile.outstanding_balance)}
          subtitle="Current reported balance"
          icon={Wallet}
          color="orange"
        />
      </section>

      <section className="dashboard-grid">
        <div className="panel utilisation-panel">
          <div className="panel-heading">
            <div>
              <h3>Credit Utilisation</h3>
              <p>How much of your available credit is being used</p>
            </div>
            <span className="panel-tag">PROFILE ANALYSIS</span>
          </div>

          <div className="chart-area">
            <ResponsiveContainer width="100%" height={230}>
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={95}
                  paddingAngle={3}
                  stroke="none"
                >
                  <Cell fill="#8b7cf6" />
                  <Cell fill="#252b3b" />
                </Pie>
                <Tooltip formatter={(value) => `${value}%`} />
              </PieChart>
            </ResponsiveContainer>

            <div className="chart-center">
              <strong>
                {analysis?.creditUtilisation == null
                  ? "N/A"
                  : `${utilisation}%`}
              </strong>
              <span>Utilisation</span>
            </div>
          </div>

          <div className="chart-legend">
            <span>
              <i className="legend-dot purple-dot"></i> Used credit
            </span>
            <span>
              <i className="legend-dot grey-dot"></i> Available credit
            </span>
          </div>

          <p className="muted-note">
            This indicator describes credit usage; it is not a credit score.
          </p>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Credit Profile Details</h3>
              <p>Your currently saved financial information</p>
            </div>
          </div>

          <div className="detail-list">
            <div>
              <span>Total Credit Limit</span>
              <strong>{formatCurrency(profile.total_credit_limit)}</strong>
            </div>
            <div>
              <span>Outstanding Balance</span>
              <strong>{formatCurrency(profile.outstanding_balance)}</strong>
            </div>
            <div>
              <span>Existing Monthly EMI</span>
              <strong>{formatCurrency(profile.existing_emi)}</strong>
            </div>
            <div>
              <span>Overdue Amount</span>
              <strong>{formatCurrency(profile.overdue_amount)}</strong>
            </div>
            <div>
              <span>Missed Payments</span>
              <strong>{profile.missed_payments}</strong>
            </div>
            <div>
              <span>Recent Enquiries</span>
              <strong>{profile.recent_enquiries}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Areas to Review</h3>
            <p>Issues identified from your submitted financial details</p>
          </div>
          <span className="count-tag">
            {analysis?.issues?.length || 0} identified
          </span>
        </div>

        {analysis?.issues?.length ? (
          <div className="issue-list">
            {analysis.issues.map((issue, index) => (
              <div className="issue-item" key={index}>
                <div className="issue-icon">
                  <AlertCircle size={18} />
                </div>
                <span>{issue}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-message">
            No major issues were identified by the current checks.
          </p>
        )}
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Personalised Recommendations</h3>
            <p>Practical actions based on your current profile</p>
          </div>
          <button
            className="text-button"
            onClick={() => navigate("/assistant")}
          >
            Ask AI Assistant <ArrowRight size={15} />
          </button>
        </div>

        <div className="recommendation-list">
          {analysis?.recommendations?.map((item, index) => (
            <div className="recommendation-item" key={index}>
              <div className="recommendation-number">
                {String(index + 1).padStart(2, "0")}
              </div>
              <div className="recommendation-content">
                <div className="recommendation-title">
                  <strong>{item.issue}</strong>
                  <span className={`priority ${item.priority.toLowerCase()}`}>
                    {item.priority} priority
                  </span>
                </div>
                <p>{item.action}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
