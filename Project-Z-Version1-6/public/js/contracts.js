function updateContractSummaryCounts() {
    const activeCountLabel = document.getElementById('active-contracts-count');
    const pendingCountLabel = document.getElementById('pending-contracts-count');
    const activeUnit = window.getActiveBusinessUnit ? window.getActiveBusinessUnit() : window.activeBusinessUnit;
    const defaultUnit = window.BUSINESS_UNITS ? window.BUSINESS_UNITS[0] : '';
    const filteredContracts = window.contracts.filter(contract => (contract.businessUnit || defaultUnit) === activeUnit);

    if (activeCountLabel) {
        activeCountLabel.textContent = filteredContracts.filter(contract => contract.status === 'Active').length;
    }
    if (pendingCountLabel) {
        pendingCountLabel.textContent = filteredContracts.filter(contract => contract.status === 'Pending').length;
    }
}

function updateVendorFilters() {
    const vendorFilter = document.getElementById('contractVendorFilter');
    if (!vendorFilter) {
        return;
    }

    const currentSelection = vendorFilter.value;
    vendorFilter.innerHTML = '<option value="">All Vendors</option>';

    const activeUnit = window.getActiveBusinessUnit ? window.getActiveBusinessUnit() : window.activeBusinessUnit;
    const defaultUnit = window.BUSINESS_UNITS ? window.BUSINESS_UNITS[0] : '';
    const vendorsForUnit = window.vendors.filter(vendor => (vendor.businessUnit || defaultUnit) === activeUnit);

    vendorsForUnit.forEach(vendor => {
        vendorFilter.innerHTML += `<option value="${vendor.name}">${vendor.name}</option>`;
    });

    vendorFilter.value = currentSelection;
}

function openContractMatrix(contractId) {
    // Find the contract
    const contract = window.contracts.find(c => c.id === contractId);
    if (!contract) {
        showMessage('Contract not found.', 'error');
        return;
    }

    // TODO: Load or create the matrix for this contract
    if (!contract.matrix) {
    // Initialize empty matrix structure if not present
    contract.matrix = {
        regulatory: [],
        insurance: [],
        technical: [],
        commercial: []
    };
    saveData(); // Persist the new matrix structure
}

// Now you can use contract.matrix to render the matrix UI
// Example: pass contract.matrix to your matrix rendering logic
// renderContractMatrix(contract.matrix);
    const matrixHtml = `
        <h3>Contract Matrix for: ${contract.title}</h3>
        <p>Matrix functionality goes here.</p>
    `;

    const modal = createModal('Contract Matrix', matrixHtml, 'extra-large');
    const modalContainer = document.getElementById('modalContainer');
    if (modalContainer) {
        modalContainer.appendChild(modal);
    }
}


async function parseContract(contractId) {
    const fileInput = document.getElementById('contractFile');
    if (!fileInput || !fileInput.files.length) return;

    const formData = new FormData();
    formData.append('contractFile', fileInput.files[0]);

    // Upload file
    const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData
    });
    const uploadData = await uploadRes.json();

    // Parse file (simulate OCR/AI)
    const parseRes = await fetch('/api/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: uploadData.filename })
    });
    const matrixData = await parseRes.json();

    // Populate matrix sections
    ['regulatory', 'insurance', 'technical', 'commercial'].forEach(section => {
        const container = document.getElementById(`${section}-section`);
        if (container && matrixData[section]) {
            container.innerHTML = '';
            matrixData[section].forEach(row => {
                container.innerHTML += `
                    <div class="matrix-row">
                        <input type="text" placeholder="Requirement" value="${row.requirement || ''}">
                        <textarea placeholder="Description">${row.description || ''}</textarea>
                        <input type="text" placeholder="Responsible Party" value="${row.party || ''}">
                        <input type="date" placeholder="Due Date" value="${row.due || ''}">
                        <div class="matrix-actions">
                            <button class="btn-danger" onclick="removeMatrixRow(this)"><i class="fas fa-trash"></i></button>
                        </div>
                    </div>
                `;
            });
        }
    });
}

window.parseContract = parseContract;

// Expose globally
window.openContractMatrix = openContractMatrix;



