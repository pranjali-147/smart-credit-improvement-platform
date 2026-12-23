
export const calculateLoanAffordability = (
    profile,
    loanAmount,
    annualInterestRate,
    tenureMonths
) => {

    const income = Number(profile.monthly_income);
    const existingEMI = Number(profile.existing_emi || 0);

    // Validate inputs
    if (!Number.isFinite(income) || income <= 0) {
        throw new Error("Monthly income must be greater than zero.");
    }

    if (!Number.isFinite(existingEMI) || existingEMI < 0) {
        throw new Error("Existing EMI must be a non-negative number.");
    }

    if (!Number.isFinite(loanAmount) || loanAmount <= 0) {
        throw new Error("Loan amount must be greater than zero.");
    }

    if (
        !Number.isFinite(annualInterestRate) ||
        annualInterestRate < 0 ||
        annualInterestRate > 100
    ) {
        throw new Error("Interest rate must be between 0 and 100.");
    }

    if (
        !Number.isInteger(tenureMonths) ||
        tenureMonths <= 0 ||
        tenureMonths > 600
    ) {
        throw new Error("Tenure must be between 1 and 600 months.");
    }

    // Convert annual interest rate into monthly interest rate
    const monthlyRate = annualInterestRate / (12 * 100);

    let newEMI;

    // EMI calculation
    if (monthlyRate === 0) {
        newEMI = loanAmount / tenureMonths;
    } else {
        const factor = Math.pow(1 + monthlyRate, tenureMonths);

        newEMI =
            (loanAmount * monthlyRate * factor) /
            (factor - 1);
    }

    // Total monthly debt commitments
    const totalMonthlyEMI = existingEMI + newEMI;

    // Debt-to-income ratio
    const dti = (totalMonthlyEMI / income) * 100;

    // Total repayment and interest
    const totalPayment = newEMI * tenureMonths;
    const totalInterest = totalPayment - loanAmount;

    // Illustrative affordability assessment
    let assessment;

    if (dti <= 30) {
        assessment = "Lower estimated debt burden";
    } else if (dti <= 40) {
        assessment = "Moderate estimated debt burden";
    } else {
        assessment = "High estimated debt burden";
    }

    return {
        loanAmount,
        annualInterestRate,
        tenureMonths,

        proposedEMI: Number(newEMI.toFixed(2)),
        existingEMI,

        totalMonthlyEMI: Number(totalMonthlyEMI.toFixed(2)),

        debtToIncomeRatio: Number(dti.toFixed(2)),

        totalPayment: Number(totalPayment.toFixed(2)),
        totalInterest: Number(totalInterest.toFixed(2)),

        remainingMonthlyIncome: Number(
            (income - totalMonthlyEMI).toFixed(2)
        ),

        assessment,

        message:
            "This is an illustrative affordability estimate, not a loan approval or credit score prediction."
    };
};
