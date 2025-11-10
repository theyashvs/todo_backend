const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    text: { type: String, required: true },
    completed: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    // NEW FIELD for scheduling
    dueDate: { type: Date } 
});

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    tasks: [taskSchema]
});

// FIX: Check if the model already exists before compiling it to prevent the OverwriteModelError
const User = mongoose.models.User || mongoose.model('User', userSchema);

module.exports = User;