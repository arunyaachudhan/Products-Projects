function updateVendorSummaryCounts() {
    const activeCountLabel = document.getElementById('active-vendors-count');
    const pendingCountLabel = document.getElementById('pending-vendors-count');
    const activeUnit = window.getActiveBusinessUnit ? window.getActiveBusinessUnit() : window.activeBusinessUnit;
    const defaultUnit = window.BUSINESS_UNITS ? window.BUSINESS_UNITS[0] : '';
    const filteredVendors = window.vendors.filter(vendor => (vendor.businessUnit || defaultUnit) === activeUnit);

    if (activeCountLabel) {
        activeCountLabel.textContent = filteredVendors.filter(vendor => vendor.status === 'Active').length;
    }
    if (pendingCountLabel) {
        pendingCountLabel.textContent = filteredVendors.filter(vendor => vendor.status === 'Pending').length;
    }
}

function displayVendors() {
    const container = document.getElementById('vendors-cards-container');
    if (!container) {
        return;
    }

    container.innerHTML = '';

    const activeUnit = window.getActiveBusinessUnit ? window.getActiveBusinessUnit() : window.activeBusinessUnit;
    const defaultUnit = window.BUSINESS_UNITS ? window.BUSINESS_UNITS[0] : '';
    const filteredVendors = window.vendors.filter(vendor => (vendor.businessUnit || defaultUnit) === activeUnit);

    if (filteredVendors.length === 0) {
        container.innerHTML = '<p style="color: #666; font-style: italic;">No vendors for this business unit.</p>';
        updateVendorSummaryCounts();
        return;
    }

    filteredVendors.forEach(vendor => {
        const card = document.createElement('div');
        card.className = 'card-item';
        card.innerHTML = `
            <div class="card-header">
                <div>
                    <div class="card-title">${vendor.name}</div>
                    <div class="card-subtitle">${vendor.category}</div>
                    <div class="card-subtitle">Business Unit: ${vendor.businessUnit}</div>
                </div>
                <span class="card-status status-${vendor.status.toLowerCase()}">${vendor.status}</span>
            </div>

            <div class="card-info">
                <div class="card-info-item">
                    <i class="fas fa-user"></i>
                    <span>${vendor.contactPerson || 'No contact person'}</span>
                </div>
                <div class="card-info-item">
                    <i class="fas fa-envelope"></i>
                    <span>${vendor.email || 'No email'}</span>
                </div>
                <div class="card-info-item">
                    <i class="fas fa-phone"></i>
                    <span>${vendor.phone || 'No phone'}</span>
                </div>
            </div>

            <div class="vendor-sections">
                <div class="vendor-section">
                    <h4><i class="fas fa-file-contract"></i> Contract Information</h4>
                    <div class="section-content">
                        ${renderVendorContractInfo(vendor)}
                    </div>
                </div>

                <div class="vendor-section">
                    <h4><i class="fas fa-shield-alt"></i> Insurance (COI)</h4>
                    <div class="section-content">
                        <div class="info-row">
                            <span class="label">Status:</span>
                            <span class="value ${vendor.coiStatus ? 'status-valid' : 'status-invalid'}">${vendor.coiStatus || 'Not provided'}</span>
                        </div>
                        <div class="info-row">
                            <span class="label">Policy #:</span>
                            <span class="value">${vendor.policyNumber || 'N/A'}</span>
                        </div>
                        <div class="info-row">
                            <span class="label">Expires:</span>
                            <span class="value">${vendor.coiExpiry || 'N/A'}</span>
                        </div>
                        <div class="info-row" style="justify-content:flex-end;">
                            <button class="btn-primary" type="button" onclick="showVendorCoiModal(${vendor.id})">
                                <i class="fas fa-file-upload"></i> Manage COI
                            </button>
                        </div>
                    </div>
                </div>

                <div class="vendor-section">
                    <h4><i class="fas fa-receipt"></i> Purchase Orders</h4>
                    <div class="section-content">
                        <div class="info-row">
                            <span class="label">Total POs:</span>
                            <span class="value">${vendor.poCount || 0}</span>
                        </div>
                        <div class="info-row">
                            <span class="label">Total Value:</span>
                            <span class="value">$${vendor.poValue ? vendor.poValue.toLocaleString() : '0'}</span>
                        </div>
                        <div class="info-row" style="justify-content:flex-end;">
                            <button class="btn-primary" type="button" onclick="showVendorPoModal(${vendor.id})">
                                <i class="fas fa-file-invoice-dollar"></i> Manage PO
                            </button>
                        </div>
                    </div>
                </div>

                <div class="vendor-section">
                    <h4><i class="fas fa-chart-line"></i> Performance Score</h4>
                    <div class="section-content">
                        <div class="performance-score">
                            <div class="score-circle">
                                <span class="score-number">${vendor.performanceScore || 0}</span>
                                <span class="score-label">/100</span>
                            </div>
                            <div class="score-details">
                                <div class="info-row">
                                    <span class="label">Last Review:</span>
                                    <span class="value">${vendor.lastReview || 'Never'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card-description">
                ${vendor.description || 'No description available'}
            </div>

            <div class="card-actions">
                <button class="btn-warning" onclick="editVendor(${vendor.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-danger" onclick="deleteVendor(${vendor.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        `;
        container.appendChild(card);
    });

    updateVendorSummaryCounts();
}