function viewContractMatrix(contractId) {
     const contract = window.contracts.find(c => c.id === contractId);
    if (!contract) return;

    const modal = createModal(`Contract Matrix - ${contract.title}`, `
        <div class="file-upload" id="fileUpload">
            <p>Upload contract document for parsing</p>
            <input type="file" id="contractFile" accept=".pdf,.doc,.docx,.txt" onchange="parseContract(${contractId})">
            <label for="contractFile" class="file-upload-label">
                <i class="fas fa-upload"></i> Choose File
            </label>
        </div>
        
        <div class="matrix-container" id="matrixContainer">
            <!-- Regulatory -->
            <div class="matrix-section">
                <div class="matrix-section-header">
                    <span>Regulatory Compliance and Environment Requirements</span>
                    <button class="add-row-btn" onclick="addMatrixRow('regulatory')">
                        <i class="fas fa-plus"></i> Add Row
                    </button>
                </div>
                <div class="matrix-section-content" id="regulatory-section"></div>
            </div>

            <!-- Insurance -->
            <div class="matrix-section">
                <div class="matrix-section-header">
                    <span>Insurance and Financial Requirements</span>
                    <button class="add-row-btn" onclick="addMatrixRow('insurance')">
                        <i class="fas fa-plus"></i> Add Row
                    </button>
                </div>
                <div class="matrix-section-content" id="insurance-section"></div>
            </div>

            <!-- Technical -->
            <div class="matrix-section">
                <div class="matrix-section-header">
                    <span>Technical and Safety Standards</span>
                    <button class="add-row-btn" onclick="addMatrixRow('technical')">
                        <i class="fas fa-plus"></i> Add Row
                    </button>
                </div>
                <div class="matrix-section-content" id="technical-section"></div>
            </div>

            <!-- Commercial -->
            <div class="matrix-section">
                <div class="matrix-section-header">
                    <span>Commercial and Performance Requirements</span>
                    <button class="add-row-btn" onclick="addMatrixRow('commercial')">
                        <i class="fas fa-plus"></i> Add Row
                    </button>
                </div>
                <div class="matrix-section-content" id="commercial-section"></div>
            </div>
        </div>
        
        <div style="text-align: right; margin-top: 1rem;">
            <button type="button" class="btn-secondary" onclick="closeModal()">Close</button>
            <button type="button" class="btn-primary" onclick="saveContractMatrix(${contractId})">Save Matrix</button>
        </div>
    `, 'large');

    document.getElementById('modalContainer').appendChild(modal);

    // Load existing matrix or default rows
    if (window.loadContractMatrix) {
        window.loadContractMatrix(contractId);
    }
}
   /* NOTE BELOW IN COMMENTS IS THE ORGINAL VIEWCONTRACTS FUNCTION
            const contract = contracts.find(c => c.id === contractId);
            if (!contract) return;
            
            const modal = createModal(`Contract Matrix - ${contract.title}`, `
                <div class="file-upload" id="fileUpload">
                    <p>Upload contract document for parsing</p>
                    <input type="file" id="contractFile" accept=".pdf,.doc,.docx" onchange="parseContract(${contractId})">
                    <label for="contractFile" class="file-upload-label">
                        <i class="fas fa-upload"></i> Choose File
                    </label>
                </div>
                
                <div class="matrix-container" id="matrixContainer">
                    <div class="matrix-section">
                        <div class="matrix-section-header">
                            <span>Regulatory Compliance and Environment Requirements</span>
                            <button class="add-row-btn" onclick="addMatrixRow('regulatory')">
                                <i class="fas fa-plus"></i> Add Row
                            </button>
                        </div>
                        <div class="matrix-section-content" id="regulatory-section">
                            <div class="matrix-row">
                                <input type="text" placeholder="Requirement" value="Human Trafficking Affidavit">
                                <textarea placeholder="Description">Signed affidavit before work begins</textarea>
                                <input type="text" placeholder="Responsible Party" value="Legal/Compliance">
                                <input type="date" placeholder="Due Date">
                                <div class="matrix-actions">
                                    <button class="btn-danger" onclick="removeMatrixRow(this)"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                            <div class="matrix-row">
                                <input type="text" placeholder="Requirement" value="E-Verify Employment Eligibility">
                                <textarea placeholder="Description">Electronic verification of all workers</textarea>
                                <input type="text" placeholder="Responsible Party" value="HR/Compliance">
                                <input type="date" placeholder="Due Date">
                                <div class="matrix-actions">
                                    <button class="btn-danger" onclick="removeMatrixRow(this)"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                            <div class="matrix-row">
                                <input type="text" placeholder="Requirement" value="Florida Public Records Law">
                                <textarea placeholder="Description">Full record keeping & disclosure compliance</textarea>
                                <input type="text" placeholder="Responsible Party" value="Legal">
                                <input type="date" placeholder="Due Date">
                                <div class="matrix-actions">
                                    <button class="btn-danger" onclick="removeMatrixRow(this)"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                            <div class="matrix-row">
                                <input type="text" placeholder="Requirement" value="Federal Contract Provisions">
                                <textarea placeholder="Description">Nondiscrimination compliance certification</textarea>
                                <input type="text" placeholder="Responsible Party" value="Legal/EEO">
                                <input type="date" placeholder="Due Date">
                                <div class="matrix-actions">
                                    <button class="btn-danger" onclick="removeMatrixRow(this)"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                            <div class="matrix-row">
                                <input type="text" placeholder="Requirement" value="Scrutinized Companies">
                                <textarea placeholder="Description">Certification of no prohibited foreign ties</textarea>
                                <input type="text" placeholder="Responsible Party" value="Legal">
                                <input type="date" placeholder="Due Date">
                                <div class="matrix-actions">
                                    <button class="btn-danger" onclick="removeMatrixRow(this)"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="matrix-section">
                        <div class="matrix-section-header">
                            <span>Insurance and Financial Requirements</span>
                            <button class="add-row-btn" onclick="addMatrixRow('insurance')">
                                <i class="fas fa-plus"></i> Add Row
                            </button>
                        </div>
                        <div class="matrix-section-content" id="insurance-section">
                            <div class="matrix-row">
                                <input type="text" placeholder="Requirement" value="Commercial General Liability">
                                <textarea placeholder="Description">$5M minimum coverage</textarea>
                                <input type="text" placeholder="Responsible Party" value="Risk Management">
                                <input type="date" placeholder="Due Date">
                                <div class="matrix-actions">
                                    <button class="btn-danger" onclick="removeMatrixRow(this)"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                            <div class="matrix-row">
                                <input type="text" placeholder="Requirement" value="Business Auto Liability">
                                <textarea placeholder="Description">$1M minimum coverage</textarea>
                                <input type="text" placeholder="Responsible Party" value="Risk Management">
                                <input type="date" placeholder="Due Date">
                                <div class="matrix-actions">
                                    <button class="btn-danger" onclick="removeMatrixRow(this)"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                            <div class="matrix-row">
                                <input type="text" placeholder="Requirement" value="Certificate of Insurance (COI)">
                                <textarea placeholder="Description">Blanket endorsement required</textarea>
                                <input type="text" placeholder="Responsible Party" value="Risk Management">
                                <input type="date" placeholder="Due Date">
                                <div class="matrix-actions">
                                    <button class="btn-danger" onclick="removeMatrixRow(this)"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                            <div class="matrix-row">
                                <input type="text" placeholder="Requirement" value="Performance Bond">
                                <textarea placeholder="Description">Per project value</textarea>
                                <input type="text" placeholder="Responsible Party" value="Finance">
                                <input type="date" placeholder="Due Date">
                                <div class="matrix-actions">
                                    <button class="btn-danger" onclick="removeMatrixRow(this)"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="matrix-section">
                        <div class="matrix-section-header">
                            <span>Technical and Safety Standards</span>
                            <button class="add-row-btn" onclick="addMatrixRow('technical')">
                                <i class="fas fa-plus"></i> Add Row
                            </button>
                        </div>
                        <div class="matrix-section-content" id="technical-section">
                            <div class="matrix-row">
                                <input type="text" placeholder="Requirement" value="NFPA 110 Compliance">
                                <textarea placeholder="Description">Emergency power systems standards</textarea>
                                <input type="text" placeholder="Responsible Party" value="Engineering/EHS">
                                <input type="date" placeholder="Due Date">
                                <div class="matrix-actions">
                                    <button class="btn-danger" onclick="removeMatrixRow(this)"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                            <div class="matrix-row">
                                <input type="text" placeholder="Requirement" value="Florida Building Code (FBC)">
                                <textarea placeholder="Description">ASCE 7 compliance</textarea>
                                <input type="text" placeholder="Responsible Party" value="Engineering">
                                <input type="date" placeholder="Due Date">
                                <div class="matrix-actions">
                                    <button class="btn-danger" onclick="removeMatrixRow(this)"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                            <div class="matrix-row">
                                <input type="text" placeholder="Requirement" value="Equipment Monitoring">
                                <textarea placeholder="Description">Real-time system monitoring</textarea>
                                <input type="text" placeholder="Responsible Party" value="Operations">
                                <input type="date" placeholder="Due Date">
                                <div class="matrix-actions">
                                    <button class="btn-danger" onclick="removeMatrixRow(this)"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                            <div class="matrix-row">
                                <input type="text" placeholder="Requirement" value="Environmental Permits">
                                <textarea placeholder="Description">FDEP compliance, spill response plan</textarea>
                                <input type="text" placeholder="Responsible Party" value="Environmental">
                                <input type="date" placeholder="Due Date">
                                <div class="matrix-actions">
                                    <button class="btn-danger" onclick="removeMatrixRow(this)"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="matrix-section">
                        <div class="matrix-section-header">
                            <span>Commercial and Performance Requirements</span>
                            <button class="add-row-btn" onclick="addMatrixRow('commercial')">
                                <i class="fas fa-plus"></i> Add Row
                            </button>
                        </div>
                        <div class="matrix-section-content" id="commercial-section">
                            <div class="matrix-row">
                                <input type="text" placeholder="Requirement" value="Service Level Agreements">
                                <textarea placeholder="Description">24/7 system health monitoring</textarea>
                                <input type="text" placeholder="Responsible Party" value="Operations">
                                <input type="date" placeholder="Due Date">
                                <div class="matrix-actions">
                                    <button class="btn-danger" onclick="removeMatrixRow(this)"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                            <div class="matrix-row">
                                <input type="text" placeholder="Requirement" value="Equipment Replacement">
                                <textarea placeholder="Description">Generator capacity maintenance</textarea>
                                <input type="text" placeholder="Responsible Party" value="Operations">
                                <input type="date" placeholder="Due Date">
                                <div class="matrix-actions">
                                    <button class="btn-danger" onclick="removeMatrixRow(this)"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                            <div class="matrix-row">
                                <input type="text" placeholder="Requirement" value="Monthly Reporting">
                                <textarea placeholder="Description">Performance & maintenance reports</textarea>
                                <input type="text" placeholder="Responsible Party" value="Project Management">
                                <input type="date" placeholder="Due Date">
                                <div class="matrix-actions">
                                    <button class="btn-danger" onclick="removeMatrixRow(this)"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                            <div class="matrix-row">
                                <input type="text" placeholder="Requirement" value="Liquidated Damages (LDs)">
                                <textarea placeholder="Description">$1,500/day early termination cost</textarea>
                                <input type="text" placeholder="Responsible Party" value="Finance">
                                <input type="date" placeholder="Due Date">
                                <div class="matrix-actions">
                                    <button class="btn-danger" onclick="removeMatrixRow(this)"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div style="text-align: right; margin-top: 1rem;">
                    <button type="button" class="btn-secondary" onclick="closeModal()">Close</button>
                    <button type="button" class="btn-primary" onclick="saveContractMatrix(${contractId})">Save Matrix</button>
                </div>
            `, 'large');
            document.getElementById('modalContainer').appendChild(modal);
       
     }     */
        
    

