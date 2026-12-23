import db from "../config/db.js";

const createCreditProfileTable = () => {
  db.exec(`
        CREATE TABLE IF NOT EXISTS credit_profiles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            monthly_income REAL NOT NULL,
            total_credit_limit REAL NOT NULL,
            outstanding_balance REAL NOT NULL,
            existing_emi REAL DEFAULT 0,
            overdue_amount REAL DEFAULT 0,
            missed_payments INTEGER DEFAULT 0,
            recent_enquiries INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

  console.log("Credit profiles table created successfully!");
};

export default createCreditProfileTable;
