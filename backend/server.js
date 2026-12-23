import express from "express";
import db from "./config/db.js";
import cors from "cors";
import createCreditProfileTable from "./models/CreditProfile.js";
import creditRoutes from "./routes/creditRoutes.js";

const app = express();

const PORT = 5000;

app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);
app.use(express.json());

createCreditProfileTable();

app.use("/api/credit", creditRoutes);

app.get("/", (req, res) => {
  res.send("Smart Credit Improvement Platform Backend is running!");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