// Register globally
// window.viewContractMatrix = viewContractMatrix; 


function displayContracts() {
    const contracts = getContractsForActiveUnit();
    const container = document.getElementById('contracts-cards-container');
    if (!container) {
        return;
    }

    container.innerHTML = '';



    const activeUnit = window.getActiveBusinessUnit ? window.getActiveBusinessUnit() : window.activeBusinessUnit;
    const defaultUnit = window.BUSINESS_UNITS ? window.BUSINESS_UNITS[0] : '';
    const filteredContracts = window.contracts.filter(contract => (contract.businessUnit || defaultUnit) === activeUnit);

    if (filteredContracts.length === 0) {
        container.innerHTML = '<p style="color: #666; font-style: italic;">No contracts for this business unit.</p>';
        updateContractSummaryCounts();
        updateVendorFilters();
        return;
    }

    filteredContracts.forEach(contract => {
        const vendor = window.vendors.find(v => v.id === contract.vendorId);
        const card = document.createElement('div');
        card.className = 'card-item contract-card';
        card.innerHTML = `
            <div class="card-header">
                <div>
                    <div class="card-title">${contract.title}</div>
                    <div class="card-subtitle">Contract ID: ${contract.id}</div>
                    <div class="card-subtitle">Type: ${contract.contractType || 'Vendor Contract'}</div>
                    <div class="card-subtitle">Business Unit: ${contract.businessUnit}</div>
                </div>
                <span class="card-status status-${contract.status.toLowerCase()}">${contract.status}</span>
            </div>

            <div class="card-info">
                <div class="card-info-item">
                    <i class="fas fa-building"></i>
                    <span>Vendor: ${vendor ? vendor.name : 'Not linked'}</span>
                </div>
                <div class="card-info-item">
                    <i class="fas fa-calendar-alt"></i>
                    <span>Start: ${contract.startDate || 'Not set'}</span>
                </div>
                <div class="card-info-item">
                    <i class="fas fa-calendar-check"></i>
                    <span>End: ${contract.endDate || 'Not set'}</span>
                </div>
                <div class="card-info-item">
                    <i class="fas fa-dollar-sign"></i>
                    <span class="contract-value">$${contract.value ? contract.value.toLocaleString() : '0'}</span>
                </div>
            </div>

            <div class="card-description">
                ${contract.description || 'No description available'}
            </div>

            <div class="card-actions">
                <button class="btn-warning" onclick="viewContractMatrix(${contract.id})">
                    <i class="fas fa-table"></i> Matrix
                </button>
                <button class="btn-warning" onclick="editContract(${contract.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-danger" onclick="deleteContract(${contract.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        `;
        container.appendChild(card);
    });

    updateContractSummaryCounts();
    updateVendorFilters();
}


