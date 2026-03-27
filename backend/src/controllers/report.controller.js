import multer from "multer";
import path from "path";
import fs from "fs";
import { createRequire } from "module";
import Report from "../models/report.model.js";
import { summarizeReport } from "../services/gemini.service.js";

// pdf-parse v1 is CJS-only; use createRequire to load it in an ESM project
const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

// ───── Multer storage configuration ─────────────────────────────────────────
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = "uploads/";
        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        cb(null, `${unique}${path.extname(file.originalname)}`);
    },
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
        cb(null, true);
    } else {
        cb(new Error("Only PDF files are allowed"), false);
    }
};

export const upload = multer({ storage, fileFilter, limits: { fileSize: 10 * 1024 * 1024 } });

// ───── POST /api/reports/upload ──────────────────────────────────────────────
export const uploadReport = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: "PDF file is required" });
        }

        const fileUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
        const fileName = req.file.originalname;

        // Extract text from PDF
        const dataBuffer = fs.readFileSync(req.file.path);
        let extractedText = "";
        try {
            const pdfData = await pdfParse(dataBuffer);
            extractedText = pdfData.text?.trim() || "";
        } catch (pdfErr) {
            console.error("PDF parse error:", pdfErr.message);
        }

        // Create report document (pending AI)
        const report = await Report.create({
            patient: req.user._id,
            fileName,
            fileUrl,
            extractedText,
            aiStatus: "pending",
        });

        // Run AI summarization synchronously so the client gets it immediately
        let aiSummary = null;
        let aiStatus = "failed";
        try {
            let textForAI = extractedText.trim().slice(0, 4000);

            // If extractedText is empty (e.g. scanned/image PDF), give Gemini a meaningful description
            if (!textForAI || textForAI.length < 20) {
                textForAI = `The patient uploaded a medical PDF report named "${fileName}". ` +
                    `The document could not be parsed as text (it may be a scanned image). ` +
                    `Please provide a general summary structure indicating that the document could not be fully read ` +
                    `and advise the patient to consult a doctor for an accurate review.`;
            }

            aiSummary = await summarizeReport(textForAI);
            if (aiSummary && aiSummary.keyFindings !== "Unable to process report at this time.") {
                aiStatus = "completed";
            }
        } catch (aiError) {
            console.error("AI summarization failed:", aiError.message);
        }

        report.aiSummary = aiSummary;
        report.aiStatus = aiStatus;
        await report.save();

        res.status(201).json({
            success: true,
            message: "Report uploaded and AI analysis complete",
            report,
        });
    } catch (error) {
        next(error);
    }
};

// ───── GET /api/reports/patient ──────────────────────────────────────────────
export const getPatientReports = async (req, res, next) => {
    try {
        const reports = await Report.find({ patient: req.user._id }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, reports });
    } catch (error) {
        next(error);
    }
};

// ───── GET /api/reports/:id ───────────────────────────────────────────────────
export const getReportById = async (req, res, next) => {
    try {
        const report = await Report.findOne({ _id: req.params.id, patient: req.user._id });
        if (!report) {
            return res.status(404).json({ success: false, message: "Report not found" });
        }
        res.status(200).json({ success: true, report });
    } catch (error) {
        next(error);
    }
};

// ───── DELETE /api/reports/:id ────────────────────────────────────────────────
export const deleteReport = async (req, res, next) => {
    try {
        const report = await Report.findOne({ _id: req.params.id, patient: req.user._id });
        if (!report) {
            return res.status(404).json({ success: false, message: "Report not found" });
        }

        // Remove file from disk
        try {
            const filename = report.fileUrl.split("/uploads/")[1];
            if (filename) {
                const filePath = path.join("uploads", filename);
                if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
            }
        } catch (fsErr) {
            console.error("File delete error:", fsErr.message);
        }

        await report.deleteOne();
        res.status(200).json({ success: true, message: "Report deleted" });
    } catch (error) {
        next(error);
    }
};

// ───── GET /api/reports/doctor/:patientId ────────────────────────────────────
export const getDoctorPatientReports = async (req, res, next) => {
    try {
        const { patientId } = req.params;
        const Appointment = (await import("../models/appointment.model.js")).default;
        const Doctor = (await import("../models/doctor.model.js")).default;

        // Verify the doctor has at least one appointment with this patient
        const doctor = await Doctor.findOne({ user: req.user._id });
        if (!doctor) {
            return res.status(404).json({ success: false, message: "Doctor profile not found" });
        }

        const appointment = await Appointment.findOne({
            doctor: doctor._id,
            patient: patientId,
        });

        if (!appointment) {
            return res.status(403).json({
                success: false,
                message: "Access denied: no appointment exists with this patient",
            });
        }

        const reports = await Report.find({ patient: patientId }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, reports });
    } catch (error) {
        next(error);
    }
};
