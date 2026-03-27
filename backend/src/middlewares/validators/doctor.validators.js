import { body } from "express-validator";

export const doctorProfileValidators = [
    body("specialization").trim().notEmpty().withMessage("Specialization is required"),
    body("experience")
        .isFloat({ min: 0 })
        .withMessage("Experience must be a non-negative number"),
    body("consultationFee")
        .isFloat({ min: 0 })
        .withMessage("Consultation fee must be a non-negative number"),
    body("availability")
        .optional()
        .isArray()
        .withMessage("Availability must be an array"),
];
