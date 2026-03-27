import { body } from "express-validator";

export const bookAppointmentValidators = [
    body("doctorId").notEmpty().withMessage("Doctor ID is required").isMongoId().withMessage("Invalid Doctor ID"),
    body("date")
        .notEmpty()
        .withMessage("Date is required")
        .isISO8601()
        .withMessage("Date must be a valid ISO date")
        .custom((value) => {
            if (new Date(value) < new Date()) {
                throw new Error("Appointment date cannot be in the past");
            }
            return true;
        }),
    body("timeSlot").trim().notEmpty().withMessage("Time slot is required"),
];