function showAddVendorModal() {
    const activeUnit = window.getActiveBusinessUnit ? window.getActiveBusinessUnit() : window.activeBusinessUnit;

    const modal = createModal('Add New Vendor', `
        <form id="vendorForm" onsubmit="addVendor(event)">
            <div class="form-row">
                <div class="form-group">
                    <label>Vendor Name *</label>
                    <input type="text" name="name" required>
                </div>
                <div class="form-group">
                    <label>Category *</label>
                    <select name="category" required>
                        <option value="">Select Category</option>
                        <option value="Software">Software</option>
                        <option value="Hardware">Hardware</option>
                        <option value="Professional Services">Professional Services</option>
                        <option value="Maintenance">Maintenance</option>
                        <option value="Consulting">Consulting</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Business Unit *</label>
                    <select name="businessUnit" required>
                        ${window.BUSINESS_UNITS.map(unit => `<option value="${unit}" ${unit === activeUnit ? 'selected' : ''}>${unit}</option>`).join('')}
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Contact Person</label>
                    <input type="text" name="contactPerson">
                </div>
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" name="email">
                </div>
                <div class="form-group">
                    <label>Phone</label>
                    <input type="tel" name="phone">
                </div>
            </div>
            <div class="form-group">
                <label>Description</label>
                <textarea name="description" rows="3"></textarea>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Contract ID</label>
                    <input type="text" name="contractId" placeholder="CT-0001">
                </div>
                <div class="form-group">
                    <label>COI Status</label>
                    <select name="coiStatus">
                        <option value="">Select Status</option>
                        <option value="Valid">Valid</option>
                        <option value="Expired">Expired</option>
                        <option value="Not Provided">Not Provided</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>COI Expiry Date</label>
                    <input type="date" name="coiExpiry">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Policy Number</label>
                    <input type="text" name="policyNumber" placeholder="FPLES-000000">
                </div>
                <div class="form-group">
                    <label>PO Count</label>
                    <input type="number" name="poCount" min="0" value="0">
                </div>
                <div class="form-group">
                    <label>PO Total Value</label>
                    <input type="number" name="poValue" min="0" step="0.01" value="0">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Performance Score</label>
                    <input type="number" name="performanceScore" min="0" max="100" value="0">
                </div>
                <div class="form-group">
                    <label>Last Review Date</label>
                    <input type="date" name="lastReview">
                </div>
                <div class="form-group">
                    <label>Status</label>
                    <select name="status">
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                        <option value="Pending">Pending</option>
                    </select>
                </div>
            </div>
            <div style="text-align: right; margin-top: 1rem;">
                <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn-primary">Add Vendor</button>
            </div>
        </form>
    `);

    const modalContainer = document.getElementById('modalContainer');
    if (modalContainer) {
        modalContainer.appendChild(modal);
    }
}

