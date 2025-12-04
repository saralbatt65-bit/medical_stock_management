// Stock List functionality

// Fetched medicine data replacing sample data
let medicines = [];

// DOM elements
const stockGrid = document.getElementById('stockGrid');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const supplierFilter = document.getElementById('supplierFilter');
const sortFilter = document.getElementById('sortFilter');

// Current page and items per page
let currentPage = 1;
const itemsPerPage = 6;
let filteredMedicines = [...medicines];

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    fetchMedicines();
    setupEventListeners();
});

function fetchMedicines() {
    fetch('/api/medicines')
        .then(res => res.json())
        .then(data => {
            if (data.success && data.medicines) {
                // map the database fields to the expected frontend fields
                medicines = data.medicines.map(m => ({
                    id: m.id,
                    name: m.name,
                    batch: m.batch_number,
                    quantity: m.quantity,
                    expiry: m.expiry_date,
                    supplier: m.supplier_name || 'Unknown',
                    category: m.category_name || 'others'
                }));
                filterStock();
            }
        })
        .catch(err => console.error('Error fetching medicines:', err));
}

// Set up event listeners
function setupEventListeners() {
    // Search functionality
    searchInput.addEventListener('input', filterStock);
    
    // Filter functionality
    categoryFilter.addEventListener('change', filterStock);
    supplierFilter.addEventListener('change', filterStock);
    sortFilter.addEventListener('change', filterStock);
    
    // Pagination
    document.getElementById('prevPage').addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderStockGrid();
        }
    });
    
    document.getElementById('nextPage').addEventListener('click', () => {
        const totalPages = Math.ceil(filteredMedicines.length / itemsPerPage);
        if (currentPage < totalPages) {
            currentPage++;
            renderStockGrid();
        }
    });
}

// Filter and sort medicines
function filterStock() {
    const searchTerm = searchInput.value.toLowerCase();
    const category = categoryFilter.value;
    const supplier = supplierFilter.value;
    const sortBy = sortFilter.value;
    
    // Filter medicines
    filteredMedicines = medicines.filter(medicine => {
        const matchesSearch = medicine.name.toLowerCase().includes(searchTerm) || 
                             medicine.batch.toLowerCase().includes(searchTerm);
        const matchesCategory = !category || medicine.category === category;
        const matchesSupplier = !supplier || medicine.supplier.includes(supplier);
        
        return matchesSearch && matchesCategory && matchesSupplier;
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
    
    // Render the grid
    renderStockGrid();
}

// Render stock grid
function renderStockGrid() {
    // Calculate pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedMedicines = filteredMedicines.slice(startIndex, endIndex);
    
    // Clear the grid
    stockGrid.innerHTML = '';
    
    // Render each medicine card
    paginatedMedicines.forEach(medicine => {
        const card = createMedicineCard(medicine);
        stockGrid.appendChild(card);
    });
    
    // Update pagination info
    document.getElementById('currentPage').textContent = currentPage;
    document.getElementById('totalPages').textContent = Math.ceil(filteredMedicines.length / itemsPerPage);
    
    // Add hover effects
    document.querySelectorAll('.stock-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

// Create medicine card element
function createMedicineCard(medicine) {
    // Calculate days until expiry
    const expiryDate = new Date(medicine.expiry);
    const today = new Date();
    const timeDiff = expiryDate.getTime() - today.getTime();
    const daysUntilExpiry = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    // Determine status
    let status, statusClass, quantityClass = '';
    if (daysUntilExpiry < 0) {
        status = "Expired";
        statusClass = "expired";
    } else if (daysUntilExpiry <= 30) {
        status = "Expiring Soon";
        statusClass = "low-stock";
    } else {
        status = "Sufficient";
        statusClass = "sufficient";
    }
    
    // Determine quantity class
    if (medicine.quantity <= 10) {
        quantityClass = "critical";
    } else if (medicine.quantity <= 50) {
        quantityClass = "low";
    }
    
    // Format expiry date
    const formattedExpiry = expiryDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
    
    // Create card element
    const card = document.createElement('div');
    card.className = `stock-card ${statusClass}`;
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
                <label>Quantity</label>
                <span class="quantity ${quantityClass}">${medicine.quantity} units</span>
            </div>
            <div class="detail-item">
                <label>Expiry Date</label>
                <span class="expiry-date ${statusClass}">${formattedExpiry}</span>
            </div>
            <div class="detail-item">
                <label>Supplier</label>
                <span>${medicine.supplier}</span>
            </div>
            <div class="detail-item">
                <label>Category</label>
                <span>${medicine.category.charAt(0).toUpperCase() + medicine.category.slice(1)}</span>
            </div>
        </div>
        <div class="card-actions">
            <button class="btn btn-outline" onclick="editMedicine(${medicine.id})">
                <i class="fas fa-edit"></i> Edit
            </button>
            <button class="btn btn-danger" onclick="deleteMedicine(${medicine.id})">
                <i class="fas fa-trash"></i> Delete
            </button>
        </div>
    `;
    
    return card;
}

// Edit medicine function
function editMedicine(id) {
    window.location.href = 'edit-medicine.html?id=' + id;
}

// Delete medicine function
function deleteMedicine(id) {
    if (confirm('Are you sure you want to delete this medicine? This action cannot be undone.')) {
        fetch('/api/medicines/' + id, { method: 'DELETE' })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    fetchMedicines();
                } else {
                    alert('Delete failed: ' + data.message);
                }
            })
            .catch(err => {
                console.error(err);
                alert('Error deleting medicine');
            });
    }
}

// Initialize with sample data
filterStock();