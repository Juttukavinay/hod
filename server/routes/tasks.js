const express = require('express');
const router = express.Router();
const Task = require('../models/Task');

// Create a new task
router.post('/create', async (req, res) => {
  try {
    const { title, description, assignedTo, department, priority, status, dueDate, createdBy } = req.body;
    
    if (!title || !assignedTo || !department || !createdBy) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const newTask = new Task({
      title,
      description,
      assignedTo,
      department,
      priority: priority || 'Medium',
      status: status || 'Pending',
      dueDate,
      createdBy,
    });

    await newTask.save();
    res.status(201).json({ message: 'Task created successfully', task: newTask });
  } catch (error) {
    res.status(500).json({ message: 'Error creating task', error: error.message });
  }
});

// Get all tasks with optional filters
router.get('/all', async (req, res) => {
  try {
    const { status, priority, department } = req.query;
    let filter = {};

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (department) filter.department = department;

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching tasks', error: error.message });
  }
});

// Get task by ID
router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching task', error: error.message });
  }
});

// Update task
router.put('/update/:id', async (req, res) => {
  try {
    const { title, description, assignedTo, department, priority, status, dueDate } = req.body;
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { title, description, assignedTo, department, priority, status, dueDate },
      { new: true, runValidators: true }
    );
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json({ message: 'Task updated successfully', task });
  } catch (error) {
    res.status(500).json({ message: 'Error updating task', error: error.message });
  }
});

// Delete task
router.delete('/delete/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting task', error: error.message });
  }
});

// Get task statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const stats = {
      total: await Task.countDocuments(),
      pending: await Task.countDocuments({ status: 'Pending' }),
      inProgress: await Task.countDocuments({ status: 'In Progress' }),
      completed: await Task.countDocuments({ status: 'Completed' }),
      onHold: await Task.countDocuments({ status: 'On Hold' }),
    };
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching statistics', error: error.message });
  }
});

module.exports = router;
