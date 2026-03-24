const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

// The Google Apps Script Web App URL
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxBxm-8aZpisYNPwhAWKpRFY0ks5wonASMQX6dLAHwWsGO9j13cPp81lEYNSTgZGt9v4A/exec';

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve the Stitch HTML and any static assets
app.use(express.static(path.join(__dirname, 'public')));

// Fetch Portfolio Data from Google Sheets
app.get('/api/portfolio', async (req, res) => {
    try {
        const response = await fetch(GOOGLE_SCRIPT_URL);
        const data = await response.json();
        res.json({ success: true, data });
    } catch (error) {
        console.error('Error fetching from Apps Script:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch portfolio data' });
    }
});

// API Endpoint proxy to Google Apps Script for Form Submission
app.post('/api/submit', async (req, res) => {
    try {
        const { name, email, message } = req.body;

        const response = await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({
                name: name || '',
                email: email || '',
                message: message || ''
            })
        });

        const resultText = await response.text();
        res.json({ success: true, message: 'Data saved successfully!', apps_script_response: resultText });
    } catch (error) {
        console.error('Google Sheets Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

app.listen(port, () => {
    console.log(`Local Server starting...`);
    console.log(`Visit your downloaded Stitch project at: http://localhost:${port}`);
    console.log(`Form data is now linked to your Google Apps Script URL.`);
});
