const mongoose = require('mongoose');

const LeaveRequestmSchema = new mongoose.Schema({
  email: { type: String, required: true },
  role: { type: String, required: true },
  type: String,
  from: String,
  to: String,
  days: Number,
  reason: String,
  status: { type: String, default: 'Pending' },
  stage: { type: String, default: 'Admin' },
  submittedDate: String,
  timeline: [{ name:String, role: String, date: String, comment: String }],
});

module.exports = mongoose.model('LeaveRequestm', LeaveRequestmSchema);