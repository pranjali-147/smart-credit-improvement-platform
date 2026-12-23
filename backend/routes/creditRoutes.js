import express from "express";

import {
  addCreditProfile,
  getCreditProfiles,
  getCreditAnalysis,
  runRepaymentSimulation,
  getLoanAffordability,
  chatWithCreditAssistant,
} from "../controllers/creditController.js";

const router = express.Router();

router.post("/", addCreditProfile);
router.get("/", getCreditProfiles);

router.get("/:id/analysis", getCreditAnalysis);

router.post("/:id/simulate", runRepaymentSimulation);

router.post("/:id/loan-affordability", getLoanAffordability);

router.post("/:id/assistant", chatWithCreditAssistant);

export default router;
