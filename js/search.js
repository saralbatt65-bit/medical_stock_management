// Search & Filter functionality

// Sample medicine data (in a real app, this would come from a database)
const medicines = [
    {
        id: 1,
        name: "Paracetamol",
        batch: "PC12345",
        category: "analgesics",
        supplier: "MediSupply Distributors",
        quantity: 150,
        expiry: "2026-05-15",
        price: 0.50
    },
    {
        id: 2,
        name: "Amoxicillin",
        batch: "AM67890",
        category: "antibiotics",
        supplier: "PharmaHealth Ltd",
        quantity: 75,
        expiry: "2025-12-30",
        price: 1.25
    },
    {
        id: 3,
        name: "Ibuprofen",
        batch: "IB54321",
        category: "analgesics",
        supplier: "Global Meds Inc",
        quantity: 200,
        expiry: "2026-08-22",
        price: 0.75
    },
    {
        id: 4,
        name: "Vitamin C",
        batch: "VC98765",
        category: "vitamins",
        supplier: "HealthPlus Suppliers",
        quantity: 30,
        expiry: "2025-11-10",
        price: 0.90
    },
    {
        id: 5,
        name: "Insulin",
        batch: "IN11223",
        category: "others",
        supplier: "MediSupply Distributors",
        quantity: 5,
        expiry: "2025-10-20",
        price: 8.50
    },
    {
        id: 6,
        name: "Cetirizine",
        batch: "CE44556",
        category: "antipyretics",
        supplier: "PharmaHealth Ltd",
        quantity: 85,
        expiry: "2027-01-15",
        price: 0.65
    },
    {
        id: 7,
        name: "Aspirin",
        batch: "AS77889",
        category: "analgesics",
        supplier: "Global Meds Inc",
        quantity: 120,
        expiry: "2025-09-30",
        price: 0.40
    },
    {
        id: 8,
        name: "Multivitamin",
        batch: "MV99001",
        category: "vitamins",
        supplier: "HealthPlus Suppliers",
        quantity: 45,
        expiry: "2026-03-12",
        price: 1.10
    },
    {
        id: 9,
        name: "Doxycycline",
        batch: "DX22334",
        category: "antibiotics",
        supplier: "MediSupply Distributors",
        quantity: 60,
        expiry: "2025-08-20",
        price: 2.25
    },
    {
        id: 10,
        name: "Omeprazole",
        batch: "OM55667",
        category: "others",
        supplier: "PharmaHealth Ltd",
        quantity: 90,
        expiry: "2025-12-01",
        price: 0.85
    },
    {
        id: 11,
        name: "Lisinopril",
        batch: "LS88990",
        category: "others",
        supplier: "Global Meds Inc",
        quantity: 25,
        expiry: "2026-07-15",
        price: 0.95
    },
    {
        id: 12,
        name: "Metformin",
        batch: "MT11223",
        category: "others",
        supplier: "HealthPlus Suppliers",
        quantity: 110,
        expiry: "2026-02-28",
        price: 0.35
    }
];

// DOM elements
const resultsGrid = document.getElementById('resultsGrid');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const supplierFilter = document.getElementById('supplierFilter');
const availabilityFilter = document.getElementById('availabilityFilter');
const expiryFilter = document.getElementById('expiryFilter');
const sortFilter = document.getElementById('sortFilter');
const resetFiltersBtn = document.getElementById('resetFilters');
const resultCount = document.getElementById('resultCount');

// Current page and items per page
let currentPage = 1;
const itemsPerPage = 8;
let filteredMedicines = [...medicines];

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    renderResults();
    setupEventListeners();
});

