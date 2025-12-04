// Expiry Alerts functionality

// Sample medicine data (in a real app, this would come from a database)
const medicines = [
    {
        id: 1,
        name: "Paracetamol",
        batch: "PC12345",
        expiry: "2026-05-15",
        supplier: "MediSupply Distributors",
        quantity: 150
    },
    {
        id: 2,
        name: "Amoxicillin",
        batch: "AM67890",
        expiry: "2025-10-15",
        supplier: "PharmaHealth Ltd",
        quantity: 75
    },
    {
        id: 3,
        name: "Ibuprofen",
        batch: "IB54321",
        expiry: "2025-10-10",
        supplier: "Global Meds Inc",
        quantity: 200
    },
    {
        id: 4,
        name: "Vitamin C",
        batch: "VC98765",
        expiry: "2025-11-10",
        supplier: "HealthPlus Suppliers",
        quantity: 30
    },
    {
        id: 5,
        name: "Insulin",
        batch: "IN11223",
        expiry: "2025-10-05",
        supplier: "MediSupply Distributors",
        quantity: 5
    },
    {
        id: 6,
        name: "Cetirizine",
        batch: "CE44556",
        expiry: "2027-01-15",
        supplier: "PharmaHealth Ltd",
        quantity: 85
    },
    {
        id: 7,
        name: "Aspirin",
        batch: "AS77889",
        expiry: "2025-09-30",
        supplier: "Global Meds Inc",
        quantity: 120
    },
    {
        id: 8,
        name: "Multivitamin",
        batch: "MV99001",
        expiry: "2026-03-12",
        supplier: "HealthPlus Suppliers",
        quantity: 45
    },
    {
        id: 9,
        name: "Doxycycline",
        batch: "DX22334",
        expiry: "2025-08-20",
        supplier: "MediSupply Distributors",
        quantity: 60
    },
    {
        id: 10,
        name: "Omeprazole",
        batch: "OM55667",
        expiry: "2025-12-01",
        supplier: "PharmaHealth Ltd",
        quantity: 90
    }
];

// DOM elements
const expiryGrid = document.getElementById('expiryGrid');
const searchInput = document.getElementById('searchInput');
const timeFilter = document.getElementById('timeFilter');
const sortFilter = document.getElementById('sortFilter');

// Current page and items per page
let currentPage = 1;
const itemsPerPage = 6;
let filteredMedicines = [...medicines];

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    updateSummaryCards();
    renderExpiryGrid();
    setupEventListeners();
});

// Set up event listeners
function setupEventListeners() {
    // Search functionality
    searchInput.addEventListener('input', filterExpiry);
    
    // Filter functionality
    timeFilter.addEventListener('change', filterExpiry);
    sortFilter.addEventListener('change', filterExpiry);
    
    // Pagination
    document.getElementById('prevPage').addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderExpiryGrid();
        }
    });
    
    document.getElementById('nextPage').addEventListener('click', () => {
        const totalPages = Math.ceil(filteredMedicines.length / itemsPerPage);
        if (currentPage < totalPages) {
            currentPage++;
            renderExpiryGrid();
        }
    });
}

// Update summary cards
function updateSummaryCards() {
    const today = new Date();
    
    // Calculate counts
    let expiredCount = 0;
    let expiringSoonCount = 0;
    let expiringThisMonthCount = 0;
    
    medicines.forEach(medicine => {
        const expiryDate = new Date(medicine.expiry);
        const timeDiff = expiryDate.getTime() - today.getTime();
        const daysUntilExpiry = Math.ceil(timeDiff / (1000 * 3600 * 24));
        
        if (daysUntilExpiry < 0) {
            expiredCount++;
        } else if (daysUntilExpiry <= 30) {
            expiringSoonCount++;
        }
        
        // Check if expiring this month
        if (expiryDate.getMonth() === today.getMonth() && 
            expiryDate.getFullYear() === today.getFullYear() &&
            daysUntilExpiry >= 0) {
            expiringThisMonthCount++;
        }
    });
    
    // Update DOM
    document.getElementById('expiredCount').textContent = expiredCount;
    document.getElementById('expiringSoonCount').textContent = expiringSoonCount;
    document.getElementById('expiringThisMonthCount').textContent = expiringThisMonthCount;
}

