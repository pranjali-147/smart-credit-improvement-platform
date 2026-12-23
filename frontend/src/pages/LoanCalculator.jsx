import { useEffect, useState } from "react";
import { Calculator, ArrowRight } from "lucide-react";

import API from "../services/api";
import Loader from "../components/Loader";

export default function LoanCalculator() {
  const [profiles, setProfiles] = useState([]);
  const [profileId, setProfileId] = useState("");
  const [loanAmount, setLoanAmount] = useState("200000");
  const [annualInterestRate, setAnnualInterestRate] = useState("12");
  const [tenureMonths, setTenureMonths] = useState("24");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        const response = await API.get("/credit");
        setProfiles(response.data);

        if (response.data.length) {
          setProfileId(String(response.data[0].id));
        }
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load profiles.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfiles();
  }, []);

  const calculate = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!profileId) {
      setError("Please create a credit profile first.");
      return;
    }

    const amount = Number(loanAmount);
    const rate = Number(annualInterestRate);
    const tenure = Number(tenureMonths);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid loan amount greater than zero.");
      return;
    }

    if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
      setError("Interest rate must be between 0 and 100.");
      return;
    }

    if (!Number.isInteger(tenure) || tenure < 1 || tenure > 600) {
      setError("Loan tenure must be between 1 and 600 whole months.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await API.post(
        `/credit/${profileId}/loan-affordability`,
        {
          loanAmount: amount,
          annualInterestRate: rate,
          tenureMonths: tenure,
        },
      );

      setResult(response.data.loanAffordability);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to calculate loan affordability.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const currency = (value) =>
    `₹${Number(value).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  if (loading) return <Loader />;

  return (
    <div className="page-stack narrow-page">
      <div className="page-intro">
        <div className="eyebrow">BORROW WITH CLARITY</div>
        <h1>Loan Affordability</h1>
        <p>
          Estimate your monthly EMI and understand how a new loan could affect
          your monthly debt commitments.
        </p>
      </div>

      <div className="info-banner">
        <Calculator size={19} />
        <p>
          This is an illustrative calculation, not a loan approval or a credit
          score prediction.
        </p>
      </div>

      <form className="panel form-panel" onSubmit={calculate}>
        <div className="form-grid">
          <div className="form-field full-field">
            <label>Select Credit Profile</label>
            <select
              value={profileId}
              onChange={(e) => {
                setProfileId(e.target.value);
                setResult(null);
              }}
              required
            >
              {profiles.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  Profile #{profile.id} — Income ₹
                  {Number(profile.monthly_income).toLocaleString("en-IN")}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>Loan Amount (₹)</label>
            <input
              type="number"
              min="1"
              value={loanAmount}
              onChange={(e) => setLoanAmount(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label>Annual Interest Rate (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={annualInterestRate}
              onChange={(e) => setAnnualInterestRate(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label>Loan Tenure (Months)</label>
            <input
              type="number"
              min="1"
              step="1"
              value={tenureMonths}
              onChange={(e) => setTenureMonths(e.target.value)}
              required
            />
          </div>
        </div>

        {error && <div className="form-error">{error}</div>}

        <div className="form-actions">
          <span className="muted-note">
            Based on your saved financial profile
          </span>
          <button
            type="submit"
            className="primary-button"
            disabled={submitting || !profiles.length}
          >
            {submitting ? "Calculating..." : "Calculate EMI"}
            <ArrowRight size={17} />
          </button>
        </div>
      </form>

      {result && (
        <section className="panel result-panel">
          <div className="panel-heading">
            <div>
              <div className="eyebrow">YOUR ESTIMATE</div>
              <h3>Loan affordability results</h3>
            </div>
          </div>

          <div className="emi-highlight">
            <span>Estimated monthly EMI</span>
            <strong>{currency(result.proposedEMI)}</strong>
          </div>

          <div className="result-grid">
            <div className="result-metric">
              <span>Existing EMI</span>
              <strong>{currency(result.existingEMI)}</strong>
            </div>
            <div className="result-metric">
              <span>Total Monthly EMI</span>
              <strong>{currency(result.totalMonthlyEMI)}</strong>
            </div>
            <div className="result-metric">
              <span>Debt-to-Income Ratio</span>
              <strong>{result.debtToIncomeRatio}%</strong>
            </div>
            <div className="result-metric">
              <span>Remaining Monthly Income</span>
              <strong>{currency(result.remainingMonthlyIncome)}</strong>
            </div>
            <div className="result-metric">
              <span>Total Interest</span>
              <strong>{currency(result.totalInterest)}</strong>
            </div>
            <div className="result-metric">
              <span>Total Payment</span>
              <strong>{currency(result.totalPayment)}</strong>
            </div>
          </div>

          <div className="assessment-box">
            <span>Estimated debt burden</span>
            <strong>{result.assessment}</strong>
          </div>

          <p className="muted-note">{result.message}</p>
        </section>
      )}

      {!profiles.length && (
        <div className="empty-message">
          No credit profiles found. Create a profile before calculating loan
          affordability.
        </div>
      )}
    </div>
  );
}
