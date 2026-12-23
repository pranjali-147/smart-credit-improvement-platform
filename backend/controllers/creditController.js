import db from "../config/db.js";

import { analyzeCreditProfile } from "../services/analysisService.js";
import { simulateRepayment } from "../services/simulatorService.js";
import { calculateLoanAffordability } from "../services/loanService.js";
import { generateCreditAssistantResponse } from "../services/geminiService.js";

// Helper: Find a credit profile using its ID
const findProfile = (id) => {
  return db.prepare("SELECT * FROM credit_profiles WHERE id = ?").get(id);
};

// Helper: Validate a non-negative numeric value
const isValidNonNegativeNumber = (value) => {
  return (
    value !== null &&
    value !== undefined &&
    value !== "" &&
    Number.isFinite(Number(value)) &&
    Number(value) >= 0
  );
};

// Helper: Validate a positive numeric value
const isValidPositiveNumber = (value) => {
  return isValidNonNegativeNumber(value) && Number(value) > 0;
};

// 1. Add Credit Profile
export const addCreditProfile = (req, res) => {
  try {
    const {
      monthly_income,
      total_credit_limit,
      outstanding_balance,
      existing_emi = 0,
      overdue_amount = 0,
      missed_payments = 0,
      recent_enquiries = 0,
    } = req.body || {};

    // Required fields
    if (
      !isValidPositiveNumber(monthly_income) ||
      !isValidPositiveNumber(total_credit_limit) ||
      !isValidNonNegativeNumber(outstanding_balance)
    ) {
      return res.status(400).json({
        message:
          "Enter valid monthly income, credit limit and outstanding balance.",
      });
    }

    // Optional financial fields
    if (
      !isValidNonNegativeNumber(existing_emi) ||
      !isValidNonNegativeNumber(overdue_amount)
    ) {
      return res.status(400).json({
        message: "EMI and overdue amount must be non-negative numbers.",
      });
    }

    // Count fields must be non-negative integers
    if (
      !Number.isInteger(Number(missed_payments)) ||
      Number(missed_payments) < 0 ||
      !Number.isInteger(Number(recent_enquiries)) ||
      Number(recent_enquiries) < 0
    ) {
      return res.status(400).json({
        message:
          "Missed payments and recent enquiries must be non-negative whole numbers.",
      });
    }
    if (Number(outstanding_balance) > Number(total_credit_limit)) {
      return res.status(400).json({
        message: "Outstanding balance cannot exceed total credit limit",
      });
    }

    const stmt = db.prepare(`
            INSERT INTO credit_profiles (
                monthly_income,
                total_credit_limit,
                outstanding_balance,
                existing_emi,
                overdue_amount,
                missed_payments,
                recent_enquiries
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `);

    const result = stmt.run(
      Number(monthly_income),
      Number(total_credit_limit),
      Number(outstanding_balance),
      Number(existing_emi),
      Number(overdue_amount),
      Number(missed_payments),
      Number(recent_enquiries),
    );

    res.status(201).json({
      message: "Credit profile saved successfully!",
      id: result.lastInsertRowid,
    });
  } catch (error) {
    console.error("Add Credit Profile Error:", error);
    res.status(500).json({
      message: "Unable to save credit profile.",
    });
  }
};

// 2. Get All Credit Profiles
export const getCreditProfiles = (req, res) => {
  try {
    const profiles = db
      .prepare("SELECT * FROM credit_profiles ORDER BY id DESC")
      .all();

    res.json(profiles);
  } catch (error) {
    console.error("Get Credit Profiles Error:", error);
    res.status(500).json({
      message: "Unable to retrieve credit profiles.",
    });
  }
};

// 3. Credit Profile Analysis
export const getCreditAnalysis = (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid credit profile ID",
      });
    }

    const profile = findProfile(id);

    if (!profile) {
      return res.status(404).json({
        message: "Credit profile not found",
      });
    }

    const analysis = analyzeCreditProfile(profile);

    res.json({
      profileId: id,
      analysis,
    });
  } catch (error) {
    console.error("Credit Analysis Error:", error);
    res.status(500).json({
      message: "Unable to analyse credit profile.",
    });
  }
};

