const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const dbConnect = require('./db');
const { registerUser, loginUser } = require('./auth.controller');
const { addTask, getTasks, deleteTask, updateTask } = require('./task.controller');
const { authVerify } = require('./auth.middleware');

const app = express();
const PORT = 3000;

// Connect to MongoDB
dbConnect();

// Middleware
app.use(cors()); // Allows your frontend to talk to this backend
app.use(bodyParser.json()); // To parse JSON bodies from HTTP requests

// --- ROUTES ---

// 1. Authentication Routes (Public)
app.post('/api/register', registerUser);
app.post('/api/login', loginUser);
app.get("/",(req,res)=>{
    res.send("fghj")
})
// 2. Task Routes (Protected by Middleware)
// All routes below this line will first pass through authVerify
app.use('/api/tasks', authVerify); 

app.post('/api/tasks', addTask); // Create a new task
app.get('/api/tasks', getTasks); // Read all tasks for the user
app.patch('/api/tasks/:id', updateTask); // Update task (e.g., toggle completed)
app.delete('/api/tasks/:id', deleteTask); // Delete task

// Server Start
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
