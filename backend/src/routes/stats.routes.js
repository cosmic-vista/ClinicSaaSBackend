import express from "express";
import { projectAuth } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";
import { getPatientStats, getDoctorStats, getDoctorPatients, getAdminStats } from "../controllers/stats.controller.js";

const router = express.Router();

router.get("/patient", projectAuth, authorize("patient"), getPatientStats);
router.get("/doctor", projectAuth, authorize("doctor"), getDoctorStats);
router.get("/doctor/patients", projectAuth, authorize("doctor"), getDoctorPatients);
router.get("/admin", projectAuth, authorize("admin"), getAdminStats);

export default router;
