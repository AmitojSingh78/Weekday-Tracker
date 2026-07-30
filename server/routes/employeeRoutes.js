const express = require('express');
const router = express.Router();
const LeaveRequest = require('../models/LeaveRequest');
const Timesheet = require('../models/Timesheet');
const User = require('../models/User');
const Attendance= require('../models/Attendance');
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const existing = await User.findOne({ email, role: 'employee' });
    if (existing) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = new User({ name, email, password, role: 'employee' });
    await user.save();

    res.status(201).json({ message: 'User registered', user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});
router.post('/login', async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const user = await User.findOne({ name, email, role: 'employee' });

    if (!user || user.password !== password) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    res.json({
      name: user.name,
      email: user.email,
      role: user.role,
      _id: user._id
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});
router.post('/leave', async (req, res) => {
  try {
    const newRequest = new LeaveRequest(req.body);
    const saved = await newRequest.save();
    res.json(saved);
  } catch (err) {
    res.status(500).json({ error: 'Failed to apply leave' });
  }
});
router.get('/leave', async (req, res) => {
  try {
    const leaves = await LeaveRequest.find({});
    res.status(200).json(leaves);
  } catch (error) {
    console.error('Error fetching leaves:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
router.get('/leaves', async (req, res) => {
  try {
    const { status } = req.query;
    let filter = {};

    if (status === 'pending') {
      filter = { status: 'pending', stage: 'manager' };
    } else {
      filter = { status };
    }

    const leaves = await LeaveRequest.find(filter);
    res.status(200).json(leaves);
  } catch (error) {
    console.error('Error fetching employee leaves:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
router.get('/leave/email/:email', async (req, res) => {
  try {
    const requests = await LeaveRequest.find({ email: req.params.email });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.delete('/leave/:id', async (req, res) => {
  try {
    const deleted = await LeaveRequest.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Leave request not found' });
    }
    res.status(200).json({ message: 'Leave request deleted' });
  } catch (err) {
    console.error('Error deleting leave request:', err);
    res.status(500).json({ error: 'Failed to delete leave request' });
  }
});
router.post('/timesheet', async (req, res) => {
  try {
    const entry = new Timesheet(req.body);
    await entry.save();
    res.status(201).json(entry);
  } catch (err) {
    console.error('Error saving timesheet:', err);
    res.status(500).json({ error: 'Failed to submit timesheet entry' });
  }
});

router.get('/timesheet/email/:email', async (req, res) => {
  try {
    const entries = await Timesheet.find({ email: req.params.email });
    res.json(entries);
  } catch (err) {
    console.error('Error fetching timesheets:', err);
    res.status(500).json({ error: 'Failed to fetch entries' });
  }
  router.post('/attendance/checkin', async (req, res) => {
  const { email, name, role, timeIn, date } = req.body;
  try {
    const already = await Attendance.findOne({ email, date });
    if (already) return res.status(200).json({ message: 'Already checked in.' });
    const attendance = new Attendance({ email, name, role, timeIn, date });
    await attendance.save();
    res.status(201).json({ message: 'Check-in successful' });
  } catch (error) {
    res.status(500).json({ error: 'Check-in failed' });
  }
});
    router.put('/attendance/timeout', async (req, res) => {
  const { email, date, timeOut } = req.body;
  try {
    const updated = await Attendance.findOneAndUpdate(
      { email, date },
      { $set: { timeOut } },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: 'No check-in found today.' });
    res.status(200).json({ message: 'Timeout updated.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to record timeout.' });
  }
});
});

module.exports = router;
