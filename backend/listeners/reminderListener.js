const { appointmentEvents } = require("../events/appointmentEvents");

appointmentEvents.on("appointment-booked", async (appointment) => {
  console.log("SMS notification started...");

  try {
    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(
      `SMS reminder sent for appointment: ${appointment.appointmentNo}`
    );
  } catch (error) {
    console.log("SMS notification failed:", error.message);
  }
});