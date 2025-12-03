const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const upload = multer({ dest: 'uploads/' });

app.use(cors());
app.use(express.static('public'));
app.use(express.json());

// Upload contract file
app.post('/api/upload', upload.single('contractFile'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    res.json({ filename: req.file.filename, originalname: req.file.originalname });
});

// Parse contract file (stub for now)
app.post('/api/parse', (req, res) => {
    // TODO: Integrate OCR/AI logic here
    // For now, just return dummy matrix data
    res.json({
        regulatory: [{ requirement: "E-Verify", description: "Check eligibility", party: "HR", due: "" }],
        insurance: [],
        technical: [],
        commercial: []
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));