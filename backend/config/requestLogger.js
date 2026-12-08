
const requestLogger = (req, res, next) => {
  const start = Date.now();

  // Log request after response is completed
  res.on("finish", () => {
    const duration = Date.now() - start;

    console.log(
      `[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${duration} ms]`
    );
  });

  next();
};

module.exports = requestLogger;
