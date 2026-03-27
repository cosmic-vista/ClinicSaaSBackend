import express from "express";
import { projectAuth } from "../middlewares/auth.middleware.js";
import {
    summarizeReportController,
    triageController,
} from "../controllers/ai.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
    summarizeReportValidators,
    triageValidators,
} from "../middlewares/validators/ai.validators.js";

const router = express.Router();

// POST /api/ai/summarize-report
router.post(
    "/summarize-report",
    projectAuth,
    summarizeReportValidators,
    validate,
    summarizeReportController
);

// POST /api/ai/triage
router.post(
    "/triage",
    projectAuth,
    triageValidators,
    validate,
    triageController
);

export default router;
