
export const analyzeCreditProfile = (profile) => {

    const income = Number(profile.monthly_income);
    const creditLimit = Number(profile.total_credit_limit);
    const balance = Number(profile.outstanding_balance);
    const emi = Number(profile.existing_emi || 0);
    const overdue = Number(profile.overdue_amount || 0);
    const missedPayments = Number(profile.missed_payments || 0);
    const enquiries = Number(profile.recent_enquiries || 0);

    // Validate financial values before calculations
    if (
        !Number.isFinite(income) || income <= 0 ||
        !Number.isFinite(creditLimit) || creditLimit <= 0 ||
        !Number.isFinite(balance) || balance < 0 ||
        !Number.isFinite(emi) || emi < 0 ||
        !Number.isFinite(overdue) || overdue < 0 ||
        !Number.isInteger(missedPayments) || missedPayments < 0 ||
        !Number.isInteger(enquiries) || enquiries < 0
    ) {
        throw new Error("Invalid credit profile data.");
    }

    // Calculate credit utilisation and debt-to-income ratio
    const utilisation = (balance / creditLimit) * 100;
    const dti = (emi / income) * 100;

    const issues = [];
    const recommendations = [];

    // 1. High credit utilisation
    if (utilisation > 30) {
        issues.push("High credit utilisation");

        recommendations.push({
            priority: "High",
            issue: "High credit utilisation",
            action: "Consider reducing outstanding credit card balances gradually, while keeping essential expenses and other repayments affordable."
        });
    }

    // 2. Outstanding overdue amount
    if (overdue > 0) {
        issues.push("Outstanding overdue amount");

        recommendations.push({
            priority: "High",
            issue: "Overdue payments",
            action: "Review your overdue accounts and prioritise bringing them up to date, where affordable."
        });
    }

    // 3. Missed payments
    if (missedPayments > 0) {
        issues.push("Missed payments reported");

        recommendations.push({
            priority: "High",
            issue: "Missed payments",
            action: "Set up payment reminders or automatic payments where possible to help avoid future missed due dates."
        });
    }

    // 4. Recent credit enquiries
    if (enquiries >= 3) {
        issues.push("Multiple recent credit enquiries");

        recommendations.push({
            priority: "Medium",
            issue: "Recent credit enquiries",
            action: "Avoid unnecessary credit applications and apply only when you have a genuine borrowing requirement."
        });
    }

    // 5. Debt-to-income ratio
    if (dti > 40) {
        issues.push("High debt-to-income ratio");

        recommendations.push({
            priority: "Medium",
            issue: "High debt-to-income ratio",
            action: "Review your existing debt commitments and monthly budget before taking on additional borrowing."
        });
    }

    // No major issues identified
    if (issues.length === 0) {
        recommendations.push({
            priority: "Low",
            issue: "No major issues identified",
            action: "Continue making timely repayments and regularly monitor your credit utilisation."
        });
    }

    return {
        creditUtilisation: Number(utilisation.toFixed(2)),
        debtToIncomeRatio: Number(dti.toFixed(2)),
        issues,
        recommendations
    };
};
