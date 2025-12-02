// middleware/errorHandler.js (temporary, for debugging only)
const notFoundHandler = (req, res) => {
  res.status(404).json({ error: "Route not found" });
};

const errorHandler = (err, req, res, next) => {
  console.error("ERROR:", err);
  // send detailed error in dev for debugging
  return res.status(500).json({
    error: "Internal Server Error",
    message: err.message,
    stack: err.stack
  });
};

module.exports = { notFoundHandler, errorHandler };
