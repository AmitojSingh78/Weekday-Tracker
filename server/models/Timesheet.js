const mongoose = require('mongoose');

const TimesheetSchema = new mongoose.Schema({
  email: { type: String, required: true },
  date: { type: String, required: true },
  hours: { type: Number, required: true },
  project: { type: String, required: true },
  task: { type: String, required: true },
  role: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Timesheet', TimesheetSchema);
