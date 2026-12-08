require("dotenv").config();
const mongoose = require("mongoose");
const Doctor = require("./models/Doctor");

const seedDoctors = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Doctor.deleteMany({});

    await Doctor.insertMany([
      {
        name: "Dr. Rahul Sharma",
        specialization: "Cardiologist",
        consultationFee: 800,
        isAvailable: true
      },
      {
        name: "Dr. Priya Patel",
        specialization: "Dermatologist",
        consultationFee: 600,
        isAvailable: true
      },
      {
        name: "Dr. Amit Shah",
        specialization: "Neurologist",
        consultationFee: 1000,
        isAvailable: false
      }
    ]);

    console.log("3 Doctors Added Successfully!");
    process.exit(0);
  } catch (error) {
    console.log(error.message);
    process.exit(1);
  }
};

seedDoctors();