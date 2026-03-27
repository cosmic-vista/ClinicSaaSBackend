import express from "express";
import { projectAuth } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";
import {
    upload,
    uploadReport,
    getPatientReports,
    getReportById,
    deleteReport,
    getDoctorPatientReports,
} from "../controllers/report.controller.js";

const router = express.Router();

// POST /api/reports/upload — patient only
router.post(
    "/upload",
    projectAuth,
    authorize("patient"),
    upload.single("report"),
    uploadReport
);

// GET /api/reports/patient — patient own reports
router.get("/patient", projectAuth, authorize("patient"), getPatientReports);

// GET /api/reports/doctor/:patientId — doctor viewing a patient's reports
router.get(
    "/doctor/:patientId",
    projectAuth,
    authorize("doctor"),
    getDoctorPatientReports
);

// GET /api/reports/:id — get a single report (must come after /patient & /doctor routes)
router.get("/:id", projectAuth, authorize("patient"), getReportById);

// DELETE /api/reports/:id — patient can delete own report
router.delete("/:id", projectAuth, authorize("patient"), deleteReport);

export default router;
