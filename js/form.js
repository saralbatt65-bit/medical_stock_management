// Form functionality

// Reset form function
function resetForm() {
    document.getElementById('medicineForm').reset();
    
    // Reset floating labels
    document.querySelectorAll('.input-icon.floating input, .input-icon.floating select').forEach(element => {
        const label = element.nextElementSibling;
        if (label && label.tagName === 'LABEL') {
            if (element.value === '') {
                label.style.top = '15px';
                label.style.fontSize = '0.9rem';
                label.style.color = '#a0a0b0';
            }
        }
    });
}

// Handle form submission
document.addEventListener('DOMContentLoaded', function() {
    const medicineForm = document.getElementById('medicineForm');
    
    if (medicineForm) {
        medicineForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form values
            const medicineName = document.getElementById('medicineName').value;
            const batchNo = document.getElementById('batchNo').value;
            const quantity = document.getElementById('quantity').value;
            const expiryDate = document.getElementById('expiryDate').value;
            const supplierName = document.getElementById('supplierName').value;
            const price = document.getElementById('price').value;
            const category = document.getElementById('category').value;
            
            // Simple validation
            if (!medicineName || !batchNo || !quantity || !expiryDate || !supplierName || !price || !category) {
                alert('Please fill in all fields.');
                return;
            }
            
            // In a real application, you would send this data to a server
            alert('Medicine added successfully!');
            resetForm();
        });
    }
    
    // Floating label functionality
    document.querySelectorAll('.input-icon.floating input, .input-icon.floating select').forEach(element => {
        const label = element.nextElementSibling;
        
        if (label && label.tagName === 'LABEL') {
            // Set initial state
            if (element.value !== '') {
                label.style.top = '8px';
                label.style.fontSize = '0.8rem';
                label.style.color = '#00c6ff';
            }
            
            // Focus event
            element.addEventListener('focus', function() {
                label.style.top = '8px';
                label.style.fontSize = '0.8rem';
                label.style.color = '#00c6ff';
            });
            
            // Blur event
            element.addEventListener('blur', function() {
                if (this.value === '') {
                    label.style.top = '15px';
                    label.style.fontSize = '0.9rem';
                    label.style.color = '#a0a0b0';
                }
            });
            
            // Input event for dynamic updates
            element.addEventListener('input', function() {
                if (this.value !== '') {
                    label.style.top = '8px';
                    label.style.fontSize = '0.8rem';
                    label.style.color = '#00c6ff';
                } else if (document.activeElement !== this) {
                    label.style.top = '15px';
                    label.style.fontSize = '0.9rem';
                    label.style.color = '#a0a0b0';
                }
            });
        }
    });
    
    // Add ripple effect to buttons
    document.querySelectorAll('.btn-primary').forEach(button => {
        button.addEventListener('click', function(e) {
            // Create ripple element
            const ripple = document.createElement('span');
            ripple.classList.add('ripple');
            
            // Position ripple
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            // Style ripple
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            
            // Add ripple to button
            this.appendChild(ripple);
            
            // Remove ripple after animation
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
});