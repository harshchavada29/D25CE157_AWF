
const express = require("express");
const router = express.Router();

const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateAppointment = require("../middleware/validateAppointment");

const { appointmentEvents } = require("../events/appointmentEvents");

// BOOK APPOINTMENT
router.post(
  "/",
  authGuard,
  authorize("patient"),
  validateAppointment,
  async (req, res) => {
    try {
      const { doctorId, date, timeSlot, visitType } = req.body;

      const doctor = await Doctor.findById(doctorId);

      if (!doctor || !doctor.isAvailable) {
        return res.status(400).json({
          success: false,
          message: "Doctor is not available"
        });
      }

      const existing = await Appointment.findOne({
        doctorId,
        date: {
          $gte: new Date(new Date(date).setHours(0, 0, 0, 0)),
          $lt: new Date(new Date(date).setHours(23, 59, 59, 999))
        },
        timeSlot,
        status: { $ne: "cancelled" }
      });

      if (existing) {
        return res.status(409).json({
          success: false,
          message: "This time slot is already booked"
        });
      }

      const fee =
        visitType === "video"
          ? Math.round(doctor.consultationFee * 0.8)
          : doctor.consultationFee;

      const appointment = await Appointment.create({
        appointmentNo: "MED" + Date.now(),
        patientId: req.user.id,
        doctorId,
        date,
        timeSlot,
        visitType,
        fee
      });

      appointmentEvents.emit("appointment-booked", appointment);

      res.status(201).json({
        success: true,
        message: "Appointment booked successfully",
        appointment
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
);

// MY APPOINTMENTS
router.get(
  "/my",
  authGuard,
  authorize("patient"),
  async (req, res) => {
    try {
      const appointments = await Appointment.find({
        patientId: req.user.id
      })
        .populate("doctorId", "name specialization consultationFee")
        .sort({ createdAt: -1 });

      res.json({
        success: true,
        count: appointments.length,
        appointments
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
);

// CANCEL APPOINTMENT
router.patch("/:id/cancel", authGuard, authorize("patient"), async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patientId: req.user.id
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found"
      });
    }

    if (appointment.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: "Only booked appointments can be cancelled"
      });
    }

    appointment.status = "cancelled";
    await appointment.save();

    res.json({
      success: true,
      message: "Appointment cancelled successfully",
      appointment
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// UPDATE APPOINTMENT STATUS - DOCTOR ONLY
router.patch("/:id/status", authGuard, authorize("doctor"), async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found"
      });
    }

    const allowedTransitions = {
      booked: "checked-in",
      "checked-in": "in-consultation",
      "in-consultation": "completed"
    };

    if (allowedTransitions[appointment.status] !== req.body.status) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment status transition"
      });
    }

    appointment.status = req.body.status;
    await appointment.save();

    res.json({
      success: true,
      message: "Appointment status updated",
      appointment
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

module.exports = router;
