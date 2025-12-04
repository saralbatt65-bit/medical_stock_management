// Sales Report functionality

// Sample sales data (in a real app, this would come from a database)
const salesData = {
    daily: [1200, 1900, 1500, 2200, 1800, 2400, 2100],
    medicines: {
        labels: ['Paracetamol', 'Amoxicillin', 'Ibuprofen', 'Vitamin C', 'Insulin', 'Cetirizine'],
        data: [1250, 850, 920, 420, 180, 650]
    },
    transactions: [
        { id: 'TXN001', customer: 'John Doe', medicine: 'Paracetamol', quantity: 20, amount: 12.50, date: '2025-10-08 14:30' },
        { id: 'TXN002', customer: 'Jane Smith', medicine: 'Amoxicillin', quantity: 15, amount: 22.75, date: '2025-10-08 13:45' },
        { id: 'TXN003', customer: 'Robert Johnson', medicine: 'Ibuprofen', quantity: 30, amount: 18.00, date: '2025-10-08 12:15' },
        { id: 'TXN004', customer: 'Emily Davis', medicine: 'Vitamin C', quantity: 10, amount: 15.50, date: '2025-10-08 11:30' },
        { id: 'TXN005', customer: 'Michael Brown', medicine: 'Insulin', quantity: 5, amount: 45.00, date: '2025-10-08 10:45' },
        { id: 'TXN006', customer: 'Sarah Wilson', medicine: 'Cetirizine', quantity: 25, amount: 19.75, date: '2025-10-08 09:20' },
        { id: 'TXN007', customer: 'David Miller', medicine: 'Paracetamol', quantity: 15, amount: 9.38, date: '2025-10-08 08:50' },
        { id: 'TXN008', customer: 'Lisa Anderson', medicine: 'Amoxicillin', quantity: 20, amount: 30.33, date: '2025-10-08 07:45' }
    ]
};

// DOM elements
const transactionsBody = document.getElementById('transactionsBody');
const startDateInput = document.getElementById('startDate');
const endDateInput = document.getElementById('endDate');
const applyDateRangeBtn = document.getElementById('applyDateRange');

// Chart instances
let salesChart = null;
let topSellingChart = null;

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    initCounters();
    renderTransactions();
    initCharts();
    setupEventListeners();
});

// Set up event listeners
function setupEventListeners() {
    applyDateRangeBtn.addEventListener('click', updateReport);
    
    // Add hover effects to summary cards
    document.querySelectorAll('.summary-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
    
    // Add hover effects to chart containers
    document.querySelectorAll('.chart-container').forEach(container => {
        container.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        
        container.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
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

// Simple counter animation for numbers
function animateCounter(element, target, duration) {
    const start = 0;
    const increment = target / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (element.textContent.includes('₹')) {
            element.textContent = '₹' + Math.floor(current).toLocaleString();
        } else {
            element.textContent = Math.floor(current);
        }
        
        if (current >= target) {
            if (element.textContent.includes('₹')) {
                element.textContent = '₹' + target.toLocaleString();
            } else {
                element.textContent = target;
            }
            clearInterval(timer);
        }
    }, 16);
}

// Render transactions table
function renderTransactions() {
    transactionsBody.innerHTML = '';
    
    salesData.transactions.forEach(transaction => {
        const row = document.createElement('div');
        row.className = 'transaction-row';
        row.innerHTML = `
            <div>${transaction.id}</div>
            <div>${transaction.customer}</div>
            <div>${transaction.medicine}</div>
            <div>${transaction.quantity}</div>
            <div>₹${transaction.amount.toFixed(2)}</div>
            <div>${transaction.date}</div>
        `;
        transactionsBody.appendChild(row);
    });
}

// Initialize charts
function initCharts() {
    // Sales trend chart
    const salesCtx = document.getElementById('salesChart').getContext('2d');
    salesChart = new Chart(salesCtx, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Daily Sales (₹)',
                data: salesData.daily,
                borderColor: '#00c6ff',
                backgroundColor: 'rgba(0, 198, 255, 0.1)',
                borderWidth: 3,
                pointBackgroundColor: '#00f0a0',
                pointRadius: 5,
                pointHoverRadius: 7,
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#f0f0f0'
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: '#a0a0b0'
                    }
                },
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: '#a0a0b0'
                    }
                }
            }
        }
    });
    
    // Top selling medicines chart
    const topSellingCtx = document.getElementById('topSellingChart').getContext('2d');
    topSellingChart = new Chart(topSellingCtx, {
        type: 'bar',
        data: {
            labels: salesData.medicines.labels,
            datasets: [{
                label: 'Units Sold',
                data: salesData.medicines.data,
                backgroundColor: [
                    'rgba(0, 198, 255, 0.7)',
                    'rgba(0, 240, 160, 0.7)',
                    'rgba(138, 43, 226, 0.7)',
                    'rgba(255, 215, 0, 0.7)',
                    'rgba(255, 77, 77, 0.7)',
                    'rgba(128, 0, 128, 0.7)'
                ],
                borderColor: [
                    'rgba(0, 198, 255, 1)',
                    'rgba(0, 240, 160, 1)',
                    'rgba(138, 43, 226, 1)',
                    'rgba(255, 215, 0, 1)',
                    'rgba(255, 77, 77, 1)',
                    'rgba(128, 0, 128, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: '#a0a0b0'
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: '#a0a0b0'
                    }
                }
            }
        }
    });
}

// Update report based on date range
function updateReport() {
    const startDate = startDateInput.value;
    const endDate = endDateInput.value;
    
    if (new Date(startDate) > new Date(endDate)) {
        alert('Start date cannot be after end date.');
        return;
    }
    
    // In a real application, you would fetch new data based on the date range
    alert(`Report updated for period: ${startDate} to ${endDate}\nIn a real application, this would fetch new data.`);
}

// Simulate real-time updates (in a real app, this would come from a server)
setInterval(() => {
    // This is just a simulation - in a real app you would fetch updated data
    console.log('Checking for sales updates...');
}, 60000); // Check every minute