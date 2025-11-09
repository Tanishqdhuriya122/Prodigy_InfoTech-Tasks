const express = require("express");
const {v4: uuidv4} = require('uuid');
const app = express();

app.use(express.json());

// In-memory storage for users
const users = new Map();

function isValidEmail(email) {
    const Regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return Regex.test(email);
}

// -----------Routes----------- //

// create User
app.post("/api/users",(req,res) => {
    const {name , email ,age} = req.body;
    if(!name || !email || age === undefined){
        return res.status(400).json({error : "Name, email , and age are required."})
    }
    if(!isValidEmail(email)){
        return res.status(400).json({error : "Ivalid eamil format."})
    }
    const id = uuidv4();
    const newUser = {id,name, email , age};
    users.set(id,newUser);
    return res.status(200).json({message: "User created ",user: newUser});
});

// get all users
app.get("/api/users",(req,res)=>{
    return res.json(Array.from(users.values()));
});

// get user by id
app.get("/api/users/:id", (req,res)=>{
    const user = users.get(req.params.id);
    if(!user) return res.status(404).json({error: "User not found."});
    return res.json(user);
})

// update user (PUT )
app.put("/api/users/:id",(req,res)=>{
    const existing = users.get(req.params.id);
    if(!existing) return res.status(404).json({error: "User not found."});

    const {name, email, age} = req.body;
    if(email && !isValidEmail(email)){
        return res.status(400).json({errror: "Invalid email format."});
    }
    const updated = {
        ...existing,
        name : name !== undefined ?name : existing.name,
        email : email !== undefined ? email : existing.email,
        age : age !== undefined ? age : existing.age
    };
    users.set(req.params.id,updated);
    return res.json({message : "User updated",user: updated});
})

// delete user
app.delete("/api/users/:id",  (req,res)=>{
    if(!users.has(req.params.id)) return res.status(404).json({error : "User not found."});
    users.delete(req.params.id);
    return res.json({message : "User deleted"});        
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
    