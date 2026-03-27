import Appointment from "../models/appointment.model.js";
import Report from "../models/report.model.js";
import Doctor from "../models/doctor.model.js";
import User from "../models/user.model.js";

export const getAdminStats = async (req, res, next) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalDoctors = await Doctor.countDocuments();
        const pendingDoctors = await Doctor.countDocuments({ isApproved: false });
        const approvedDoctors = await Doctor.countDocuments({ isApproved: true });
        const totalAppointments = await Appointment.countDocuments();
        const totalReports = await Report.countDocuments();

        const recentAppointments = await Appointment.find()
            .sort({ createdAt: -1 })
            .limit(10)
            .populate("patient", "name email")
            .populate({
                path: "doctor",
                populate: { path: "user", select: "name email" },
                select: "user specialization",
            });

        const pendingDoctorList = await Doctor.find({ isApproved: false })
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            stats: {
                totalUsers,
                totalDoctors,
                pendingDoctors,
                approvedDoctors,
                totalAppointments,
                totalReports,
            },
            recentAppointments,
            pendingDoctorList,
        });
    } catch (error) {
        next(error);
    }
};

export const getPatientStats = async (req, res, next) => {
    try {
        const patientId = req.user._id;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const upcoming = await Appointment.countDocuments({
            patient: patientId,
            date: { $gte: today },
            status: { $ne: "cancelled" },
        });

        const totalReports = await Report.countDocuments({ patient: patientId });

        const recentAppointments = await Appointment.find({ patient: patientId })
            .sort({ date: -1 })
            .limit(5)
            .populate({
                path: "doctor",
                populate: { path: "user", select: "name" },
                select: "user specialization consultationFee",
            });

        res.json({
            success: true,
            stats: { upcomingAppointments: upcoming, totalReports },
            recentAppointments,
        });
    } catch (error) {
        next(error);
    }
};

export const getDoctorStats = async (req, res, next) => {
    try {
        const doctor = await Doctor.findOne({ user: req.user._id });
        if (!doctor) {
            return res.json({
                success: true,
                stats: { todayAppointments: 0, pendingReviews: 0, totalPatients: 0 },
                recentAppointments: [],
            });
        }

        const today = new Date();
        const todayStart = new Date(today.setHours(0, 0, 0, 0));
        const todayEnd = new Date(today.setHours(23, 59, 59, 999));

        const todayCount = await Appointment.countDocuments({
            doctor: doctor._id,
            date: { $gte: todayStart, $lte: todayEnd },
        });

        const pendingCount = await Appointment.countDocuments({
            doctor: doctor._id,
            status: "pending",
        });

        const allPatients = await Appointment.distinct("patient", { doctor: doctor._id });

        const recentAppointments = await Appointment.find({ doctor: doctor._id })
            .sort({ date: -1 })
            .limit(5)
            .populate("patient", "name email");

        res.json({
            success: true,
            stats: {
                todayAppointments: todayCount,
                pendingReviews: pendingCount,
                totalPatients: allPatients.length,
            },
            recentAppointments,
        });
    } catch (error) {
        next(error);
    }
};

export const getDoctorPatients = async (req, res, next) => {
    try {
        const doctor = await Doctor.findOne({ user: req.user._id });
        if (!doctor) {
            return res.json({ success: true, patients: [] });
        }

        const appointments = await Appointment.find({ doctor: doctor._id })
            .populate("patient", "name email createdAt")
            .sort({ date: -1 });

        const patientsMap = new Map();
        for (const appt of appointments) {
            if (!appt.patient) continue;
            const pid = appt.patient._id.toString();
            if (!patientsMap.has(pid)) {
                patientsMap.set(pid, {
                    _id: appt.patient._id,
                    name: appt.patient.name,
                    email: appt.patient.email,
                    lastVisit: appt.date,
                    lastStatus: appt.status,
                    totalAppointments: 1,
                });
            } else {
                patientsMap.get(pid).totalAppointments++;
            }
        }

        res.json({ success: true, patients: Array.from(patientsMap.values()) });
    } catch (error) {
        next(error);
    }
};
