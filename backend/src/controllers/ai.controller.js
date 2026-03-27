import { summarizeReport, triageSymptoms } from "../services/gemini.service.js";

// ───── POST /api/ai/summarize-report ─────────────────────────────────────────
export const summarizeReportController = async (req, res, next) => {
    try {
        const { text } = req.body;
        const summary = await summarizeReport(text);
        res.status(200).json({ success: true, summary });
    } catch (error) {
        next(error);
    }
};

// ───── POST /api/ai/triage ────────────────────────────────────────────────────
export const triageController = async (req, res, next) => {
    try {
        const { symptoms } = req.body;
        const result = await triageSymptoms(symptoms);
        res.status(200).json({ success: true, triage: result });
    } catch (error) {
        next(error);
    }
};
