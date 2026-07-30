const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  email: String,
  name: String,
  role: String,
  date: String,
  timeIn: String,
  timeOut: String,
});

module.exports = mongoose.model('Attendance', AttendanceSchema);
