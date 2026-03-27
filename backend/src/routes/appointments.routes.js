import express from "express";
import {
    bookAppointment,
    updateAppointmentStatus,
    getPatientAppointments,
    getDoctorAppointments,
    getBookedSlots,
} from "../controllers/appointments.controller.js";
import { projectAuth } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";
import { bookAppointmentValidators } from "../middlewares/validators/appointment.validators.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = express.Router();

// Book an appointment — patient only
router.post(
    "/book",
    projectAuth,
    authorize("patient"),
    bookAppointmentValidators,
    validate,
    bookAppointment
);

// Get booked slots for a specific doctor and date
router.get("/booked", projectAuth, getBookedSlots);

// Update appointment status — doctor or admin
router.patch(
    "/status/:appointmentId",
    projectAuth,
    authorize("doctor", "admin"),
    updateAppointmentStatus
);

// Get logged-in patient's appointments
router.get("/patient", projectAuth, authorize("patient"), getPatientAppointments);

// Get logged-in doctor's appointments
router.get("/doctor", projectAuth, authorize("doctor"), getDoctorAppointments);

export default router;