function addVendor(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const activeUnit = window.getActiveBusinessUnit ? window.getActiveBusinessUnit() : window.activeBusinessUnit;
    const vendor = {
        id: Date.now(),
        name: formData.get('name'),
        category: formData.get('category'),
        businessUnit: formData.get('businessUnit') || activeUnit,
        contactPerson: formData.get('contactPerson'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        description: formData.get('description'),
        status: formData.get('status'),
        contractId: formData.get('contractId'),
        coiStatus: formData.get('coiStatus'),
        coiExpiry: formData.get('coiExpiry'),
        policyNumber: formData.get('policyNumber') || generatePolicyNumber(Date.now()),
        coiDocuments: [],
        poCount: parseInt(formData.get('poCount'), 10) || 0,
        poValue: parseFloat(formData.get('poValue')) || 0,
        performanceScore: parseInt(formData.get('performanceScore'), 10) || 0,
        lastReview: formData.get('lastReview'),
        coiAlertCreated: false,
        createdAt: new Date().toISOString()
    };

    window.vendors.push(vendor);
    saveData();
    const alertsChanged = window.handleVendorInsuranceAlerts ? window.handleVendorInsuranceAlerts() : false;
    displayVendors();
    updateDashboard();
    if (alertsChanged && typeof displayTasks === 'function') {
        displayTasks();
    }
    closeModal();
    showMessage('Vendor added successfully', 'success');
}

function editVendor(vendorId) {
    const vendor = window.vendors.find(v => v.id === vendorId);
    if (!vendor) {
        return;
    }

    const modal = createModal('Edit Vendor', `
        <form id="editVendorForm" onsubmit="updateVendor(event, ${vendorId})">
            <div class="form-row">
                <div class="form-group">
                    <label>Vendor Name *</label>
                    <input type="text" name="name" value="${vendor.name}" required>
                </div>
                <div class="form-group">
                    <label>Category *</label>
                    <select name="category" required>
                        <option value="">Select Category</option>
                        <option value="Software" ${vendor.category === 'Software' ? 'selected' : ''}>Software</option>
                        <option value="Hardware" ${vendor.category === 'Hardware' ? 'selected' : ''}>Hardware</option>
                        <option value="Professional Services" ${vendor.category === 'Professional Services' ? 'selected' : ''}>Professional Services</option>
                        <option value="Maintenance" ${vendor.category === 'Maintenance' ? 'selected' : ''}>Maintenance</option>
                        <option value="Consulting" ${vendor.category === 'Consulting' ? 'selected' : ''}>Consulting</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Business Unit *</label>
                    <select name="businessUnit" required>
                        ${window.BUSINESS_UNITS.map(unit => `<option value="${unit}" ${unit === vendor.businessUnit ? 'selected' : ''}>${unit}</option>`).join('')}
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Contact Person</label>
                    <input type="text" name="contactPerson" value="${vendor.contactPerson || ''}">
                </div>
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" name="email" value="${vendor.email || ''}">
                </div>
                <div class="form-group">
                    <label>Phone</label>
                    <input type="tel" name="phone" value="${vendor.phone || ''}">
                </div>
            </div>
            <div class="form-group">
                <label>Description</label>
                <textarea name="description" rows="3">${vendor.description || ''}</textarea>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Contract ID</label>
                    <input type="text" name="contractId" value="${vendor.contractId || ''}" placeholder="CT-0001">
                </div>
                <div class="form-group">
                    <label>COI Status</label>
                    <select name="coiStatus">
                        <option value="">Select Status</option>
                        <option value="Valid" ${vendor.coiStatus === 'Valid' ? 'selected' : ''}>Valid</option>
                        <option value="Expired" ${vendor.coiStatus === 'Expired' ? 'selected' : ''}>Expired</option>
                        <option value="Not Provided" ${vendor.coiStatus === 'Not Provided' ? 'selected' : ''}>Not Provided</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>COI Expiry Date</label>
                    <input type="date" name="coiExpiry" value="${vendor.coiExpiry || ''}">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Policy Number</label>
                    <input type="text" name="policyNumber" value="${vendor.policyNumber || ''}" placeholder="FPLES-000000">
                </div>
                <div class="form-group">
                    <label>PO Count</label>
                    <input type="number" name="poCount" min="0" value="${vendor.poCount || 0}">
                </div>
                <div class="form-group">
                    <label>PO Total Value</label>
                    <input type="number" name="poValue" min="0" step="0.01" value="${vendor.poValue || 0}">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Performance Score</label>
                    <input type="number" name="performanceScore" min="0" max="100" value="${vendor.performanceScore || 0}">
                </div>
                <div class="form-group">
                    <label>Last Review Date</label>
                    <input type="date" name="lastReview" value="${vendor.lastReview || ''}">
                </div>
                <div class="form-group">
                    <label>Status</label>
                    <select name="status">
                        <option value="Active" ${vendor.status === 'Active' ? 'selected' : ''}>Active</option>
                        <option value="Inactive" ${vendor.status === 'Inactive' ? 'selected' : ''}>Inactive</option>
                        <option value="Pending" ${vendor.status === 'Pending' ? 'selected' : ''}>Pending</option>
                    </select>
                </div>
            </div>
            <div style="text-align: right; margin-top: 1rem;">
                <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn-primary">Update Vendor</button>
            </div>
        </form>
    `);

    const modalContainer = document.getElementById('modalContainer');
    if (modalContainer) {
        modalContainer.appendChild(modal);
    }
}

function updateVendor(event, vendorId) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const vendor = window.vendors.find(v => v.id === vendorId);

    if (!vendor) {
        return;
    }

    vendor.name = formData.get('name');
    vendor.category = formData.get('category');
    vendor.businessUnit = formData.get('businessUnit');
    vendor.contactPerson = formData.get('contactPerson');
    vendor.email = formData.get('email');
    vendor.phone = formData.get('phone');
    vendor.description = formData.get('description');
    vendor.status = formData.get('status');
    vendor.contractId = formData.get('contractId');
    vendor.coiStatus = formData.get('coiStatus');
    vendor.coiExpiry = formData.get('coiExpiry');
    vendor.policyNumber = formData.get('policyNumber') || vendor.policyNumber || generatePolicyNumber(vendor.id);
    vendor.poCount = parseInt(formData.get('poCount'), 10) || 0;
    vendor.poValue = parseFloat(formData.get('poValue')) || 0;
    vendor.performanceScore = parseInt(formData.get('performanceScore'), 10) || 0;
    vendor.lastReview = formData.get('lastReview');
    vendor.updatedAt = new Date().toISOString();

    saveData();
    const alertsChanged = window.handleVendorInsuranceAlerts ? window.handleVendorInsuranceAlerts() : false;
    displayVendors();
    updateDashboard();
    if (alertsChanged && typeof displayTasks === 'function') {
        displayTasks();
    }
    closeModal();
    showMessage('Vendor updated successfully', 'success');
}

