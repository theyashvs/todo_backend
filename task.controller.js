const User = require('./user.model');
const mongoose = require('mongoose');

// POST /api/tasks (UPDATED)
const addTask = async (req, res) => {
    const userId = req.userId; 
    const { text, completed, dueDate } = req.body; // <-- NEW: Receive dueDate
    
    if (!text) {
        return res.status(400).send("Task text is required.");
    }

    try {
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).send("User not found.");
        }

        const newTask = {
            text,
            completed: completed || false,
            createdAt: new Date(),
            dueDate: dueDate ? new Date(dueDate) : undefined // <-- NEW: Save dueDate
        };

        user.tasks.push(newTask);
        await user.save();
        
        res.status(201).json(user.tasks[user.tasks.length - 1]);
    } catch (error) {
        console.error("Error adding task:", error);
        res.status(500).send("Server error while adding task.");
    }
};

// GET /api/tasks (UNCHANGED)
const getTasks = async (req, res) => {
    const userId = req.userId;
    try {
        const user = await User.findById(userId).select('tasks');
        if (!user) {
            return res.status(404).send("User not found.");
        }
        
        res.status(200).json(user.tasks.reverse());
    } catch (error) {
        console.error("Error fetching tasks:", error);
        res.status(500).send("Server error while fetching tasks.");
    }
};

// PATCH /api/tasks/:id (UPDATED FOR TEXT/DATE EDITING)
const updateTask = async (req, res) => {
    const userId = req.userId;
    const taskId = req.params.id;
    const updates = req.body;
    
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
        return res.status(400).send("Invalid task ID format.");
    }

    try {
        const updateFields = {};
        
        // Handle completion toggle
        if (typeof updates.completed !== 'undefined') {
            updateFields["tasks.$.completed"] = updates.completed;
        }
        
        // Handle text editing
        if (typeof updates.text === 'string') {
            updateFields["tasks.$.text"] = updates.text.trim();
        }
        
        // Handle due date editing
        if (updates.dueDate) {
            updateFields["tasks.$.dueDate"] = new Date(updates.dueDate);
        } else if (updates.dueDate === null) {
             // Allow user to clear the due date
            updateFields["tasks.$.dueDate"] = undefined; 
        }

        if (Object.keys(updateFields).length === 0) {
             return res.status(400).send("No valid update fields provided.");
        }

        const user = await User.findOneAndUpdate(
            { "_id": userId, "tasks._id": taskId },
            { "$set": updateFields },
            { new: true, runValidators: true }
        );

        if (!user) {
            return res.status(404).send("Task not found for this user.");
        }

        res.status(200).send("Task updated successfully.");
    } catch (error) {
        console.error("Error updating task:", error);
        res.status(500).send("Server error while updating task.");
    }
};

// DELETE /api/tasks/:id (UNCHANGED)
const deleteTask = async (req, res) => {
    const userId = req.userId;
    const taskId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
        return res.status(400).send("Invalid task ID format.");
    }

    try {
        const user = await User.findByIdAndUpdate(
            userId,
            { "$pull": { "tasks": { "_id": taskId } } },
            { new: true }
        );

        if (!user) {
            return res.status(404).send("User not found.");
        }

        res.status(200).send("Task deleted successfully.");
    } catch (error) {
        console.error("Error deleting task:", error);
        res.status(500).send("Server error while deleting task.");
    }
};

module.exports = { addTask, getTasks, deleteTask, updateTask };