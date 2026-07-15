# Weekday Tracker - Leave & Timesheet Management System

## Overview

**Weekday Tracker** is a full-stack Leave and Timesheet Management System developed using the **MERN Stack**. It streamlines employee attendance, weekly timesheet submissions, and leave management through a role-based workflow involving Employees, Managers, and Administrators.

The application enables organizations to efficiently manage employee work logs, approve leave requests, monitor attendance, and gain insights through interactive dashboards.

---

## Features

### Employee Module

* Secure user authentication
* Dashboard with leave statistics
* Weekly timesheet submission
* Attendance check-in
* Apply for leave
* View leave request status
* Track weekly working hours
* User profile management

### Manager Module

* Manager dashboard
* View team timesheets
* Approve or reject leave requests
* Monitor employee work hours
* Team performance insights

### Admin Module

* Manage employees and managers
* Final approval of leave requests
* Organization-wide leave calendar
* Monitor pending approvals
* Administrative dashboard
* Overall attendance management

---

## Leave Approval Workflow

```text
Employee
     │
Submit Leave Request
     │
Manager Review
     │
Approve / Reject
     │
Admin Final Approval
     │
Leave Status Updated
```

---

## Timesheet Workflow

```text
Employee
     │
Submit Weekly Timesheet
     │
Manager Reviews Progress
     │
Timesheet Stored in Database
     │
Dashboard Analytics Updated
```

---

## Tech Stack

### Frontend

* React.js
* Tailwind CSS
* React Router
* Recharts
* React Big Calendar
* Date-fns
* Lucide React Icons

### Backend

* Node.js
* Express.js
* MongoDB
* Mongoose

### Database

* MongoDB

### Development Tools

* Visual Studio Code
* Git
* GitHub
* Postman

---

## Project Structure

```text
Weekday-Tracker
│
|-- client
│   |-- public
│   |-- src
│   │   |-- components
│   │   |-- context
│   │   |-- pages
│   │   |-- App.jsx
│   |-- package.json
│
|-- server
│   |-- models
|   |   |--Attendance.js
|   |   |--LeaveRequest.js
|   |   |--LeaveRequestm.js
|   |   |--Manemp.js
|   |   |--Timesheet.js
|   |   |--Timesheetm.js
|   |   |--User.js
│   |-- routes
|   |   |--adminRoutes.js
|   |   |--employeeRoutes.js
|   |   |--managerRoutes.js
│   |-- .env
│   |-- server.js
│   |-- package.json
│
|-- README.md
|-- .gitignore
```

---

## Key Functionalities

* Authentication and role-based authorization
* Employee attendance tracking
* Weekly timesheet management
* Leave request approval workflow
* Interactive analytics dashboard
* Calendar view of approved leaves
* Employee profile management
* Manager-specific employee monitoring
* Admin-level system management

---

## Dashboard Analytics

The application provides interactive dashboards with insights such as:

* Leave statistics
* Weekly work hour trends
* Attendance summary
* Pending leave requests
* Team timesheet overview
* Leave calendar
* Employee activity overview

---

## Database Collections

* Users
* Attendance
* Timesheet
* Timesheet Manager
* Leave Requests
* Leave Request Manager
* Manager-Employee Mapping

---

## Installation

### Clone the Repository

```bash
git clone https://github.com/your-username/weekday-tracker.git
```

---

### Navigate to the Project

```bash
cd weekday-tracker
```

---

### Install Backend Dependencies

```bash
cd server
npm install
```

---

### Install Frontend Dependencies

```bash
cd ../client
npm install
```

---

## Environment Variables

Create a `.env` file inside the **server** directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

---

## Running the Project

### Start Backend

```bash
cd server
npm start
```

or

```bash
node server.js
```

---

### Start Frontend

```bash
cd client
npm start
```

---

The application will be available at:

```
Frontend: http://localhost:5173
Backend: http://localhost:5000
```

---

## Screenshots

Screenshots added in screenshot section

---

## Future Enhancements

* Email notifications for leave approvals
* Mobile responsive interface
* Export reports to PDF and Excel
* Multi-organization support
* Payroll integration
* Real-time notifications
* Performance analytics
* Dark mode

---

## Learning Outcomes

This project helped strengthen my understanding of:

* Full Stack MERN Development
* RESTful API Development
* MongoDB Database Design
* Authentication and Authorization
* Context API State Management
* Role-Based Access Control
* Dashboard Design
* Data Visualization
* CRUD Operations
* Git and GitHub Workflow

---

## Author

**Amitoj Singh**

B.Tech – Computer Science & Technology

Maharaja Agrasen Institute of Technology (MAIT)

---
