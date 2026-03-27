import express from "express";
import {
  createDoctorProfile,
  getApprovedDoctors,
  approveDoctor,
} from "../controllers/doctor.controller.js";
import { projectAuth } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";
import { doctorProfileValidators } from "../middlewares/validators/doctor.validators.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = express.Router();

router.post(
  "/profile",
  projectAuth,
  authorize("doctor"),
  doctorProfileValidators,
  validate,
  createDoctorProfile
);

// Both routes return approved doctors (frontend may call either)
router.get("/", getApprovedDoctors);
router.get("/approved", getApprovedDoctors);
router.patch("/approve/:id", projectAuth, authorize("admin"), approveDoctor);

export default router;
