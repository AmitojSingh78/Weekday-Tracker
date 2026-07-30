const express = require('express');
const router = express.Router();
const Timesheetm = require('../models/Timesheetm');
const LeaveRequestm = require('../models/LeaveRequestm');
const LeaveRequest = require('../models/LeaveRequest'); 
const User = require('../models/User');
const Attendance=require('../models/Attendance');
const Manemp=require('../models/Manemp');
const Timesheet=require('../models/Timesheet');
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  const role = 'manager';
  try {
    const exists = await User.findOne({ email, role });
    if (exists) return res.status(400).json({ message: 'Manager already exists' });

    const newUser = new User({ name, email, password, role });
    await newUser.save();

    res.status(201).json({ message: 'Manager registered successfully' });
  } catch (err) {
    console.error('Manager registration error:', err);
    res.status(500).json({ message: 'Server error during manager registration' });
  }
});
router.post('/login', async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const user = await User.findOne({ name, email, role: 'manager' });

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
    const newRequest = new LeaveRequestm(req.body);
    const saved = await newRequest.save();
    res.json(saved);
  } catch (err) {
    console.error('Leave POST error:', err); 
    res.status(500).json({ error: err.message || 'Failed to apply leave' });
  }
});
router.get('/leave/email/:email', async (req, res) => {
  try {
    const requests = await LeaveRequestm.find({ email: req.params.email });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get('/leave', async (req, res) => {
  try {
    const requests = await LeaveRequestm.find(); 
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.patch('/leave/:id', async (req, res) => {
  try {
    const { action, comment, role, name } = req.body;
    const leaveId = req.params.id;

    // Build the update object dynamically
    let updateFields = {};
    let timelineEntry = {
      role: 'Manager',
      date: new Date().toLocaleDateString(),
      comment: comment || (action === 'approve' ? 'Approved' : 'Rejected'),
      name: name,
    };

    if (action === 'approve') {
      updateFields = {
        role: role,
        stage: 'Admin',
        status: 'Approved by Manager',
        $push: { timeline: timelineEntry }
      };
    } else if (action === 'reject') {
      updateFields = {
        role: role,
        status: 'Rejected',
        stage: 'Completed',
        $push: { timeline: timelineEntry }
      };
    } else {
      return res.status(400).json({ error: 'Invalid action' });
    }
    const updatedRequest = await LeaveRequest.findByIdAndUpdate(
      leaveId,
      updateFields,
      { new: true, runValidators: true }
    );

    if (!updatedRequest) {
      return res.status(404).json({ error: 'Leave request not found' });
    }

    res.json(updatedRequest);

  } catch (err) {
    console.error('PATCH /manager/leave/:id error:', err);
    res.status(500).json({ error: 'Failed to update request' });
  }
});
router.get('/leaves', async (req, res) => {
  try {
    const { status } = req.query;
    let filter = {};
    if (status === 'pending') {
      filter = { status: 'pending', stage: 'admin' };
    } else {
      filter = { status };
    }
    const leaves = await LeaveRequestm.find(filter);
    res.status(200).json(leaves);
  } catch (error) {
    console.error('Error fetching manager leaves:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
router.get('/leave/all', async (req, res) => {
  const { email, status } = req.query; 
  
  try {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    const mappings = await Manemp.find({ managerEmail: email });
    
    if (!mappings || mappings.length === 0) {
      return res.status(200).json([]);
    }
    
    const employeeEmails = mappings.map(m => m.employeeEmail);
    let filter = { email: { $in: employeeEmails } };
    if (status) {
      filter.status = new RegExp(status, 'i');
    }
    
    const filteredLeaves = await LeaveRequest.find(filter);    
    res.status(200).json(filteredLeaves);

  } catch (err) {
    console.error('GET /manager/leave/all error:', err);
    res.status(500).json({ error: err.message || 'Failed to fetch leave requests' });
  }
});
router.post('/timesheet', async (req, res) => {
  try {
    const entry = new Timesheetm(req.body);
    await entry.save();
    res.status(201).json(entry);
  } catch (err) {
    console.error('Error saving timesheet:', err);
    res.status(500).json({ error: 'Failed to submit timesheet entry' });
  }
});
router.get('/timesheet/all', async (req, res) => {
  const { email } = req.query;
  try {
    const mappings = await Manemp.find({ managerEmail: email });
    if (!mappings || mappings.length === 0) {
      return res.status(404).json({ error: 'No employees assigned to this manager.' });
    }
    const employeeEmails = mappings.map(m => m.employeeEmail);
    const timesheets = await Timesheet.find({ email: { $in: employeeEmails } });
    const users = await User.find({ email: { $in: employeeEmails } });
    const emailToName = {};
    users.forEach(u => {
      emailToName[u.email] = u.name;
    });
    const enriched = timesheets.map(t => ({
      ...t.toObject(),
      name: emailToName[t.email] || t.email,
    }));
    res.status(200).json(enriched);
  } catch (err) {
    console.error('GET /manager/timesheet/all error:', err);
    res.status(500).json({ error: err.message || 'Failed to fetch timesheet entries' });
  }
});
router.get('/timesheet/email/:email', async (req, res) => {
  try {
    const entries = await Timesheetm.find({ email: req.params.email });
    res.json(entries);
  } catch (err) {
    console.error('Error fetching timesheets:', err);
    res.status(500).json({ error: 'Failed to fetch entries' });
  }});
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

module.exports = router;