// Filter and sort medicines
function filterExpiry() {
    const searchTerm = searchInput.value.toLowerCase();
    const timeRange = timeFilter.value;
    const sortBy = sortFilter.value;
    const today = new Date();
    
    // Filter medicines
    filteredMedicines = medicines.filter(medicine => {
        const matchesSearch = medicine.name.toLowerCase().includes(searchTerm) || 
                             medicine.batch.toLowerCase().includes(searchTerm);
        
        // Time range filter
        const expiryDate = new Date(medicine.expiry);
        const timeDiff = expiryDate.getTime() - today.getTime();
        const daysUntilExpiry = Math.ceil(timeDiff / (1000 * 3600 * 24));
        
        let matchesTimeRange = true;
        switch(timeRange) {
            case 'expired':
                matchesTimeRange = daysUntilExpiry < 0;
                break;
            case '30days':
                matchesTimeRange = daysUntilExpiry >= 0 && daysUntilExpiry <= 30;
                break;
            case 'thisMonth':
                matchesTimeRange = expiryDate.getMonth() === today.getMonth() && 
                                  expiryDate.getFullYear() === today.getFullYear() &&
                                  daysUntilExpiry >= 0;
                break;
            default:
                // 'all' - show all expired/expiring
                matchesTimeRange = daysUntilExpiry < 30;
        }
        
        return matchesSearch && matchesTimeRange;
    });
    
    // Sort medicines
    filteredMedicines.sort((a, b) => {
        const expiryDateA = new Date(a.expiry);
        const expiryDateB = new Date(b.expiry);
        const daysA = Math.ceil((expiryDateA.getTime() - new Date().getTime()) / (1000 * 3600 * 24));
        const daysB = Math.ceil((expiryDateB.getTime() - new Date().getTime()) / (1000 * 3600 * 24));
        
        switch(sortBy) {
            case 'expiry':
                return expiryDateA - expiryDateB;
            case 'name':
                return a.name.localeCompare(b.name);
            case 'days':
                return daysA - daysB;
            default:
                return 0;
        }
    });
    
    // Reset to first page
    currentPage = 1;
    
    // Render the grid
    renderExpiryGrid();
}

// Render expiry grid
function renderExpiryGrid() {
    // Calculate pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedMedicines = filteredMedicines.slice(startIndex, endIndex);
    
    // Clear the grid
    expiryGrid.innerHTML = '';
    
    // Render each medicine card
    paginatedMedicines.forEach(medicine => {
        const card = createExpiryCard(medicine);
        expiryGrid.appendChild(card);
    });
    
    // Update pagination info
    document.getElementById('currentPage').textContent = currentPage;
    document.getElementById('totalPages').textContent = Math.ceil(filteredMedicines.length / itemsPerPage);
    
    // Add hover effects
    document.querySelectorAll('.expiry-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

// Create expiry card element
function createExpiryCard(medicine) {
    // Calculate days until expiry
    const expiryDate = new Date(medicine.expiry);
    const today = new Date();
    const timeDiff = expiryDate.getTime() - today.getTime();
    const daysUntilExpiry = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    // Determine status
    let status, statusClass, daysClass, progressClass;
    if (daysUntilExpiry < 0) {
        status = "Expired";
        statusClass = "expired";
        daysClass = "expired";
        progressClass = "expired";
    } else if (daysUntilExpiry <= 30) {
        status = "Expiring Soon";
        statusClass = "expiring-soon";
        daysClass = "expiring-soon";
        progressClass = "expiring-soon";
    } else {
        status = "Safe";
        statusClass = "safe";
        daysClass = "safe";
        progressClass = "safe";
    }
    
    // Format expiry date
    const formattedExpiry = expiryDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
    
    // Create card element
    const card = document.createElement('div');
    card.className = `expiry-card ${statusClass}`;
    card.innerHTML = `
        <div class="card-header">
            <div>
                <h3>${medicine.name}</h3>
                <p>Batch: ${medicine.batch}</p>
            </div>
            <span class="status-badge ${statusClass}">${status}</span>
        </div>
        <div class="card-details">
            <div class="detail-item">
                <label>Expiry Date</label>
                <span>${formattedExpiry}</span>
            </div>
            <div class="detail-item">
                <label>Days Left</label>
                <span class="days-left ${daysClass}">
                    ${daysUntilExpiry < 0 ? 'Expired' : daysUntilExpiry + ' days'}
                </span>
            </div>
            <div class="detail-item">
                <label>Supplier</label>
                <span>${medicine.supplier}</span>
            </div>
            <div class="detail-item">
                <label>Quantity</label>
                <span>${medicine.quantity} units</span>
            </div>
        </div>
        <div class="progress-container">
            <div class="progress-label">
                <span>Expiry Progress</span>
                <span>${daysUntilExpiry < 0 ? '100%' : Math.max(0, Math.min(100, 100 - (daysUntilExpiry / 365 * 100))).toFixed(0) + '%'}</span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill ${progressClass}" style="width: ${daysUntilExpiry < 0 ? '100%' : Math.max(0, Math.min(100, 100 - (daysUntilExpiry / 365 * 100))) + '%'}"></div>
            </div>
        </div>
        <div class="card-actions">
            <button class="btn btn-outline" onclick="disposeMedicine(${medicine.id})">
                <i class="fas fa-trash-alt"></i> Dispose
            </button>
            <button class="btn btn-primary" onclick="viewDetails(${medicine.id})">
                <i class="fas fa-eye"></i> View Details
            </button>
        </div>
    `;
    
    return card;
}

// Dispose medicine function
function disposeMedicine(id) {
    if (confirm('Are you sure you want to mark this medicine as disposed?')) {
        alert(`Medicine with ID: ${id} marked as disposed.\nIn a real application, this would update the database.`);
        // In a real app, you would make an API call to update the medicine status
    }
}

// View details function
function viewDetails(id) {
    alert(`View details for medicine with ID: ${id}\nIn a real application, this would show detailed information.`);
}

// Initialize with sample data
filterExpiry();