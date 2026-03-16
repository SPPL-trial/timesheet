const express = require('express');
const cors = require('cors');
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// This line fixes the "Cannot GET /" error by serving your index.html file
app.use(express.static(__dirname)); 

// 1. Server-Side Data
const employees = {
    "EMP001": { name: "Rahul Sharma", department: "Engineering", passcode: "1234" },
    "EMP002": { name: "Priya Nair", department: "Design", passcode: "5678" },
    "EMP003": { name: "Arjun Patel", department: "QA", passcode: "4321" }
};

const ADMIN_PASSCODE = "admin123";
let timesheets = []; // In-memory database for testing

// 2. Authentication Routes
app.post('/api/verify', (req, res) => {
    const { code } = req.body;
    if (employees[code]) {
        res.json({ success: true, name: employees[code].name, department: employees[code].department });
    } else {
        res.status(404).json({ success: false, message: "Employee not found" });
    }
});

app.post('/api/login', (req, res) => {
    const { code, passcode } = req.body;
    if (employees[code] && employees[code].passcode === passcode) {
        res.json({ success: true, user: { code, name: employees[code].name, department: employees[code].department }});
    } else {
        res.status(401).json({ success: false, message: "Invalid credentials" });
    }
});

app.post('/api/admin-login', (req, res) => {
    const { passcode } = req.body;
    if (passcode === ADMIN_PASSCODE) {
        res.json({ success: true });
    } else {
        res.status(401).json({ success: false, message: "Invalid admin passcode" });
    }
});

// 3. Timesheet Routes
app.get('/api/timesheets', (req, res) => {
    const { empCode } = req.query;
    if (empCode) {
        // Return only the specific employee's data
        const userSheets = timesheets.filter(t => t.empCode === empCode);
        return res.json(userSheets);
    }
    // Return all data (for Admin)
    res.json(timesheets);
});

app.post('/api/timesheets', (req, res) => {
    const entry = { id: Date.now(), ...req.body };
    timesheets.push(entry);
    res.status(201).json({ success: true, entry });
});

app.put('/api/timesheets/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = timesheets.findIndex(t => t.id === id);
    if (index !== -1) {
        timesheets[index] = { id, ...req.body };
        res.json({ success: true, entry: timesheets[index] });
    } else {
        res.status(404).json({ success: false, message: "Entry not found" });
    }
});

app.delete('/api/timesheets/:id', (req, res) => {
    const id = parseInt(req.params.id);
    timesheets = timesheets.filter(t => t.id !== id);
    res.json({ success: true });
});

// Start the server on port 8080
const PORT = 8080;
app.listen(PORT, () => {
    console.log(`Server running securely on http://localhost:${PORT}`);
});