function showAddContractModal() {
    const activeUnit = window.getActiveBusinessUnit ? window.getActiveBusinessUnit() : window.activeBusinessUnit;

    const modal = createModal('Add New Contract', `
        <form id="contractForm" onsubmit="addContract(event)">
            <div class="form-row">
                <div class="form-group">
                    <label>Contract Title *</label>
                    <input type="text" name="title" required>
                </div>
                <div class="form-group">
                    <label>Contract Type *</label>
                    <select name="contractType" required>
                        <option value="Vendor Contract">Vendor Contract</option>
                        <option value="Project Contract">Project Contract</option>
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
                    <label>Start Date</label>
                    <input type="date" name="startDate">
                </div>
                <div class="form-group">
                    <label>End Date</label>
                    <input type="date" name="endDate">
                </div>
                <div class="form-group">
                    <label>Contract Value</label>
                    <input type="number" name="value" step="0.01">
                </div>
            </div>
            <div class="form-group">
                <label>Description</label>
                <textarea name="description" rows="3"></textarea>
            </div>
            <div class="form-group">
                <label>Status</label>
                <select name="status">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Pending">Pending</option>
                </select>
            </div>
            <div style="text-align: right; margin-top: 1rem;">
                <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn-primary">Add Contract</button>
            </div>
        </form>
    `);

    const modalContainer = document.getElementById('modalContainer');
    if (modalContainer) {
        modalContainer.appendChild(modal);
    }
}

