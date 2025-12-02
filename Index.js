require("dotenv").config();
const express = require("express");
const app = express();

const connectDB = require("./config/db.js");
const userRoutes = require("./Routes/users.routes.js");
const authRoutes = require("./Routes/auth.js");                 // make sure this file exists and exports a router
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler.js");

// connect to MongoDB
connectDB();

// built-in middleware
app.use(express.json());

// OPTIONAL: simple request logger while debugging
app.use((req, res, next) => {
  console.log(`[REQ] ${req.method} ${req.url}`);
  next();
});

// temporary health check (helpful to quickly verify server is reachable)
app.get("/", (req, res) => res.json({ ok: true, msg: "Server root reachable" }));

// mount routes (order matters)
app.use("/api/auth", authRoutes);   // <-- mount auth routes
app.use("/api/users", userRoutes);  // <-- mount user routes

// generic 404 (must be after route mounts)
app.use(notFoundHandler);

// error handler (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);
