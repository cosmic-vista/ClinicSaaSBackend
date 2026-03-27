import { body } from "express-validator";

export const summarizeReportValidators = [
    body("text")
        .trim()
        .notEmpty()
        .withMessage("Report text is required")
        .isLength({ max: 2000 })
        .withMessage("Text must not exceed 2000 characters"),
];

export const triageValidators = [
    body("symptoms")
        .trim()
        .notEmpty()
        .withMessage("Symptoms are required")
        .isLength({ max: 1000 })
        .withMessage("Symptoms must not exceed 1000 characters"),
];
