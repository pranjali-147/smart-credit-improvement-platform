import { useEffect, useState } from "react";
import { Calculator, ArrowRight, RotateCcw } from "lucide-react";

import API from "../services/api";
import Loader from "../components/Loader";

export default function Simulator() {
  const [profiles, setProfiles] = useState([]);
  const [profileId, setProfileId] = useState("");
  const [repaymentAmount, setRepaymentAmount] = useState("");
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

  const selectedProfile = profiles.find(
    (profile) => String(profile.id) === profileId,
  );

  const simulate = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!profileId) {
      setError("Please select a credit profile.");
      return;
    }

    const amount = Number(repaymentAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid repayment amount greater than zero.");
      return;
    }

    if (amount > Number(selectedProfile?.outstanding_balance)) {
      setError("Repayment cannot exceed the outstanding balance.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await API.post(`/credit/${profileId}/simulate`, {
        repaymentAmount: Number(repaymentAmount),
      });

      setResult(response.data.simulation);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to run the repayment simulation.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setResult(null);
    setRepaymentAmount("");
    setError("");
  };

  if (loading) return <Loader />;

  return (
    <div className="page-stack narrow-page">
      <div className="page-intro">
        <div className="eyebrow">PLAN BEFORE YOU PAY</div>
        <h1>Repayment Simulator</h1>
        <p>
          Explore how a hypothetical repayment could change your outstanding
          balance and credit utilisation.
        </p>
      </div>

      <div className="info-banner">
        <Calculator size={19} />
        <p>
          This is a simulation only. It does not make a payment or update your
          saved financial profile.
        </p>
      </div>

      <form className="panel calculator-panel" onSubmit={simulate}>
        <div className="form-field">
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

        {selectedProfile && (
          <div className="simulator-balance">
            <div>
              <span>Current outstanding balance</span>
              <strong>
                ₹
                {Number(selectedProfile.outstanding_balance).toLocaleString(
                  "en-IN",
                )}
              </strong>
            </div>
            <div>
              <span>Total credit limit</span>
              <strong>
                ₹
                {Number(selectedProfile.total_credit_limit).toLocaleString(
                  "en-IN",
                )}
              </strong>
            </div>
          </div>
        )}

        <div className="form-field">
          <label>Hypothetical Repayment Amount (₹)</label>
          <input
            type="number"
            min="1"
            max={selectedProfile?.outstanding_balance || undefined}
            value={repaymentAmount}
            onChange={(e) => setRepaymentAmount(e.target.value)}
            placeholder="Enter an amount, e.g. 10000"
            required
          />
        </div>

        {error && <div className="form-error">{error}</div>}

        <div className="form-actions">
          <button type="button" className="secondary-button" onClick={reset}>
            <RotateCcw size={16} /> Reset
          </button>
          <button
            type="submit"
            className="primary-button"
            disabled={submitting || !profiles.length}
          >
            {submitting ? "Calculating..." : "Run Simulation"}
            <ArrowRight size={17} />
          </button>
        </div>
      </form>

      {result && (
        <section className="panel result-panel">
          <div className="panel-heading">
            <div>
              <div className="eyebrow">SIMULATION RESULT</div>
              <h3>Your hypothetical outcome</h3>
            </div>
            <span className="result-tag">Not a score prediction</span>
          </div>

          <div className="result-grid">
            <div className="result-metric">
              <span>Current Balance</span>
              <strong>₹{result.currentBalance.toLocaleString("en-IN")}</strong>
            </div>
            <div className="result-metric">
              <span>Repayment Amount</span>
              <strong>₹{result.repaymentAmount.toLocaleString("en-IN")}</strong>
            </div>
            <div className="result-metric highlight-metric">
              <span>Remaining Balance</span>
              <strong>
                ₹{result.remainingBalance.toLocaleString("en-IN")}
              </strong>
            </div>
          </div>

          <div className="comparison-row">
            <div>
              <span>Current utilisation</span>
              <strong>{result.currentUtilisation}%</strong>
            </div>
            <ArrowRight size={20} />
            <div>
              <span>Simulated utilisation</span>
              <strong className="positive-value">
                {result.newUtilisation}%
              </strong>
            </div>
          </div>

          <div className="utilisation-track">
            <div
              className="utilisation-fill"
              style={{ width: `${Math.min(result.currentUtilisation, 100)}%` }}
            ></div>
          </div>

          <p className="muted-note">{result.message}</p>
        </section>
      )}

      {!profiles.length && (
        <div className="empty-message">
          No credit profiles found. Create a profile before using the simulator.
        </div>
      )}
    </div>
  );
}