function deleteVendor(vendorId) {
    if (!confirm('Are you sure you want to delete this vendor?')) {
        return;
    }

    window.vendors = window.vendors.filter(v => v.id !== vendorId);
    saveData();
    displayVendors();
    updateDashboard();
    showMessage('Vendor deleted successfully', 'success');
}

function searchVendors() {
    const searchTerm = document.getElementById('vendorSearch')?.value.toLowerCase() || '';
    const cards = document.querySelectorAll('#vendors-cards-container .card-item');

    cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

function filterVendors() {
    const statusFilter = document.getElementById('vendorStatusFilter')?.value || '';
    const categoryFilter = document.getElementById('vendorCategoryFilter')?.value || '';
    const cards = document.querySelectorAll('#vendors-cards-container .card-item');

    cards.forEach(card => {
        const statusElement = card.querySelector('.card-status');
        const categoryElement = card.querySelector('.card-subtitle');

        const statusMatch = !statusFilter || (statusElement && statusElement.textContent.includes(statusFilter));
        const categoryMatch = !categoryFilter || (categoryElement && categoryElement.textContent.includes(categoryFilter));

        card.style.display = statusMatch && categoryMatch ? '' : 'none';
    });
}

function showVendorCoiModal(vendorId) {
    const vendor = window.vendors.find(v => v.id === vendorId);
    if (!vendor) {
        return;
    }

    const modal = createModal(`Vendor COI - ${vendor.name}`, `
        <div style="margin-bottom: 1rem;">
            <p><strong>Status:</strong> ${vendor.coiStatus || 'Not provided'}</p>
            <p><strong>Policy #:</strong> ${vendor.policyNumber || 'N/A'}</p>
            <p><strong>Expiry:</strong> ${vendor.coiExpiry || 'N/A'}</p>
        </div>
        <form id="coiUploadForm" onsubmit="handleCoiUpload(event, ${vendorId})" style="margin-bottom: 1.5rem;">
            <label style="display:block; margin-bottom:0.5rem; font-weight:600;">Upload Latest COI (PDF)</label>
            <input type="file" id="coiFileInput" name="coiFile" accept="application/pdf">
            <div style="margin-top:0.5rem; margin-bottom:0.5rem; text-align:center; font-size:0.85rem; color:#666;">— or —</div>
            <label style="display:block; margin-bottom:0.5rem; font-weight:600;">SharePoint Link</label>
            <input type="url" id="coiSharePointInput" name="coiSharePoint" placeholder="https://sharepoint.site/path" value="${vendor.coiSharePointLink || ''}" style="width:100%; padding:0.75rem; border:1px solid #ccc; border-radius:6px;">
            <div style="margin-top: 0.75rem; text-align:right; display:flex; justify-content:flex-end; gap:0.5rem;">
                <button type="button" class="btn-primary" onclick="saveCoiSharePointLink(${vendorId})"><i class="fas fa-link"></i> Save Link</button>
                <button type="submit" class="btn-primary"><i class="fas fa-upload"></i> Upload COI</button>
            </div>
        </form>
        <div>
            <h4 style="margin-bottom:0.75rem;">Uploaded COI Documents</h4>
            <div id="coi-documents-list"></div>
        </div>
    `);

    const modalContainer = document.getElementById('modalContainer');
    if (modalContainer) {
        modalContainer.appendChild(modal);
        populateCoiDocumentsList(vendor);
    }
}

function populateCoiDocumentsList(vendor) {
    const list = document.getElementById('coi-documents-list');
    if (!list) {
        return;
    }

    if (!vendor.coiDocuments || vendor.coiDocuments.length === 0) {
        list.innerHTML = '<p style="color:#666; font-style:italic;">No COI documents uploaded yet.</p>';
        return;
    }

    list.innerHTML = vendor.coiDocuments.map(doc => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:0.5rem 0; border-bottom:1px solid #e0e0e0;">
            <div>
                <div style="font-weight:600;">${doc.name}</div>
                <div style="font-size:0.8rem; color:#666;">Uploaded: ${new Date(doc.uploadedAt).toLocaleString()}</div>
            </div>
            <div style="display:flex; gap:0.5rem;">
                <a class="btn-primary" href="${doc.dataUrl}" download="${doc.name}"><i class="fas fa-download"></i> Download</a>
            </div>
        </div>
    `).join('');
}

async function handleCoiUpload(event, vendorId) {
    event.preventDefault();
    const vendor = window.vendors.find(v => v.id === vendorId);
    if (!vendor) {
        showMessage('Vendor not found.', 'error');
        return;
    }

    const form = event.target;
    const fileInput = form.querySelector('#coiFileInput');
    const sharePointInput = form.querySelector('#coiSharePointInput');

    if (!fileInput && !sharePointInput) {
        showMessage('No file or SharePoint link provided.', 'error');
        return;
    }

    let documentRecord;

    if (fileInput && fileInput.files && fileInput.files.length > 0) {
        const file = fileInput.files[0];
        if (file.type !== 'application/pdf') {
            showMessage('Invalid file type. Please upload a PDF document.', 'error');
            return;
        }
        try {
            const dataUrl = await readFileAsDataUrl(file);
            documentRecord = {
                name: file.name,
                size: file.size,
                uploadedAt: new Date().toISOString(),
                dataUrl
            };
        } catch (error) {
            console.error('COI upload failed:', error);
            showMessage('Unable to upload COI document. Please try again.', 'error');
            return;
        }
    } else if (sharePointInput && sharePointInput.value) {
        documentRecord = {
            name: 'SharePoint Link',
            size: 0, // No actual file size for a link
            uploadedAt: new Date().toISOString(),
            dataUrl: sharePointInput.value
        };
    }

    if (documentRecord) {
        if (!Array.isArray(vendor.coiDocuments)) {
            vendor.coiDocuments = [];
        }
        vendor.coiDocuments.unshift(documentRecord);
        saveData();
        populateCoiDocumentsList(vendor);
        showMessage('COI document uploaded successfully.', 'success');
        fileInput.value = ''; // Clear file input if it was used
        sharePointInput.value = ''; // Clear sharePoint input if it was used
    }
}

function saveCoiSharePointLink(vendorId) {
    const vendor = window.vendors.find(v => v.id === vendorId);
    if (!vendor) {
        showMessage('Vendor not found.', 'error');
        return;
    }

    const linkInput = document.getElementById('coiSharePointInput');
    if (!linkInput) {
        return;
    }

    const link = linkInput.value.trim();
    if (!link) {
        vendor.coiSharePointLink = '';
        saveData();
        showMessage('SharePoint link cleared.', 'success');
        return;
    }

    try {
        // Validate URL format
        const url = new URL(link);
        vendor.coiSharePointLink = url.toString();
        saveData();
        showMessage('SharePoint link saved successfully.', 'success');
    } catch (error) {
        showMessage('Please enter a valid SharePoint URL.', 'error');
    }
}

function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error || new Error('Unable to read file'));
        reader.readAsDataURL(file);
    });
}

function renderVendorContractInfo(vendor) {
    if (!vendor.contractId) {
        return '<p style="color:#666; font-style:italic;">No contract linked.</p>';
    }

    const contract = window.contracts.find(c => c.id === vendor.contractId);
    if (!contract) {
        return `<p style="color:#666; font-style:italic;">Contract ID ${vendor.contractId} not found.</p>`;
    }

    return `
        <div class="info-row">
            <span class="label">Contract:</span>
            <span class="value"><button class="btn-primary" type="button" onclick="viewContractDetails(${contract.id})">${contract.title}</button></span>
        </div>
        <div class="info-row">
            <span class="label">Type:</span>
            <span class="value">${contract.contractType || 'Vendor Contract'}</span>
        </div>
    `;
}

function viewContractDetails(contractId) {
    const contract = window.contracts.find(c => c.id === contractId);
    if (!contract) {
        showMessage('Contract not found.', 'error');
        return;
    }

    const vendor = window.vendors.find(v => v.id === contract.vendorId);
    const modal = createModal(`Contract Details - ${contract.title}`, `
        <div class="matrix-container" style="max-height:70vh; overflow:auto;">
            <div class="matrix-section">
                <div class="matrix-section-header">
                    <span>Summary</span>
                </div>
                <div class="matrix-section-content">
                    <p><strong>Type:</strong> ${contract.contractType || 'Vendor Contract'}</p>
                    <p><strong>Status:</strong> ${contract.status}</p>
                    <p><strong>Business Unit:</strong> ${contract.businessUnit}</p>
                    <p><strong>Vendor:</strong> ${vendor ? vendor.name : 'Not linked'}</p>
                    <p><strong>Start Date:</strong> ${contract.startDate || 'Not set'}</p>
                    <p><strong>End Date:</strong> ${contract.endDate || 'Not set'}</p>
                    <p><strong>Value:</strong> $${contract.value ? contract.value.toLocaleString() : '0'}</p>
                    <p><strong>Description:</strong></p>
                    <p style="background:#f8f9fa; padding:0.75rem; border-radius:6px;">${contract.description || 'No description provided.'}</p>
                </div>
            </div>
        </div>
        <div style="text-align:right; margin-top:1rem;">
            <button type="button" class="btn-primary" onclick="closeModal()">Close</button>
        </div>
    `, 'large');

    const modalContainer = document.getElementById('modalContainer');
    if (modalContainer) {
        modalContainer.appendChild(modal);
    }
}

function showVendorContractModal(vendorId) {
    const vendor = window.vendors.find(v => v.id === vendorId);
    if (!vendor) {
        return;
    }

    const modal = createModal(`Manage Contract for ${vendor.name}`, `
        <form id="contractForm" onsubmit="handleContractLink(event, ${vendorId})">
            <div class="form-group">
                <label>Select Existing Contract:</label>
                <select name="existingContractId" required>
                    <option value="">Select a contract</option>
                    ${window.contracts.map(contract => `
                        <option value="${contract.id}" ${vendor.contractId === contract.id ? 'selected' : ''}>
                            ${contract.id} - ${contract.name}
                        </option>
                    `).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>New Contract Name:</label>
                <input type="text" name="newContractName" placeholder="Enter new contract name">
            </div>
            <div style="text-align: right; margin-top: 1rem;">
                <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn-primary">Link Contract</button>
            </div>
        </form>
    `);

    const modalContainer = document.getElementById('modalContainer');
    if (modalContainer) {
        modalContainer.appendChild(modal);
    }
}

async function handleContractLink(event, vendorId) {
    event.preventDefault();
    const form = event.target;
    const vendor = window.vendors.find(v => v.id === vendorId);
    if (!vendor) {
        showMessage('Vendor not found.', 'error');
        return;
    }

    const existingContractId = form.querySelector('select[name="existingContractId"]').value;
    const newContractName = form.querySelector('input[name="newContractName"]').value.trim();

    if (!existingContractId && !newContractName) {
        showMessage('Please select an existing contract or enter a new name.', 'error');
        return;
    }

    if (existingContractId) {
        vendor.contractId = existingContractId;
        vendor.linkedContractName = window.contracts.find(c => c.id === existingContractId)?.name || 'N/A';
    } else {
        vendor.contractId = generateContractId(Date.now());
        vendor.linkedContractName = newContractName;
    }

    saveData();
    displayVendors();
    updateDashboard();
    showMessage('Contract linked successfully.', 'success');
    closeModal();
}

function generateContractId(timestamp) {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    return `CT-${year}${month}${day}-${hour}${minute}`;
}

function showVendorPoModal(vendorId) {
    const vendor = window.vendors.find(v => v.id === vendorId);
    if (!vendor) {
        showMessage('Vendor not found.', 'error');
        return;
    }

    if (!Array.isArray(vendor.purchaseOrders)) {
        vendor.purchaseOrders = [];
    }

    const modal = createModal(`Purchase Orders - ${vendor.name}`, `
        <form id="poForm" onsubmit="handlePoSubmit(event, ${vendorId})" style="margin-bottom:1.5rem;">
            <div class="form-row">
                <div class="form-group">
                    <label>PO Number *</label>
                    <input type="text" name="poNumber" required>
                </div>
                <div class="form-group">
                    <label>Amount *</label>
                    <input type="number" name="amount" min="0" step="0.01" required>
                </div>
                <div class="form-group">
                    <label>Date</label>
                    <input type="date" name="date">
                </div>
            </div>
            <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
                <button type="submit" class="btn-primary"><i class="fas fa-plus"></i> Add PO</button>
            </div>
        </form>
        <div>
            <h4 style="margin-bottom:0.75rem;">Existing Purchase Orders</h4>
            <div id="po-list"></div>
        </div>
    `);

    const modalContainer = document.getElementById('modalContainer');
    if (modalContainer) {
        modalContainer.appendChild(modal);
        populatePoList(vendor);
    }
}

function populatePoList(vendor) {
    const list = document.getElementById('po-list');
    if (!list) {
        return;
    }

    if (!vendor.purchaseOrders || vendor.purchaseOrders.length === 0) {
        list.innerHTML = '<p style="color:#666; font-style:italic;">No purchase orders recorded.</p>';
        return;
    }

    list.innerHTML = vendor.purchaseOrders.map((po, index) => {
        const invoices = Array.isArray(po.invoices) ? po.invoices : [];
        return `
        <div style="padding:0.75rem 0; border-bottom:1px solid #e0e0e0;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <div>
                    <div style="font-weight:600;">PO #${po.poNumber}</div>
                    <div style="font-size:0.85rem; color:#666;">Amount: $${Number(po.amount || 0).toLocaleString()}</div>
                    <div style="font-size:0.8rem; color:#999;">Date: ${po.date || 'N/A'}</div>
                </div>
                <div style="display:flex; gap:0.5rem;">
                    <button class="btn-primary" type="button" onclick="showInvoiceModal(${vendor.id}, ${index})"><i class="fas fa-file-invoice"></i> Manage Invoices</button>
                    <button class="btn-danger" type="button" onclick="removeVendorPo(${vendor.id}, ${index})"><i class="fas fa-trash"></i></button>
                </div>
            </div>
            <div style="margin-top:0.5rem; font-size:0.85rem; color:#555;">
                <strong>Invoices:</strong> ${invoices.length ? invoices.map(inv => inv.invoiceNumber).join(', ') : 'None'}
            </div>
        </div>`;
    }).join('');
}

function handlePoSubmit(event, vendorId) {
    event.preventDefault();
    const vendor = window.vendors.find(v => v.id === vendorId);
    if (!vendor) {
        showMessage('Vendor not found.', 'error');
        return;
    }

    const form = event.target;
    const formData = new FormData(form);
    const poNumber = formData.get('poNumber').trim();
    const amount = parseFloat(formData.get('amount')) || 0;
    const date = formData.get('date');

    vendor.purchaseOrders.unshift({
        poNumber,
        amount,
        date,
        invoices: [],
        createdAt: new Date().toISOString()
    });

    vendor.poCount = (vendor.poCount || 0) + 1;
    vendor.poValue = (vendor.poValue || 0) + amount;

    saveData();
    populatePoList(vendor);
    showMessage('Purchase order added successfully.', 'success');
    form.reset();
}

function showInvoiceModal(vendorId, poIndex) {
    const vendor = window.vendors.find(v => v.id === vendorId);
    if (!vendor || !vendor.purchaseOrders || !vendor.purchaseOrders[poIndex]) {
        showMessage('Purchase order not found.', 'error');
        return;
    }

    const po = vendor.purchaseOrders[poIndex];
    if (!Array.isArray(po.invoices)) {
        po.invoices = [];
    }

    const modal = createModal(`Invoices for PO #${po.poNumber}`, `
        <form id="invoiceForm" onsubmit="handleInvoiceSubmit(event, ${vendorId}, ${poIndex})" style="margin-bottom:1.5rem;">
            <div class="form-row">
                <div class="form-group">
                    <label>Invoice Number *</label>
                    <input type="text" name="invoiceNumber" required>
                </div>
                <div class="form-group">
                    <label>Amount *</label>
                    <input type="number" name="amount" min="0" step="0.01" required>
                </div>
                <div class="form-group">
                    <label>Date</label>
                    <input type="date" name="date">
                </div>
            </div>
            <div style="display:flex; justify-content:flex-end; gap:0.5rem;">
                <button type="submit" class="btn-primary"><i class="fas fa-plus"></i> Add Invoice</button>
            </div>
        </form>
        <div>
            <h4 style="margin-bottom:0.75rem;">Invoices</h4>
            <div id="invoice-list"></div>
        </div>
    `);

    const modalContainer = document.getElementById('modalContainer');
    if (modalContainer) {
        modalContainer.appendChild(modal);
        populateInvoiceList(vendorId, poIndex);
    }
}

function populateInvoiceList(vendorId, poIndex) {
    const vendor = window.vendors.find(v => v.id === vendorId);
    if (!vendor || !vendor.purchaseOrders || !vendor.purchaseOrders[poIndex]) {
        return;
    }

    const list = document.getElementById('invoice-list');
    if (!list) {
        return;
    }

    const invoices = vendor.purchaseOrders[poIndex].invoices || [];
    if (!invoices.length) {
        list.innerHTML = '<p style="color:#666; font-style:italic;">No invoices recorded for this PO.</p>';
        return;
    }

    list.innerHTML = invoices.map((invoice, index) => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:0.5rem 0; border-bottom:1px solid #e0e0e0;">
            <div>
                <div style="font-weight:600;">Invoice #${invoice.invoiceNumber}</div>
                <div style="font-size:0.85rem; color:#666;">Amount: $${Number(invoice.amount || 0).toLocaleString()}</div>
                <div style="font-size:0.8rem; color:#999;">Date: ${invoice.date || 'N/A'}</div>
            </div>
            <div>
                <button class="btn-danger" type="button" onclick="removeInvoice(${vendorId}, ${poIndex}, ${index})"><i class="fas fa-trash"></i></button>
            </div>
        </div>
    `).join('');
}

function handleInvoiceSubmit(event, vendorId, poIndex) {
    event.preventDefault();
    const vendor = window.vendors.find(v => v.id === vendorId);
    if (!vendor || !vendor.purchaseOrders || !vendor.purchaseOrders[poIndex]) {
        showMessage('Purchase order not found.', 'error');
        return;
    }

    const form = event.target;
    const formData = new FormData(form);
    const invoiceNumber = formData.get('invoiceNumber').trim();
    const amount = parseFloat(formData.get('amount')) || 0;
    const date = formData.get('date');

    const po = vendor.purchaseOrders[poIndex];
    po.invoices.unshift({
        invoiceNumber,
        amount,
        date,
        createdAt: new Date().toISOString()
    });

    saveData();
    populateInvoiceList(vendorId, poIndex);
    showMessage('Invoice added successfully.', 'success');
    form.reset();
}

function removeInvoice(vendorId, poIndex, invoiceIndex) {
    const vendor = window.vendors.find(v => v.id === vendorId);
    if (!vendor || !vendor.purchaseOrders || !vendor.purchaseOrders[poIndex]) {
        showMessage('Purchase order not found.', 'error');
        return;
    }

    const po = vendor.purchaseOrders[poIndex];
    if (!Array.isArray(po.invoices) || !po.invoices[invoiceIndex]) {
        return;
    }

    po.invoices.splice(invoiceIndex, 1);
    saveData();
    populateInvoiceList(vendorId, poIndex);
    showMessage('Invoice removed.', 'success');
}

window.displayVendors = displayVendors;
window.showAddVendorModal = showAddVendorModal;
window.addVendor = addVendor;
window.editVendor = editVendor;
window.updateVendor = updateVendor;
window.deleteVendor = deleteVendor;
window.searchVendors = searchVendors;
window.filterVendors = filterVendors;
window.updateVendorSummaryCounts = updateVendorSummaryCounts;
window.showVendorCoiModal = showVendorCoiModal;
window.handleCoiUpload = handleCoiUpload;
window.saveCoiSharePointLink = saveCoiSharePointLink;
window.showVendorPoModal = showVendorPoModal;
window.handlePoSubmit = handlePoSubmit;
window.removeVendorPo = removeVendorPo;
window.viewContractDetails = viewContractDetails;
window.showInvoiceModal = showInvoiceModal;
window.handleInvoiceSubmit = handleInvoiceSubmit;
window.removeInvoice = removeInvoice;
