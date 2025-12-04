// Suppliers Management functionality

// Sample supplier data (in a real app, this would come from a database)
const suppliers = [
    {
        id: 1,
        name: "John Smith",
        company: "MediSupply Distributors",
        email: "john@medisupply.com",
        phone: "+1 (555) 123-4567",
        address: "123 Healthcare Ave, Medical District, MD 12345",
        medicines: ["Paracetamol", "Insulin", "Doxycycline"]
    },
    {
        id: 2,
        name: "Sarah Johnson",
        company: "PharmaHealth Ltd",
        email: "sarah@pharmahealth.com",
        phone: "+1 (555) 987-6543",
        address: "456 Pharma Street, Health City, HC 67890",
        medicines: ["Amoxicillin", "Cetirizine", "Omeprazole"]
    },
    {
        id: 3,
        name: "Michael Brown",
        company: "Global Meds Inc",
        email: "michael@globalmeds.com",
        phone: "+1 (555) 456-7890",
        address: "789 Global Blvd, Medicine Town, MT 11223",
        medicines: ["Ibuprofen", "Aspirin"]
    },
    {
        id: 4,
        name: "Emily Davis",
        company: "HealthPlus Suppliers",
        email: "emily@healthplus.com",
        phone: "+1 (555) 321-0987",
        address: "321 Wellness Way, Care Village, CV 44556",
        medicines: ["Vitamin C", "Multivitamin"]
    },
    {
        id: 5,
        name: "Robert Wilson",
        company: "Prime Pharmaceuticals",
        email: "robert@primepharma.com",
        phone: "+1 (555) 654-3210",
        address: "654 Drug Drive, Pill City, PC 77889",
        medicines: ["Lisinopril", "Metformin", "Atorvastatin"]
    },
    {
        id: 6,
        name: "Lisa Anderson",
        company: "MediCore Solutions",
        email: "lisa@medicore.com",
        phone: "+1 (555) 789-0123",
        address: "987 Core Crescent, Treatment Town, TT 99001",
        medicines: ["Albuterol", "Prednisone", "Levothyroxine"]
    }
];

// DOM elements
const suppliersGrid = document.getElementById('suppliersGrid');
const searchInput = document.getElementById('searchInput');
const sortFilter = document.getElementById('sortFilter');
const supplierModal = document.getElementById('supplierModal');
const supplierForm = document.getElementById('supplierForm');
const modalTitle = document.getElementById('modalTitle');
const closeModal = document.getElementById('closeModal');
const cancelBtn = document.getElementById('cancelBtn');
const addSupplierBtn = document.getElementById('addSupplierBtn');

// Current page and items per page
let currentPage = 1;
const itemsPerPage = 6;
let filteredSuppliers = [...suppliers];
let editingSupplierId = null;

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    renderSuppliersGrid();
    setupEventListeners();
});

// Set up event listeners
function setupEventListeners() {
    // Search functionality
    searchInput.addEventListener('input', filterSuppliers);
    
    // Filter functionality
    sortFilter.addEventListener('change', filterSuppliers);
    
    // Modal events
    addSupplierBtn.addEventListener('click', openAddSupplierModal);
    closeModal.addEventListener('click', closeSupplierModal);
    cancelBtn.addEventListener('click', closeSupplierModal);
    
    // Form submission
    supplierForm.addEventListener('submit', saveSupplier);
    
    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target === supplierModal) {
            closeSupplierModal();
        }
    });
    
    // Pagination
    document.getElementById('prevPage').addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderSuppliersGrid();
        }
    });
    
    document.getElementById('nextPage').addEventListener('click', () => {
        const totalPages = Math.ceil(filteredSuppliers.length / itemsPerPage);
        if (currentPage < totalPages) {
            currentPage++;
            renderSuppliersGrid();
        }
    });
}

// Filter and sort suppliers
function filterSuppliers() {
    const searchTerm = searchInput.value.toLowerCase();
    const sortBy = sortFilter.value;
    
    // Filter suppliers
    filteredSuppliers = suppliers.filter(supplier => {
        const matchesSearch = supplier.name.toLowerCase().includes(searchTerm) || 
                             supplier.company.toLowerCase().includes(searchTerm) ||
                             supplier.medicines.some(med => med.toLowerCase().includes(searchTerm));
        
        return matchesSearch;
    });
    
    // Sort suppliers
    filteredSuppliers.sort((a, b) => {
        switch(sortBy) {
            case 'name':
                return a.name.localeCompare(b.name);
            case 'medicines':
                return b.medicines.length - a.medicines.length;
            case 'company':
                return a.company.localeCompare(b.company);
            default:
                return 0;
        }
    });
    
    // Reset to first page
    currentPage = 1;
    
    // Render the grid
    renderSuppliersGrid();
}

