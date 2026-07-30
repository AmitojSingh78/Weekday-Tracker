const mongoose = require('mongoose');
const ManempSchema = new mongoose.Schema({
  managerEmail: { type: String, required: true },
  employeeEmail: { type: String, required: true }
});

module.exports = mongoose.model('ManEmp', ManempSchema);
