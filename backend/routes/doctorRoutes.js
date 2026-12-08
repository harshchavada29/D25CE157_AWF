
const express = require("express");
const NodeCache = require("node-cache");

const Doctor = require("../models/Doctor");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

const router = express.Router();

// Cache: 60 seconds
const doctorCache = new NodeCache({ stdTTL: 60 });

// GET ALL DOCTORS - Cached Public API
router.get("/", async (req, res) => {
  try {
    const cachedDoctors = doctorCache.get("doctors");

    if (cachedDoctors) {
      res.set("X-Cache", "HIT");

      return res.status(200).json({
        success: true,
        count: cachedDoctors.length,
        doctors: cachedDoctors
      });
    }

    const doctors = await Doctor.find();

    doctorCache.set("doctors", doctors);

    res.set("X-Cache", "MISS");

    res.status(200).json({
      success: true,
      count: doctors.length,
      doctors
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// UPDATE DOCTOR AVAILABILITY - Doctor Only
router.patch("/:id", authGuard, authorize("doctor"), async (req, res) => {
  try {
    const { isAvailable } = req.body;

    if (typeof isAvailable !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isAvailable must be true or false"
      });
    }

    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { isAvailable },
      { new: true, runValidators: true }
    );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found"
      });
    }

    // Clear cache after update
    doctorCache.del("doctors");

    res.status(200).json({
      success: true,
      message: "Doctor availability updated and cache cleared",
      doctor
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
