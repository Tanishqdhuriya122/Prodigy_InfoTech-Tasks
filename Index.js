const express = require("express");
const {v4: uuidv4} = require('uuid');
const app = express();

const mongoose = require("mongoose");
require("dotenv").config();

const userSchema = new mongoose.Schema({
    name: {type: String, required: true},
    email: {type: String, required: true, unique: true},
    age: {type: Number, required: true}
});
const User = mongoose.model("User", userSchema); 

// connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
.then(()=> console.log("Connectes to MongoBD"))
.catch((err) => console.error("MongoDB connection error:", err));

app.use(express.json());

// In-memory storage for users
const users = new Map();

function isValidEmail(email) {
    const Regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return Regex.test(email);
}

// -----------Routes----------- //

// create User
app.post("/api/users", async (req, res) => {
  try {
    const { name, email, age } = req.body;

    if (!name || !email || age === undefined)
      return res.status(400).json({ error: "Name, email, and age are required." });

    const newUser = await User.create({ name, email, age });
    res.status(201).json({ message: "User created", user: newUser });
  } catch (err) {
    console.error(err);
    if (err.code === 11000)
      return res.status(400).json({ error: "Email already exists" });
    res.status(500).json({ error: "Server Error" });
  }
});


// get all users
app.get("/api/users", async (req, res) => {
  const users = await User.find();
  res.json(users);
});


// get user by id
app.get("/api/users/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found." });
    res.json(user);
  } catch {
    res.status(400).json({ error: "Invalid user ID" });
  }
});


// update user (PUT )
app.put("/api/users/:id", async (req, res) => {
  try {
    const { name, email, age } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, age },
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ error: "User not found." });
    res.json({ message: "User updated", user });
  } catch {
    res.status(400).json({ error: "Invalid user ID or data" });
  }
});


// delete user
app.delete("/api/users/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found." });
    res.json({ message: "User deleted" });
  } catch {
    res.status(400).json({ error: "Invalid user ID" });
  }
});


// generic 404 for other routes
app.use((req,res)=>{
    res.status(404).json({error : "Route not found"});
})

// Error handler
app.use((err,req, res,next)=>{
    console.error(err);
    res.status(500).json({error : "Internal server error"});
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port or server listening on http://localhost:${PORT}`))
    