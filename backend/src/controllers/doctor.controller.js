import Doctor from "../models/doctor.model.js";
import User from "../models/user.model.js";

export const createDoctorProfile = async (req, res) => {
  try {
    const { specialization, experience, consultationFee, bio, availability } =
      req.body;

    if (req.user.role !== "doctor") {
      return res.status(403).json({ success: false, message: "Only doctors can create profile" });
    }

    const existingProfile = await Doctor.findOne({ user: req.user._id });
    if (existingProfile) {
      return res.status(400).json({ success: false, message: "Doctor profile already exists" });
    }

    const doctor = await Doctor.create({
      user: req.user._id,
      specialization,
      experience,
      consultationFee,
      bio,
      availability,
      isApproved: false,
    });

    res.status(201).json({ success: true, doctor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getApprovedDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find({ isApproved: true })
      .populate("user", "name email");

    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const approveDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    doctor.isApproved = true;
    await doctor.save();

    res.json({ message: "Doctor approved successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};