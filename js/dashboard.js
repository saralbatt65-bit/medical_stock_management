// Dashboard functionality

// Simple counter animation for numbers
function animateCounter(element, target, duration) {
    const start = 0;
    const increment = target / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        element.textContent = Math.floor(current);
        
        if (current >= target) {
            element.textContent = target;
            clearInterval(timer);
        }
    }, 16);
}

// Initialize counter animations
function initCounters() {
    const counters = document.querySelectorAll('.counter');
    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'));
        if (target) {
            animateCounter(counter, target, 2000);
        }
    });
}

// Card hover effects
document.querySelectorAll('.stat-card, .action-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-5px)';
    });
    
    card.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0)';
    });
});

// Search functionality
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.querySelector('.search-bar input');
    
    if (searchInput) {
        searchInput.addEventListener('focus', function() {
            this.parentElement.style.transform = 'scale(1.02)';
        });
        
        searchInput.addEventListener('blur', function() {
            this.parentElement.style.transform = 'scale(1)';
        });
    }
    
    // Fetch dashboard stats from backend
    fetch('/api/dashboard/stats')
        .then(res => res.json())
        .then(data => {
            if (data.success && data.stats) {
                const counters = document.querySelectorAll('.counter');
                // Assume order matches the DOM for simplicity, or we should use data attributes to map them
                // Total Medicines
                if (counters[0]) counters[0].setAttribute('data-target', data.stats.total_medicines || 0);
                // Low Stock
                if (counters[1]) counters[1].setAttribute('data-target', data.stats.low_stock || 0);
                // Expired Medicines
                if (counters[2]) counters[2].setAttribute('data-target', data.stats.expiring_soon || 0); // we use expiring soon here for now
                // Total Suppliers
                if (counters[3]) counters[3].setAttribute('data-target', data.stats.total_suppliers || 0);
                
                initCounters();
            } else {
                initCounters(); // fallback
            }
        })
        .catch(err => {
            console.error('Error fetching dashboard stats:', err);
            initCounters(); // fallback to default
        });
});

// Simulate real-time updates (in a real app, this would come from a server)
setInterval(() => {
    // In a real app you would fetch updated data
}, 30000); // Check every 30 seconds