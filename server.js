const express = require('express');
const path = require('path');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static directories safely
app.use('/css', express.static(path.join(__dirname, 'css')));
app.use('/js', express.static(path.join(__dirname, 'js')));
app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.use('/includes', express.static(path.join(__dirname, 'includes')));

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/medicines', require('./routes/medicines'));
app.use('/api/dashboard', require('./routes/dashboard'));

// Serve HTML files safely (handles both /file and /file.html)
app.use((req, res, next) => {
    // Skip API, CSS, JS routes etc
    if (req.path.startsWith('/api/') || req.path.startsWith('/css/') || req.path.startsWith('/js/') || req.path.startsWith('/assets/')) {
        return next();
    }
    
    // Check if it's explicitly requesting an HTML file
    if (req.path.endsWith('.html')) {
        return res.sendFile(path.join(__dirname, req.path));
    }
    
    // Attempt to resolve extensionless paths to .html
    const htmlPath = path.join(__dirname, req.path + '.html');
    require('fs').stat(htmlPath, (err, stats) => {
        if (!err && stats.isFile()) {
            return res.sendFile(htmlPath);
        }
        next();
    });
});

// Root fallback to index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
