# Smart Credit Improvement Platform

A full-stack web application that helps users understand their credit health, identify areas for improvement, simulate repayments, and make informed borrowing decisions.

## Features

- **Credit Dashboard:** Displays credit utilisation, DTI, outstanding balance, credit health issues and recommendations.
- **Credit Profile Management:** Allows users to create and manage financial profiles.
- **Credit Profile Analysis:** Identifies potential concerns such as high utilisation, overdue amounts, missed payments and frequent credit enquiries.
- **Repayment Simulator:** Simulates repayments and compares outstanding balances and credit utilisation.
- **Loan Affordability Calculator:** Calculates EMI, total interest, repayment amount and DTI.
- **Gemini AI Assistant:** Provides credit-related explanations and personalised guidance using the user's financial profile.

## Tech Stack

- **Frontend:** React.js, JavaScript, CSS
- **Backend:** Node.js, Express.js
- **Database:** SQLite
- **AI Integration:** Google Gemini API
- **Libraries:** Axios, Recharts, Lucide React

## Architecture

The application follows a **Monolithic Three-Tier Architecture** with an **MVC-inspired backend structure**.

- **Presentation Layer:** React.js
- **Application Layer:** Node.js and Express.js, organised using Models, Controllers, Routes and Services.
- **Data Layer:** SQLite

## Installation and Setup

### Backend

```bash
cd backend
npm install
```

Create a `.env` file in the backend folder:

```env
PORT=5000
GEMINI_API_KEY=your_api_key
```

Start the backend:

```bash
npm run dev
```

### Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`

## Application Screenshots

### Dashboard
![Dashboard](./screenshots/dashboard.png)

### Credit Profile
![Credit Profile](./screenshots/credit-profile.png)

### Repayment Simulator
![Repayment Simulator](./screenshots/repayment-simulator.png)

### Loan Affordability Calculator
![Loan Calculator](./screenshots/loan-affordability.png)

### Gemini AI Assistant
![AI Assistant](./screenshots/ai-assistant.png)

## Future Enhancements

- Credit progress tracking.
- Credit report comparison.
- EMI and bill reminders.
- User authentication and multi-user access.
- Integration with authorised credit bureau APIs.

## Disclaimer

The platform provides educational financial insights and hypothetical calculations. It does not calculate official credit bureau scores or guarantee credit score improvement.