function addContract(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const activeUnit = window.getActiveBusinessUnit ? window.getActiveBusinessUnit() : window.activeBusinessUnit;
    const contract = {
        id: Date.now(),
        title: formData.get('title'),
        contractType: formData.get('contractType') || 'Vendor Contract',
        vendorId: null,
        businessUnit: formData.get('businessUnit') || activeUnit,
        startDate: formData.get('startDate'),
        endDate: formData.get('endDate'),
        value: parseFloat(formData.get('value')) || 0,
        description: formData.get('description'),
        status: formData.get('status'),
        createdAt: new Date().toISOString()
    };

    window.contracts.push(contract);
    saveData();
    displayContracts();
    updateDashboard();
    closeModal();
    showMessage('Contract added successfully', 'success');
}

function editContract(contractId) {
    const contract = window.contracts.find(c => c.id === contractId);
    if (!contract) {
        return;
    }

    const activeUnit = window.getActiveBusinessUnit ? window.getActiveBusinessUnit() : window.activeBusinessUnit;

    const modal = createModal('Edit Contract', `
        <form id="editContractForm" onsubmit="updateContract(event, ${contractId})">
            <div class="form-row">
                <div class="form-group">
                    <label>Contract Title *</label>
                    <input type="text" name="title" value="${contract.title}" required>
                </div>
                <div class="form-group">
                    <label>Contract Type *</label>
                    <select name="contractType" required>
                        <option value="Vendor Contract" ${contract.contractType === 'Vendor Contract' ? 'selected' : ''}>Vendor Contract</option>
                        <option value="Project Contract" ${contract.contractType === 'Project Contract' ? 'selected' : ''}>Project Contract</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Business Unit *</label>
                    <select name="businessUnit" required>
                        ${window.BUSINESS_UNITS.map(unit => `<option value="${unit}" ${unit === (contract.businessUnit || activeUnit) ? 'selected' : ''}>${unit}</option>`).join('')}
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Start Date</label>
                    <input type="date" name="startDate" value="${contract.startDate || ''}">
                </div>
                <div class="form-group">
                    <label>End Date</label>
                    <input type="date" name="endDate" value="${contract.endDate || ''}">
                </div>
                <div class="form-group">
                    <label>Contract Value</label>
                    <input type="number" name="value" step="0.01" value="${contract.value || ''}">
                </div>
            </div>
            <div class="form-group">
                <label>Description</label>
                <textarea name="description" rows="3">${contract.description || ''}</textarea>
            </div>
            <div class="form-group">
                <label>Status</label>
                <select name="status">
                    <option value="Active" ${contract.status === 'Active' ? 'selected' : ''}>Active</option>
                    <option value="Inactive" ${contract.status === 'Inactive' ? 'selected' : ''}>Inactive</option>
                    <option value="Pending" ${contract.status === 'Pending' ? 'selected' : ''}>Pending</option>
                </select>
            </div>
            <div style="text-align: right; margin-top: 1rem;">
                <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn-primary">Update Contract</button>
            </div>
        </form>
    `);

    const modalContainer = document.getElementById('modalContainer');
    if (modalContainer) {
        modalContainer.appendChild(modal);
    }
}