// Render suppliers grid
function renderSuppliersGrid() {
    // Calculate pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedSuppliers = filteredSuppliers.slice(startIndex, endIndex);
    
    // Clear the grid
    suppliersGrid.innerHTML = '';
    
    // Render each supplier card
    paginatedSuppliers.forEach(supplier => {
        const card = createSupplierCard(supplier);
        suppliersGrid.appendChild(card);
    });
    
    // Update pagination info
    document.getElementById('currentPage').textContent = currentPage;
    document.getElementById('totalPages').textContent = Math.ceil(filteredSuppliers.length / itemsPerPage);
    
    // Add hover effects
    document.querySelectorAll('.supplier-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

// Create supplier card element
function createSupplierCard(supplier) {
    // Create card element
    const card = document.createElement('div');
    card.className = 'supplier-card';
    card.innerHTML = `
        <div class="card-header">
            <div>
                <h3>${supplier.name}</h3>
                <p>${supplier.company}</p>
            </div>
            <div class="supplier-icon">
                <i class="fas fa-user-tie"></i>
            </div>
        </div>
        <div class="card-details">
            <div class="detail-item">
                <span class="detail-label">Email:</span>
                <span class="detail-value">${supplier.email}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Phone:</span>
                <span class="detail-value">${supplier.phone}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Address:</span>
                <span class="detail-value">${supplier.address}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Medicines:</span>
                <div class="medicines-list">
                    ${supplier.medicines.map(med => `<span class="medicine-tag">${med}</span>`).join('')}
                </div>
            </div>
        </div>
        <div class="card-actions">
            <button class="btn btn-outline" onclick="viewSupplierDetails(${supplier.id})">
                <i class="fas fa-eye"></i> View Details
            </button>
            <button class="btn btn-primary" onclick="editSupplier(${supplier.id})">
                <i class="fas fa-edit"></i> Edit
            </button>
            <button class="btn btn-danger" onclick="deleteSupplier(${supplier.id})">
                <i class="fas fa-trash"></i> Delete
            </button>
        </div>
    `;
    
    return card;
}

// Open add supplier modal
function openAddSupplierModal() {
    window.location.href = 'add-supplier.php';
}

// Edit supplier function
function editSupplier(id) {
    window.location.href = 'edit-supplier.php?id=' + id;
}

// Delete supplier function
function deleteSupplier(id) {
    if (confirm('Are you sure you want to delete this supplier? This action cannot be undone.')) {
        window.location.href = 'delete-supplier.php?id=' + id;
    }
}

// Close supplier modal
function closeSupplierModal() {
    supplierModal.style.display = 'none';
    supplierForm.reset();
    editingSupplierId = null;
}

// Save supplier (add or edit)
function saveSupplier(e) {
    e.preventDefault();
    
    // Get form values
    const id = document.getElementById('supplierId').value;
    const name = document.getElementById('supplierName').value;
    const company = document.getElementById('companyName').value;
    const email = document.getElementById('contactEmail').value;
    const phone = document.getElementById('contactPhone').value;
    const address = document.getElementById('address').value;
    const medicinesInput = document.getElementById('medicinesSupplied').value;
    
    // Simple validation
    if (!name || !company || !email || !phone || !address) {
        alert('Please fill in all required fields.');
        return;
    }
    
    // Process medicines array
    const medicines = medicinesInput ? medicinesInput.split(',').map(med => med.trim()).filter(med => med) : [];
    
    if (editingSupplierId) {
        // Edit existing supplier
        const index = suppliers.findIndex(s => s.id === parseInt(editingSupplierId));
        if (index !== -1) {
            suppliers[index] = {
                id: parseInt(editingSupplierId),
                name,
                company,
                email,
                phone,
                address,
                medicines
            };
        }
        alert('Supplier updated successfully!');
    } else {
        // Add new supplier
        const newId = suppliers.length > 0 ? Math.max(...suppliers.map(s => s.id)) + 1 : 1;
        suppliers.push({
            id: newId,
            name,
            company,
            email,
            phone,
            address,
            medicines
        });
        alert('Supplier added successfully!');
    }
    
    // Close modal and refresh grid
    closeSupplierModal();
    filterSuppliers();
}

// View supplier details
function viewSupplierDetails(id) {
    const supplier = suppliers.find(s => s.id === id);
    if (!supplier) return;
    
    alert(`Supplier Details:

Name: ${supplier.name}
Company: ${supplier.company}
Email: ${supplier.email}
Phone: ${supplier.phone}
Address: ${supplier.address}

Medicines Supplied:
${supplier.medicines.join(', ')}`);
}

// Initialize with sample data
filterSuppliers();