
const mongoose = require("mongoose");

const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  // Validate doctor ID
  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid doctor ID"
    });
  }

  // Validate date
  if (!date || isNaN(Date.parse(date))) {
    return res.status(400).json({
      success: false,
      message: "Invalid appointment date"
    });
  }

  // Check past date
  const appointmentDate = new Date(date);
  const today = new Date();

  appointmentDate.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  if (appointmentDate < today) {
    return res.status(400).json({
      success: false,
      message: "Appointment date cannot be in the past"
    });
  }

  // Validate time slot
  const allowedSlots = [
    "09:00",
    "09:30",
    "10:00",
    "10:30",
    "11:00",
    "11:30",
    "12:00",
    "12:30"
  ];

  if (!allowedSlots.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: "Invalid appointment time slot"
    });
  }

  // Validate visit type
  if (!["in-person", "video"].includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: "Invalid visit type"
    });
  }

  next();
};

module.exports = validateAppointment;
