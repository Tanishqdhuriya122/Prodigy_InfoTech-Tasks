require("dotenv").config();
const express = require("express");
const app = express();

const connectDB = require("./config/db.js");
const { connectRedis } = require("./config/redis.js");
const userRoutes = require("./Routes/users.routes.js");
const authRoutes = require("./Routes/auth.js");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler.js");

async function startServer() {
  try {
    // Connect to MongoDB
    await connectDB();
    // Connect to Redis
    await connectRedis();

    // built-in middleware
    app.use(express.json());

    // simple request logger while debugging
    app.use((req, res, next) => {
      console.log(`[REQ] ${req.method} ${req.url}`);
      next();
    });

    // temporary health check
    app.get("/", (req, res) => res.json({ ok: true, msg: "Server root reachable" }));

    // mount routes (order matters)
    app.use("/api/auth", authRoutes);
    app.use("/api/users", userRoutes);

    // generic 404 (must be after route mounts)
    app.use(notFoundHandler);

    // error handler (must be last)
    app.use(errorHandler);

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () =>
      console.log(`Server running on http://localhost:${PORT}`)
    );
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

// start the server
startServer();
