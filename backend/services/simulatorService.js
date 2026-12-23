
export const simulateRepayment = (profile, repaymentAmount) => {
  const balance = Number(profile.outstanding_balance);
  const creditLimit = Number(profile.total_credit_limit);

  if (!Number.isFinite(balance) || balance < 0) {
    throw new Error("Invalid outstanding balance");
  }

  if (!Number.isFinite(creditLimit) || creditLimit <= 0) {
    throw new Error("Invalid credit limit");
  }

  if (
    !Number.isFinite(repaymentAmount) ||
    repaymentAmount <= 0 ||
    repaymentAmount > balance
  ) {
    throw new Error("Invalid repayment amount");
  }

  const newBalance = balance - repaymentAmount;

  const currentUtilisation = (balance / creditLimit) * 100;
  const newUtilisation = (newBalance / creditLimit) * 100;

  return {
    currentBalance: balance,
    repaymentAmount,
    remainingBalance: Number(newBalance.toFixed(2)),

    currentUtilisation: Number(currentUtilisation.toFixed(2)),
    newUtilisation: Number(newUtilisation.toFixed(2)),

    balanceReductionPercentage:
      balance > 0
        ? Number(((repaymentAmount / balance) * 100).toFixed(2))
        : 0,

    message:
      "This is a hypothetical repayment scenario. It does not predict an exact future credit score.",
  };
};
