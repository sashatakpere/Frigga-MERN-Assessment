const mongoose = require('mongoose');
const Task = require('../models/Task');

const priorities = ['Low', 'Medium', 'High'];
const statuses = ['Pending', 'In Progress', 'Completed'];
const taskFields = ['title', 'description', 'priority', 'dueDate', 'status'];
const objectIdPattern = /^[a-f\d]{24}$/i;

function isObjectBody(body) {
  return body !== null && typeof body === 'object' && !Array.isArray(body);
}

function hasOnlyTaskFields(body) {
  return Object.keys(body).every((field) => taskFields.includes(field));
}

function sendValidationError(res, message) {
  return res.status(400).json({ success: false, message });
}

function sendModelValidationError(res, error) {
  const details = Object.values(error.errors).map((fieldError) => ({
    field: fieldError.path,
    message: fieldError.message,
  }));

  return res.status(400).json({
    success: false,
    message: 'Task validation failed.',
    errors: details,
  });
}

async function getTasks(req, res) {
  const { search, status, priority } = req.query;
  const filter = {};

  if (search !== undefined) {
    if (typeof search !== 'string') {
      return sendValidationError(res, 'Search must be a single string.');
    }

    const title = search.trim();
    if (title) {
      const escapedTitle = title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.title = { $regex: escapedTitle, $options: 'i' };
    }
  }

  if (status !== undefined) {
    if (typeof status !== 'string' || !statuses.includes(status)) {
      return sendValidationError(res, 'Status filter is invalid.');
    }
    filter.status = status;
  }

  if (priority !== undefined) {
    if (typeof priority !== 'string' || !priorities.includes(priority)) {
      return sendValidationError(res, 'Priority filter is invalid.');
    }
    filter.priority = priority;
  }

  const tasks = await Task.find(filter).sort({ createdAt: -1 });
  return res.status(200).json({ success: true, data: tasks });
}

async function getTask(req, res) {
  if (!objectIdPattern.test(req.params.id)) {
    return sendValidationError(res, 'Task ID is invalid.');
  }

  const task = await Task.findById(req.params.id);
  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found.' });
  }

  return res.status(200).json({ success: true, data: task });
}

async function createTask(req, res) {
  if (!isObjectBody(req.body)) {
    return sendValidationError(res, 'Request body must be a JSON object.');
  }
  if (!hasOnlyTaskFields(req.body)) {
    return sendValidationError(res, 'Request contains unsupported task fields.');
  }

  try {
    const task = await Task.create(req.body);
    return res.status(201).json({ success: true, data: task });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return sendModelValidationError(res, error);
    }
    throw error;
  }
}

async function updateTask(req, res) {
  if (!objectIdPattern.test(req.params.id)) {
    return sendValidationError(res, 'Task ID is invalid.');
  }
  if (!isObjectBody(req.body)) {
    return sendValidationError(res, 'Request body must be a JSON object.');
  }
  if (!hasOnlyTaskFields(req.body)) {
    return sendValidationError(res, 'Request contains unsupported task fields.');
  }
  if (Object.keys(req.body).length === 0) {
    return sendValidationError(res, 'At least one task field must be provided.');
  }

  const task = await Task.findById(req.params.id);
  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found.' });
  }

  Object.assign(task, req.body);

  try {
    await task.save();
    return res.status(200).json({ success: true, data: task });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return sendModelValidationError(res, error);
    }
    throw error;
  }
}

async function deleteTask(req, res) {
  if (!objectIdPattern.test(req.params.id)) {
    return sendValidationError(res, 'Task ID is invalid.');
  }

  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found.' });
  }

  return res.status(200).json({
    success: true,
    message: 'Task deleted successfully.',
    data: { id: task._id },
  });
}

module.exports = {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
};
