import Appointment from "../models/appointment.model.js";
import Doctor from "../models/doctor.model.js";

const getDayName = (dateStr) => {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return days[new Date(dateStr).getDay()];
};

// 🔹 Generate 15-min slots
const generateSlots = (start = "09:00", end = "17:00") => {
  const slots = [];
  let current = new Date(`1970-01-01T${start}:00`);
  const endTime = new Date(`1970-01-01T${end}:00`);

  while (current < endTime) {
    const hours = String(current.getHours()).padStart(2, "0");
    const minutes = String(current.getMinutes()).padStart(2, "0");
    slots.push(`${hours}:${minutes}`);
    current.setMinutes(current.getMinutes() + 15);
  }

  return slots;
};

export const bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, reason } = req.body;
    const patientId = req.user._id;

    // 🔹 Role check
    if (req.user.role !== "patient") {
      return res.status(403).json({ success: false, message: "Only patients can book appointments" });
    }

    // 🔹 Doctor validation
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(400).json({ success: false, message: "Doctor not found" });
    }
    if (!doctor.isApproved) {
      return res.status(400).json({ success: false, message: "Doctor is not approved yet" });
    }

    // 🔹 Date validation
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const appointmentDate = new Date(date);
    appointmentDate.setHours(0, 0, 0, 0);

    if (appointmentDate < today) {
      return res.status(400).json({ success: false, message: "Appointment date cannot be in the past" });
    }

    // 🔹 Get day availability
    const dayName = getDayName(date);
    const availabilityEntry = doctor.availability.find(
      (a) => a.day.toLowerCase() === dayName.toLowerCase()
    );

    if (!availabilityEntry) {
      return res.status(400).json({
        success: false,
        message: `Doctor is not available on ${dayName}`,
      });
    }

    // 🔹 Generate valid slots (15-min interval)
    const validSlots = generateSlots(
      availabilityEntry.startTime || "09:00",
      availabilityEntry.endTime || "17:00"
    );

    // 🔹 Check if selected slot is valid
    if (!validSlots.includes(timeSlot)) {
      return res.status(400).json({
        success: false,
        message: "Invalid or unavailable time slot",
      });
    }

    // 🔹 Check if already booked
    const existingAppointment = await Appointment.findOne({
      doctor: doctorId,
      date: appointmentDate,
      timeSlot,
      status: { $ne: "cancelled" },
    });

    if (existingAppointment) {
      return res.status(400).json({
        success: false,
        message: "This time slot is already booked",
      });
    }

    // 🔹 Create appointment
    const appointment = await Appointment.create({
      doctor: doctorId,
      patient: patientId,
      date: appointmentDate,
      timeSlot,
      reason,
    });

    res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      appointment,
    });

  } catch (error) {
    // 🔹 Mongo duplicate safeguard
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "This time slot is already booked",
      });
    }
    next(error);
  }
};

export const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { appointmentId } = req.params;
    const { status } = req.body;

    if (!["confirmed", "cancelled"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status value" });
    }

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ success: false, message: "Appointment not found" });
    }

    if (appointment.status !== "pending") {
      return res.status(400).json({ success: false, message: "Appointment already processed" });
    }

    appointment.status = status;
    await appointment.save();

    res.status(200).json({
      success: true,
      message: `Appointment ${status}`,
      appointment,
    });

  } catch (error) {
    next(error);
  }
};

export const getPatientAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patient: req.user._id })
      .populate({
        path: "doctor",
        populate: { path: "user", select: "name email" },
        select: "user specialization consultationFee",
      })
      .sort({ date: -1 });

    res.status(200).json({ success: true, appointments });

  } catch (error) {
    next(error);
  }
};

export const getDoctorAppointments = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });

    if (!doctor) {
      return res.status(404).json({ success: false, message: "Doctor profile not found" });
    }

    const appointments = await Appointment.find({ doctor: doctor._id })
      .populate("patient", "name email")
      .sort({ date: -1 });

    res.status(200).json({ success: true, appointments });

  } catch (error) {
    next(error);
  }
};

export const getBookedSlots = async (req, res, next) => {
  try {
    const { doctorId, date } = req.query;

    if (!doctorId || !date) {
      return res.status(400).json({
        success: false,
        message: "Doctor ID and date are required",
      });
    }

    const queryDate = new Date(date);
    queryDate.setHours(0, 0, 0, 0);

    const appointments = await Appointment.find({
      doctor: doctorId,
      date: queryDate,
      status: { $ne: "cancelled" },
    });

    const bookedSlots = appointments.map((app) => app.timeSlot);

    res.status(200).json({ success: true, bookedSlots });

  } catch (error) {
    next(error);
  }
};