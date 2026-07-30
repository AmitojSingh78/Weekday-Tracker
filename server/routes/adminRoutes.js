const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Timesheet = require('../models/Timesheet');
const Timesheetm = require('../models/Timesheetm');
const LeaveRequest = require('../models/LeaveRequest');
const LeaveRequestm = require('../models/LeaveRequestm');
const { startOfWeek, endOfWeek } = require('date-fns');
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  const role = 'admin';

  try {
    const exists = await User.findOne({ email, role });
    if (exists) return res.status(400).json({ message: 'Admin already exists' });

    const newUser = new User({ name, email, password, role });
    await newUser.save();
    res.status(201).json({ message: 'Admin registered successfully' });
  } catch (err) {
    console.error('Admin registration error:', err);
    res.status(500).json({ message: 'Server error during admin registration' });
  }
});
router.post('/login', async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const user = await User.findOne({ name, email, role: 'admin' });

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
router.get('/leave/all', async (req, res) => {
  try {
    const managerApprovedLeaves = await LeaveRequest.find({ status: 'Approved by Manager' }).lean();
    const managerOwnLeaves = await LeaveRequestm.find({ status: 'Pending' }).lean();
    const allPending = [
      ...managerApprovedLeaves.map(req => ({ ...req, fromModel: 'employee' })),
      ...managerOwnLeaves.map(req => ({ ...req, fromModel: 'manager' }))
    ];
    const uniqueEmails = [...new Set(allPending.map(l => l.email))];
    const users = await User.find({ email: { $in: uniqueEmails } }).lean();
    const enrichedLeaves = allPending.map(leave => {
      const user = users.find(u => u.email === leave.email);
      return {
        ...leave,
        name: user?.name || 'Unknown',
        role: user?.role || 'Unknown'
      };
    });

    res.status(200).json(enrichedLeaves);
  } catch (err) {
    console.error('Error in /leave/all:', err);
    res.status(500).json({ message: 'Server error fetching leaves' });
  }
});
router.get('/leave/approved/employee', async (req, res) => {
  try {
    const approvedLeaves = await LeaveRequest.find({
      status: { $in: ['Approved by Manager', 'approved'] }
    }).lean();

    const uniqueEmails = [...new Set(approvedLeaves.map(l => l.email))];
    const users = await User.find({ email: { $in: uniqueEmails } }).lean();

    const enrichedLeaves = approvedLeaves.map(leave => {
      const user = users.find(u => u.email === leave.email);
      return {
        ...leave,
        name: user?.name || 'Unknown',
        role: user?.role || 'Unknown'
      };
    });

    res.status(200).json(enrichedLeaves);
  } catch (err) {
    console.error('Error fetching approved employee leaves:', err);
    res.status(500).json({ message: 'Server error fetching approved leaves' });
  }
});
router.get('/leave/approved/manager', async (req, res) => {
  try {
    const approvedLeaves = await LeaveRequestm.find({ status: 'approved' }).lean();

    const uniqueEmails = [...new Set(approvedLeaves.map(l => l.email))];
    const users = await User.find({ email: { $in: uniqueEmails } }).lean();

    const enrichedLeaves = approvedLeaves.map(leave => {
      const user = users.find(u => u.email === leave.email);
      return {
        ...leave,
        name: user?.name || 'Unknown',
        role: user?.role || 'Unknown'
      };
    });

    res.status(200).json(enrichedLeaves);
  } catch (err) {
    console.error('Error fetching approved manager leaves:', err);
    res.status(500).json({ message: 'Server error fetching approved manager leaves' });
  }
});
router.patch('/leave/:id', async (req, res) => {
  try {
    const { action, comment, fromModel, name } = req.body;

    const Model = fromModel === 'manager' ? LeaveRequestm : LeaveRequest;
    const request = await Model.findById(req.params.id);
    if (!request) return res.status(404).json({ error: 'Leave request not found' });

    request.status = action === 'approve' ? 'approved' : 'rejected';
    request.timeline.push({
      name: name,
      role: 'Admin',
      date: new Date().toLocaleDateString(),
      comment,
    });
    await request.save({ validateBeforeSave: false });

    res.json(request);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update request' });
  }
});
router.get('/all', async (req, res) => {
  try {
    const users = await User.find({}, 'name email role');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get('/recentl', async (req, res) => {
  try {
    const employeeLeaves = await LeaveRequest.find({ status: 'Pending' })
      .select('email leaveType from to reason createdAt')
      .sort({ createdAt: -1 });

    const managerLeaves = await LeaveRequestm.find({ status: 'Pending' })
      .select('email leaveType from to reason createdAt')
      .sort({ createdAt: -1 });

    const combined = [...employeeLeaves, ...managerLeaves]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 3);

    const enriched = await Promise.all(
      combined.map(async (leave) => {
        const user = await User.findOne({ email: leave.email }).select('name role');
        return {
          ...leave._doc,
          name: user?.name || 'Unknown',
          role: user?.role || 'Unknown',
        };
      })
    );
    res.json(enriched);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});
router.get('/timesheet/summary', async (req, res) => {
  try {
    const users = await User.find({ role: { $in: ['employee', 'manager'] } });

    const summary = [];

    for (const user of users) {
      const { email, role, name } = user;

      let timesheets = [];
      if (role === 'employee') {
        timesheets = await Timesheet.find({ email });
      } else if (role === 'manager') {
        timesheets = await Timesheetm.find({ email });
      }

      const totalHours = timesheets.reduce((sum, entry) => {
        return sum + (entry.hours || 0);
      }, 0);

      summary.push({
        email,
        name: name || email,
        totalHours: parseFloat(totalHours.toFixed(2)),
      });
    }

    res.json(summary);
  } catch (err) {
    console.error("Summary error:", err);
    res.status(500).json({ error: 'Server error' });
  }
});
router.get('/timesheet/weekly/:email', async (req, res) => {
  try {
    const { email } = req.params;
    const { weekStart } = req.query;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "User not found" });

    if (!weekStart) return res.status(400).json({ error: "Missing weekStart query parameter" });

    const start = new Date(weekStart);
    const end = endOfWeek(start, { weekStartsOn: 1 });
    let entries = [];
    const startISO = start.toISOString().split('T')[0];
    const endISO = end.toISOString().split('T')[0];

    const query = {
      email,
      date: {
        $gte: startISO,
        $lte: endISO
      }
    };
    if (user.role === 'employee') {
      entries = await Timesheet.find(query);
    } else if (user.role === 'manager') {
      entries = await Timesheetm.find(query);
    }

    const weekly = {
      Monday: 0, Tuesday: 0, Wednesday: 0,
      Thursday: 0, Friday: 0, Saturday: 0, Sunday: 0,
    };

    for (const entry of entries) {
      const date = new Date(entry.date);
      const day = date.toLocaleDateString('en-US', { weekday: 'long' });
      if (weekly[day] !== undefined) {
        weekly[day] += entry.hours ?? 0;
      }
    }
    res.status(200).json(weekly);
  } catch (err) {
    console.error("Weekly timesheet error:", err);
    res.status(500).json({ error: 'Server Error' });
  }
});
router.get('/all-leaves', async (req, res) => {
  try {
    const empLeaves = await LeaveRequest.find({});
    const mgrLeaves = await LeaveRequestm.find({});
    const all = [...empLeaves, ...mgrLeaves];
    const users = await User.find({});
    const userMap = {};
    users.forEach(user => {
      userMap[user.email] = { name: user.name, role: user.role };
    });

    const enriched = all.map(l => ({
      ...l.toObject(),
      name: userMap[l.email]?.name || l.email,
      role: userMap[l.email]?.role || 'Unknown',
    }));

    res.json(enriched);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});
router.get('/leaves', async (req, res) => {
  try {
    const { status, type } = req.query;
    let leaves = [];
    let query = {};
    
    if (status === 'pending') {
      if (type === 'employee') {
        query = { status: { $regex: 'Approved by Manager', $options: 'i' } };
        leaves = await LeaveRequest.find(query).lean();
      } else if (type === 'manager') {
        query = { status: { $regex: 'Pending', $options: 'i' } };
        leaves = await LeaveRequestm.find(query).lean();
      }
    } else {
      query = { status: { $regex: status, $options: 'i' } };
      if (type === 'employee') {
        leaves = await LeaveRequest.find(query).lean();
      } else if (type === 'manager') {
        leaves = await LeaveRequestm.find(query).lean();
      }
    }
    const uniqueEmails = [...new Set(leaves.map(l => l.email))];
    const users = await User.find({ email: { $in: uniqueEmails } }).lean();
    const userMap = {};
    users.forEach(user => {
      userMap[user.email] = { name: user.name, role: user.role };
    });

    const enrichedLeaves = leaves.map(leave => {
      const user = userMap[leave.email];
      return {
        ...leave,
        name: user?.name || 'Unknown',
        role: user?.role || 'Unknown',
        type: type 
      };
    });

    res.status(200).json(enrichedLeaves);
  } catch (err) {
    console.error('Error in /leaves:', err);
    res.status(500).json({ message: 'Server error fetching leaves' });
  }
});
router.delete('/leave/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const deleted = await LeaveRequest.findByIdAndDelete(id);
    if (!deleted) {
      const deletedM = await LeaveRequestm.findByIdAndDelete(id);
      if (!deletedM) return res.status(404).json({ error: 'Leave not found' });
    }
    res.status(200).json({ message: 'Leave deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Server error while deleting leave' });
  }
});
router.get('/leave/person/:email', async (req, res) => {
  const { email } = req.params;

  try {
    const empLeaves = await LeaveRequest.find({ email });
    const mgrLeaves = await LeaveRequestm.find({ email });
    res.status(200).json([...empLeaves, ...mgrLeaves]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch person’s leaves' });
  }
});
module.exports = router;