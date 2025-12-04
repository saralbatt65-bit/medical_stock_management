// Settings & Profile functionality

// DOM elements
const tabItems = document.querySelectorAll('.nav-item');
const tabContents = document.querySelectorAll('.tab-content');
const uploadBtn = document.getElementById('uploadBtn');
const profileUpload = document.getElementById('profileUpload');
const profileImage = document.getElementById('profileImage');
const darkModeToggle = document.getElementById('darkModeToggle');

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    loadPreferences();
});

// Set up event listeners
function setupEventListeners() {
    // Tab navigation
    tabItems.forEach(item => {
        item.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            switchTab(tabId);
        });
    });
    
    // Profile picture upload
    uploadBtn.addEventListener('click', function() {
        profileUpload.click();
    });
    
    profileUpload.addEventListener('change', function() {
        if (this.files && this.files[0]) {
            const reader = new FileReader();
            
            reader.onload = function(e) {
                profileImage.src = e.target.result;
                // In a real application, you would upload this to the server
                alert('Profile picture updated successfully!');
            }
            
            reader.readAsDataURL(this.files[0]);
        }
    });
    
    // Password visibility toggle
    document.querySelectorAll('.toggle-password').forEach(toggle => {
        toggle.addEventListener('click', function() {
            const inputId = this.getAttribute('onclick').match(/'([^']+)'/)[1];
            togglePassword(inputId);
        });
    });
    
    // Form submissions
    document.querySelectorAll('.form-actions .btn-primary').forEach(button => {
        button.addEventListener('click', function() {
            const form = this.closest('form') || this.closest('.profile-section, .account-section');
            if (form) {
                // In a real application, you would submit the form data to the server
                alert('Settings saved successfully!');
            }
        });
    });
    
    // Dark mode toggle
    darkModeToggle.addEventListener('change', function() {
        toggleDarkMode(this.checked);
        savePreference('darkMode', this.checked);
    });
    
    // Other preference toggles
    document.querySelectorAll('.toggle-switch input').forEach(toggle => {
        toggle.addEventListener('change', function() {
            const preferenceName = this.id;
            savePreference(preferenceName, this.checked);
            
            // Special handling for dark mode
            if (preferenceName === 'darkModeToggle') {
                toggleDarkMode(this.checked);
            }
        });
    });
    
    // Select changes
    document.querySelectorAll('select').forEach(select => {
        select.addEventListener('change', function() {
            savePreference(this.id, this.value);
        });
    });
}

// Switch between tabs
function switchTab(tabId) {
    // Remove active class from all tabs and contents
    tabItems.forEach(item => item.classList.remove('active'));
    tabContents.forEach(content => content.classList.remove('active'));
    
    // Add active class to selected tab and content
    document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
    document.getElementById(`${tabId}-tab`).classList.add('active');
}

// Toggle password visibility
function togglePassword(fieldId) {
    const field = document.getElementById(fieldId);
    const icon = field.nextElementSibling;
    
    if (field.type === "password") {
        field.type = "text";
        icon.classList.remove("fa-eye");
        icon.classList.add("fa-eye-slash");
    } else {
        field.type = "password";
        icon.classList.remove("fa-eye-slash");
        icon.classList.add("fa-eye");
    }
}

// Toggle dark mode
function toggleDarkMode(enable) {
    if (enable) {
        document.body.classList.add('dark-mode');
        // Add glowing effect to profile picture
        document.querySelector('.picture-container').style.animation = 'glow 2s infinite alternate';
    } else {
        document.body.classList.remove('dark-mode');
        // Remove glowing effect
        document.querySelector('.picture-container').style.animation = 'none';
    }
}

// Save preference to localStorage
function savePreference(key, value) {
    localStorage.setItem(`medstock_${key}`, JSON.stringify(value));
    console.log(`Preference saved: ${key} = ${value}`);
}

// Load preferences from localStorage
function loadPreferences() {
    // Load dark mode preference
    const darkMode = JSON.parse(localStorage.getItem('medstock_darkModeToggle'));
    if (darkMode !== null) {
        darkModeToggle.checked = darkMode;
        toggleDarkMode(darkMode);
    }
    
    // Load other preferences
    document.querySelectorAll('.toggle-switch input, select').forEach(element => {
        const savedValue = localStorage.getItem(`medstock_${element.id}`);
        if (savedValue !== null) {
            if (element.type === 'checkbox') {
                element.checked = JSON.parse(savedValue);
            } else {
                element.value = JSON.parse(savedValue);
            }
        }
    });
}

// Delete account confirmation
document.querySelector('.btn-danger').addEventListener('click', function() {
    if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
        // In a real application, you would make an API call to delete the account
        alert('Account deleted successfully. You have been logged out.');
        // Redirect to login page
        window.location.href = 'login.html';
    }
});

// Form validation for password change
document.querySelector('#account-tab .btn-primary').addEventListener('click', function(e) {
    e.preventDefault();
    
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    // Simple validation
    if (!currentPassword || !newPassword || !confirmPassword) {
        alert('Please fill in all password fields.');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        alert('New passwords do not match.');
        return;
    }
    
    if (newPassword.length < 8) {
        alert('Password must be at least 8 characters long.');
        return;
    }
    
    // In a real application, you would submit this to the server
    alert('Password updated successfully!');
    
    // Clear the form
    document.getElementById('currentPassword').value = '';
    document.getElementById('newPassword').value = '';
    document.getElementById('confirmPassword').value = '';
});