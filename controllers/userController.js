const User = require("../models/User");
const { client: redisClient } = require("../config/redis");

// Cache keys and TTL
const USERS_ALL_KEY = "users:all";
const USER_KEY = (id) => `user:${id}`;
const TTL = Number(process.env.CACHE_TTL) || 60; // seconds

// Helper: safe get from redis
const safeGet = async (key) => {
  try {
    if (!redisClient || !redisClient.isOpen) return null;
    const val = await redisClient.get(key);
    return val;
  } catch (err) {
    console.error("Redis GET error:", err);
    return null;
  }
};

// Helper: safe set with TTL
const safeSetEx = async (key, ttl, value) => {
  try {
    if (!redisClient || !redisClient.isOpen) return;
    await redisClient.setEx(key, ttl, value);
  } catch (err) {
    console.error("Redis SETEX error:", err);
  }
};

// Helper: safe del
const safeDel = async (key) => {
  try {
    if (!redisClient || !redisClient.isOpen) return;
    await redisClient.del(key);
  } catch (err) {
    console.error("Redis DEL error:", err);
  }
};

// Create user
exports.createUser = async (req, res, next) => {
  try {
    const { name, email, age } = req.body || {};
    if (!req.body) return res.status(400).json({ error: "Request body required" });
    if (!name || !email || age === undefined) {
      return res.status(400).json({ error: "Name, email, and age are required." });
    }

    // create in DB
    const created = await User.create({ name, email, age });

    // invalidate users list cache and set individual user cache
    const userObj = {
      id: created._id.toString(),
      name: created.name,
      email: created.email,
      age: created.age,
      createdAt: created.createdAt,
      updatedAt: created.updatedAt
    };

    await Promise.all([
      safeDel(USERS_ALL_KEY),
      safeSetEx(USER_KEY(created._id.toString()), TTL, JSON.stringify(userObj))
    ]);

    return res.status(201).json({ message: "User created", user: userObj });
  } catch (err) {
    // handle duplicate email code
    if (err.code === 11000) return res.status(400).json({ error: "Email already exists" });
    next(err);
  }
};

// Get all users (with caching)
exports.getAllUsers = async (req, res, next) => {
  try {
    // try cache
    const cached = await safeGet(USERS_ALL_KEY);
    if (cached) {
      // parse and return cached array
      return res.json(JSON.parse(cached));
    }

    // cache miss -> fetch from DB
    const users = await User.find().select("-password -__v").lean();
    // store in cache
    await safeSetEx(USERS_ALL_KEY, TTL, JSON.stringify(users));
    return res.json(users);
  } catch (err) {
    next(err);
  }
};

// Get user by id (with caching)
exports.getUserById = async (req, res, next) => {
  try {
    const id = req.params.id;

    // try cache
    const cached = await safeGet(USER_KEY(id));
    if (cached) return res.json(JSON.parse(cached));

    // fetch from DB
    const user = await User.findById(id).select("-password -__v").lean();
    if (!user) return res.status(404).json({ error: "User not found." });

    // cache and return
    await safeSetEx(USER_KEY(id), TTL, JSON.stringify(user));
    return res.json(user);
  } catch (err) {
    // handle invalid id format
    if (err.name === "CastError") return res.status(400).json({ error: "Invalid user ID" });
    next(err);
  }
};

// Update user (allow self or admin) — invalidates caches
exports.updateUser = async (req, res, next) => {
  try {
    const id = req.params.id;
    // ownership check: allow if same user or admin
    if (req.user._id.toString() !== id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden" });
    }

    const { name, email, age } = req.body || {};
    const updated = await User.findByIdAndUpdate(
      id,
      { name, email, age },
      { new: true, runValidators: true }
    ).select("-password -__v").lean();

    if (!updated) return res.status(404).json({ error: "User not found." });

    // update per-user cache and invalidate list cache
    await Promise.all([
      safeDel(USERS_ALL_KEY),
      safeSetEx(USER_KEY(id), TTL, JSON.stringify(updated))
    ]);

    return res.json({ message: "User updated", user: updated });
  } catch (err) {
    if (err.name === "CastError") return res.status(400).json({ error: "Invalid user ID or data" });
    next(err);
  }
};

// Delete user (admin only in route) — invalidates caches
exports.deleteUser = async (req, res, next) => {
  try {
    const id = req.params.id;
    const user = await User.findByIdAndDelete(id);
    if (!user) return res.status(404).json({ error: "User not found." });

    // remove per-user and list caches
    await Promise.all([
      safeDel(USERS_ALL_KEY),
      safeDel(USER_KEY(id))
    ]);

    return res.json({ message: "User deleted" });
  } catch (err) {
    if (err.name === "CastError") return res.status(400).json({ error: "Invalid user ID" });
    next(err);
  }
};