// 4. Repayment Simulator
export const runRepaymentSimulation = (req, res) => {
  try {
    const id = Number(req.params.id);
    const repaymentAmount = Number(req.body?.repaymentAmount);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid credit profile ID",
      });
    }

    if (!isValidPositiveNumber(req.body?.repaymentAmount)) {
      return res.status(400).json({
        message: "Enter a valid repayment amount greater than zero.",
      });
    }

    const profile = findProfile(id);

    if (!profile) {
      return res.status(404).json({
        message: "Credit profile not found",
      });
    }

    if (repaymentAmount > Number(profile.outstanding_balance)) {
      return res.status(400).json({
        message: "Repayment amount cannot exceed outstanding balance.",
      });
    }

    const result = simulateRepayment(profile, repaymentAmount);

    res.json({
      profileId: id,
      simulation: result,
    });
  } catch (error) {
    console.error("Repayment Simulation Error:", error);
    res.status(500).json({
      message: "Unable to run repayment simulation.",
    });
  }
};

// 5. Loan Affordability Calculator
export const getLoanAffordability = (req, res) => {
  try {
    const id = Number(req.params.id);

    const loanAmount = Number(req.body?.loanAmount);
    const annualInterestRate = Number(req.body?.annualInterestRate);
    const tenureMonths = Number(req.body?.tenureMonths);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid credit profile ID",
      });
    }

    if (!isValidPositiveNumber(req.body?.loanAmount)) {
      return res.status(400).json({
        message: "Enter a valid loan amount greater than zero.",
      });
    }

    if (
      !isValidNonNegativeNumber(req.body?.annualInterestRate) ||
      annualInterestRate > 100
    ) {
      return res.status(400).json({
        message: "Enter a valid annual interest rate between 0 and 100.",
      });
    }

    if (
      !Number.isInteger(tenureMonths) ||
      tenureMonths <= 0 ||
      tenureMonths > 600
    ) {
      return res.status(400).json({
        message: "Loan tenure must be between 1 and 600 months.",
      });
    }

    const profile = findProfile(id);

    if (!profile) {
      return res.status(404).json({
        message: "Credit profile not found",
      });
    }

    if (Number(profile.monthly_income) <= 0) {
      return res.status(400).json({
        message: "A valid monthly income is required.",
      });
    }

    const result = calculateLoanAffordability(
      profile,
      loanAmount,
      annualInterestRate,
      tenureMonths,
    );

    res.json({
      profileId: id,
      loanAffordability: result,
    });
  } catch (error) {
    console.error("Loan Affordability Error:", error);
    res.status(500).json({
      message: "Unable to calculate loan affordability.",
    });
  }
};

// 6. Gemini-powered Credit Assistant
export const chatWithCreditAssistant = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const userMessage = req.body?.message;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid credit profile ID",
      });
    }

    if (typeof userMessage !== "string" || userMessage.trim().length === 0) {
      return res.status(400).json({
        message: "Please enter a message.",
      });
    }

    if (userMessage.trim().length > 2000) {
      return res.status(400).json({
        message: "Message cannot exceed 2000 characters.",
      });
    }

    const profile = findProfile(id);

    if (!profile) {
      return res.status(404).json({
        message: "Credit profile not found",
      });
    }

    const analysis = analyzeCreditProfile(profile);

    const answer = await generateCreditAssistantResponse(
      profile,
      analysis,
      userMessage.trim(),
    );

    res.json({
      profileId: id,
      question: userMessage.trim(),
      answer,
    });
  } catch (error) {
    console.error("Credit Assistant Error:", error);
    res.status(500).json({
      message: "Unable to generate a response right now.",
    });
  }
};