// Set up event listeners
function setupEventListeners() {
    // Search functionality
    searchInput.addEventListener('input', filterResults);
    
    // Filter functionality
    categoryFilter.addEventListener('change', filterResults);
    supplierFilter.addEventListener('change', filterResults);
    availabilityFilter.addEventListener('change', filterResults);
    expiryFilter.addEventListener('change', filterResults);
    sortFilter.addEventListener('change', filterResults);
    
    // Reset filters
    resetFiltersBtn.addEventListener('click', resetFilters);
    
    // Pagination
    document.getElementById('prevPage').addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderResults();
        }
    });
    
    document.getElementById('nextPage').addEventListener('click', () => {
        const totalPages = Math.ceil(filteredMedicines.length / itemsPerPage);
        if (currentPage < totalPages) {
            currentPage++;
            renderResults();
        }
    });
    
    // Global search
    document.getElementById('globalSearch').addEventListener('keyup', function(e) {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
}

// Perform search and redirect to results page
function performSearch() {
    const searchTerm = document.getElementById('globalSearch').value;
    if (searchTerm.trim() !== '') {
        window.location.href = 'search-results.php?q=' + encodeURIComponent(searchTerm);
    }
}

// Filter and sort medicines
function filterResults() {
    const searchTerm = searchInput.value.toLowerCase();
    const category = categoryFilter.value;
    const supplier = supplierFilter.value;
    const availability = availabilityFilter.value;
    const expiry = expiryFilter.value;
    const sortBy = sortFilter.value;
    
    // Filter medicines
    filteredMedicines = medicines.filter(medicine => {
        // Search term filter
        const matchesSearch = medicine.name.toLowerCase().includes(searchTerm) || 
                             medicine.batch.toLowerCase().includes(searchTerm) ||
                             medicine.supplier.toLowerCase().includes(searchTerm);
        
        // Category filter
        const matchesCategory = !category || medicine.category === category;
        
        // Supplier filter
        const matchesSupplier = !supplier || medicine.supplier.includes(supplier);
        
        // Availability filter
        let matchesAvailability = true;
        if (availability) {
            if (availability === 'sufficient') {
                matchesAvailability = medicine.quantity > 50;
            } else if (availability === 'low') {
                matchesAvailability = medicine.quantity > 10 && medicine.quantity <= 50;
            } else if (availability === 'critical') {
                matchesAvailability = medicine.quantity > 0 && medicine.quantity <= 10;
            } else if (availability === 'out') {
                matchesAvailability = medicine.quantity === 0;
            }
        }
        
        // Expiry filter
        let matchesExpiry = true;
        if (expiry) {
            const expiryDate = new Date(medicine.expiry);
            const today = new Date();
            const timeDiff = expiryDate.getTime() - today.getTime();
            const daysUntilExpiry = Math.ceil(timeDiff / (1000 * 3600 * 24));
            
            if (expiry === 'safe') {
                matchesExpiry = daysUntilExpiry > 180;
            } else if (expiry === 'soon') {
                matchesExpiry = daysUntilExpiry > 30 && daysUntilExpiry <= 180;
            } else if (expiry === 'critical') {
                matchesExpiry = daysUntilExpiry > 0 && daysUntilExpiry <= 30;
            } else if (expiry === 'expired') {
                matchesExpiry = daysUntilExpiry < 0;
            }
        }
        
        return matchesSearch && matchesCategory && matchesSupplier && matchesAvailability && matchesExpiry;
    });
    
    // Sort medicines
    filteredMedicines.sort((a, b) => {
        switch(sortBy) {
            case 'name':
                return a.name.localeCompare(b.name);
            case 'expiry':
                return new Date(a.expiry) - new Date(b.expiry);
            case 'quantity':
                return b.quantity - a.quantity;
            case 'category':
                return a.category.localeCompare(b.category);
            default:
                return 0;
        }
    });
    
    // Reset to first page
    currentPage = 1;
    
    // Render the results
    renderResults();
}

// Render results grid
function renderResults() {
    // Calculate pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedMedicines = filteredMedicines.slice(startIndex, endIndex);
    
    // Clear the grid
    resultsGrid.innerHTML = '';
    
    // Update result count
    resultCount.textContent = filteredMedicines.length;
    
    // Show no results message if needed
    if (filteredMedicines.length === 0) {
        document.getElementById('noResults').style.display = 'block';
        return;
    } else {
        document.getElementById('noResults').style.display = 'none';
    }
    
    // Render each medicine card
    paginatedMedicines.forEach(medicine => {
        const card = createResultCard(medicine);
        resultsGrid.appendChild(card);
    });
    
    // Update pagination info
    document.getElementById('currentPage').textContent = currentPage;
    document.getElementById('totalPages').textContent = Math.ceil(filteredMedicines.length / itemsPerPage);
    
    // Add hover effects
    document.querySelectorAll('.result-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

// Create result card element
function createResultCard(medicine) {
    // Calculate days until expiry
    const expiryDate = new Date(medicine.expiry);
    const today = new Date();
    const timeDiff = expiryDate.getTime() - today.getTime();
    const daysUntilExpiry = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    // Determine availability status
    let availabilityStatus, availabilityClass;
    if (medicine.quantity > 50) {
        availabilityStatus = "Sufficient";
        availabilityClass = "sufficient";
    } else if (medicine.quantity > 10) {
        availabilityStatus = "Low Stock";
        availabilityClass = "low-stock";
    } else {
        availabilityStatus = "Critical";
        availabilityClass = "critical";
    }
    
    // Format expiry date
    const formattedExpiry = expiryDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
    
    // Create card element
    const card = document.createElement('div');
    card.className = `result-card ${availabilityClass}`;
    card.innerHTML = `
        <div class="card-header">
            <div>
                <h3>${medicine.name}</h3>
                <p>Batch: ${medicine.batch}</p>
            </div>
            <span class="status-badge ${availabilityClass}">${availabilityStatus}</span>
        </div>
        <div class="card-details">
            <div class="detail-item">
                <label>Category</label>
                <span>${medicine.category.charAt(0).toUpperCase() + medicine.category.slice(1)}</span>
            </div>
            <div class="detail-item">
                <label>Supplier</label>
                <span>${medicine.supplier}</span>
            </div>
            <div class="detail-item">
                <label>Quantity</label>
                <span class="quantity ${availabilityClass}">${medicine.quantity} units</span>
            </div>
            <div class="detail-item">
                <label>Expiry Date</label>
                <span>${formattedExpiry}</span>
            </div>
            <div class="detail-item">
                <label>Price</label>
                <span>₹${medicine.price.toFixed(2)}</span>
            </div>
            <div class="detail-item">
                <label>Days Left</label>
                <span>${daysUntilExpiry < 0 ? 'Expired' : daysUntilExpiry + ' days'}</span>
            </div>
        </div>
        <div class="card-actions">
            <button class="btn btn-outline" onclick="viewDetails(${medicine.id})">
                <i class="fas fa-eye"></i> View
            </button>
            <button class="btn btn-primary" onclick="editMedicine(${medicine.id})">
                <i class="fas fa-edit"></i> Edit
            </button>
        </div>
    `;
    
    return card;
}

// Reset all filters
function resetFilters() {
    searchInput.value = '';
    categoryFilter.value = '';
    supplierFilter.value = '';
    availabilityFilter.value = '';
    expiryFilter.value = '';
    sortFilter.value = 'name';
    
    // Re-filter results
    filterResults();
}

// View details function
function viewDetails(id) {
    const medicine = medicines.find(m => m.id === id);
    if (!medicine) return;
    
    alert(`Medicine Details:

Name: ${medicine.name}
Batch: ${medicine.batch}
Category: ${medicine.category}
Supplier: ${medicine.supplier}
Quantity: ${medicine.quantity}
Expiry: ${medicine.expiry}
Price: ₹${medicine.price.toFixed(2)}`);
}

// Edit medicine function
function editMedicine(id) {
    window.location.href = 'edit-medicine.php?id=' + id;
}

// Initialize with sample data
filterResults();