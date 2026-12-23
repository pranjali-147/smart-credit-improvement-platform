import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Save, ArrowLeft, Info } from "lucide-react";

import API from "../services/api";

const initialForm = {
  monthly_income: "",
  total_credit_limit: "",
  outstanding_balance: "",
  existing_emi: "0",
  overdue_amount: "0",
  missed_payments: "0",
  recent_enquiries: "0",
};

export default function Profile() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (loading) return;

    const payload = {};

    for (const [key, value] of Object.entries(form)) {
      if (value.trim() === "") {
        setError("Please fill in all fields.");
        return;
      }

      const number = Number(value);

      if (!Number.isFinite(number) || number < 0) {
        setError("Please enter valid non-negative numbers.");
        return;
      }

      payload[key] = number;
    }

    if (payload.monthly_income <= 0) {
      setError("Monthly income must be greater than zero.");
      return;
    }

    if (payload.total_credit_limit <= 0) {
      setError("Total credit limit must be greater than zero.");
      return;
    }

    if (payload.outstanding_balance > payload.total_credit_limit) {
      setError("Outstanding balance cannot exceed the total credit limit.");
      return;
    }

    if (
      !Number.isInteger(payload.missed_payments) ||
      !Number.isInteger(payload.recent_enquiries)
    ) {
      setError("Missed payments and recent enquiries must be whole numbers.");
      return;
    }

    try {
      setLoading(true);

      await API.post("/credit", payload);

      setMessage("Your credit profile has been saved successfully!");

      setTimeout(() => {
        navigate("/");
      }, 900);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save your profile. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-stack narrow-page">
      <div className="page-intro">
        <div className="eyebrow">GET STARTED</div>
        <h1>Your Credit Profile</h1>
        <p>
          Enter your financial details to generate a personalised credit
          analysis.
        </p>
      </div>

      <div className="info-banner">
        <Info size={19} />
        <p>
          Enter accurate information. This prototype uses the details you
          provide and does not retrieve your official bureau report.
        </p>
      </div>

      <form className="panel form-panel" onSubmit={handleSubmit}>
        <div className="form-section">
          <h3>Income & Credit Details</h3>
          <p>Tell us about your income and credit usage.</p>

          <div className="form-grid">
            <div className="form-field">
              <label>Monthly Income (₹) *</label>
              <input
                type="number"
                name="monthly_income"
                min="1"
                value={form.monthly_income}
                onChange={handleChange}
                placeholder="e.g. 50000"
                required
              />
            </div>

            <div className="form-field">
              <label>Total Credit Limit (₹) *</label>
              <input
                type="number"
                name="total_credit_limit"
                min="1"
                value={form.total_credit_limit}
                onChange={handleChange}
                placeholder="e.g. 100000"
                required
              />
            </div>

            <div className="form-field">
              <label>Outstanding Balance (₹) *</label>
              <input
                type="number"
                name="outstanding_balance"
                min="0"
                value={form.outstanding_balance}
                onChange={handleChange}
                placeholder="e.g. 40000"
                required
              />
            </div>

            <div className="form-field">
              <label>Existing Monthly EMI (₹)</label>
              <input
                type="number"
                name="existing_emi"
                min="0"
                value={form.existing_emi}
                onChange={handleChange}
                placeholder="e.g. 8000"
              />
            </div>
          </div>
        </div>

        <div className="form-divider"></div>

        <div className="form-section">
          <h3>Payment History</h3>
          <p>Provide details about overdue payments and recent enquiries.</p>

          <div className="form-grid">
            <div className="form-field">
              <label>Overdue Amount (₹)</label>
              <input
                type="number"
                name="overdue_amount"
                min="0"
                value={form.overdue_amount}
                onChange={handleChange}
                placeholder="e.g. 2000"
              />
            </div>

            <div className="form-field">
              <label>Number of Missed Payments</label>
              <input
                type="number"
                name="missed_payments"
                min="0"
                step="1"
                value={form.missed_payments}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label>Recent Credit Enquiries</label>
              <input
                type="number"
                name="recent_enquiries"
                min="0"
                step="1"
                value={form.recent_enquiries}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        {error && <div className="form-error">{error}</div>}
        {message && <div className="form-success">{message}</div>}

        <div className="form-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() => navigate("/")}
          >
            <ArrowLeft size={16} /> Back
          </button>

          <button type="submit" className="primary-button" disabled={loading}>
            <Save size={17} />
            {loading ? "Saving..." : "Save Credit Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}