function updateContract(event, contractId) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const contract = window.contracts.find(c => c.id === contractId);

    if (!contract) {
        return;
    }

    contract.title = formData.get('title');
    contract.contractType = formData.get('contractType') || 'Vendor Contract';
    contract.businessUnit = formData.get('businessUnit');
    contract.startDate = formData.get('startDate');
    contract.endDate = formData.get('endDate');
    contract.value = parseFloat(formData.get('value')) || 0;
    contract.description = formData.get('description');
    contract.status = formData.get('status');
    contract.updatedAt = new Date().toISOString();

    saveData();
    displayContracts();
    updateDashboard();
    closeModal();
    showMessage('Contract updated successfully', 'success');
}

function deleteContract(contractId) {
    if (!confirm('Are you sure you want to delete this contract?')) {
        return;
    }

    window.contracts = window.contracts.filter(c => c.id !== contractId);
    saveData();
    displayContracts();
    updateDashboard();
    showMessage('Contract deleted successfully', 'success');
}

function searchContracts() {
    const searchTerm = document.getElementById('contractSearch')?.value.toLowerCase() || '';
    const cards = document.querySelectorAll('.contract-card');

    cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

function filterContracts() {
    const statusFilter = document.getElementById('contractStatusFilter')?.value || '';
    const vendorFilter = document.getElementById('contractVendorFilter')?.value || '';
    const cards = document.querySelectorAll('.contract-card');

    cards.forEach(card => {
        const statusElement = card.querySelector('.card-status');
        const vendorElement = card.querySelector('.card-info-item span');

        const statusMatch = !statusFilter || (statusElement && statusElement.textContent.includes(statusFilter));
        const vendorMatch = !vendorFilter || (vendorElement && vendorElement.textContent.includes(vendorFilter));

        card.style.display = statusMatch && vendorMatch ? '' : 'none';
    });
}

window.displayContracts = displayContracts;
window.showAddContractModal = showAddContractModal;
window.addContract = addContract;
window.editContract = editContract;
window.updateContract = updateContract;
window.deleteContract = deleteContract;
window.searchContracts = searchContracts;
window.filterContracts = filterContracts;
window.updateContractSummaryCounts = updateContractSummaryCounts;
window.updateVendorFilters = updateVendorFilters;
