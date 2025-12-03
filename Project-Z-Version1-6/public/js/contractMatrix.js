// js/contractMatrix.js

(function () {
    const MATRIX_STORAGE_KEY = 'contractMatrices';

    function loadAllMatrices() {
        try {
            return JSON.parse(localStorage.getItem(MATRIX_STORAGE_KEY) || '{}');
        } catch (e) {
            console.error('Failed to load contract matrices', e);
            return {};
        }
    }

    function saveAllMatrices(matrices) {
        localStorage.setItem(MATRIX_STORAGE_KEY, JSON.stringify(matrices));
    }

    function getEmptyMatrix() {
        return {
            regulatory: [],
            insurance: [],
            technical: [],
            commercial: [],
            updatedAt: new Date().toISOString()
        };
    }

    // --- PUBLIC: Load matrix for a specific contract into UI ---
    function loadContractMatrix(contractId) {
        const matrices = loadAllMatrices();
        const matrix = matrices[contractId] || getDefaultSeedMatrix();

        // Render each section
        renderSection('regulatory-section', matrix.regulatory);
        renderSection('insurance-section', matrix.insurance);
        renderSection('technical-section', matrix.technical);
        renderSection('commercial-section', matrix.commercial);
    }

    function renderSection(sectionId, rows) {
        const sectionEl = document.getElementById(sectionId);
        if (!sectionEl) return;

        sectionEl.innerHTML = '';

        if (!rows || rows.length === 0) {
            // Show a single blank row by default
            addMatrixRow(sectionId.split('-')[0]);
            return;
        }

        rows.forEach(row => {
            const rowEl = createMatrixRowElement(row);
            sectionEl.appendChild(rowEl);
        });
    }

    function createMatrixRowElement(row = {}) {
        const wrapper = document.createElement('div');
        wrapper.className = 'matrix-row';
        wrapper.innerHTML = `
            <input type="text" class="matrix-requirement" placeholder="Requirement" value="${row.requirement || ''}">
            <textarea class="matrix-description" placeholder="Description">${row.description || ''}</textarea>
            <input type="text" class="matrix-responsible" placeholder="Responsible Party" value="${row.responsible || ''}">
            <input type="date" class="matrix-dueDate" placeholder="Due Date" value="${row.dueDate || ''}">
            <div class="matrix-actions">
                <button class="btn-danger" type="button" onclick="removeMatrixRow(this)">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        return wrapper;
    }

    // --- PUBLIC: Add/Remove Rows ---

    function addMatrixRow(sectionKey) {
        const sectionId = `${sectionKey}-section`;
        const sectionEl = document.getElementById(sectionId);
        if (!sectionEl) return;

        const rowEl = createMatrixRowElement();
        sectionEl.appendChild(rowEl);
    }

    function removeMatrixRow(buttonEl) {
        const row = buttonEl.closest('.matrix-row');
        if (row) {
            row.remove();
        }
    }

    // --- PUBLIC: Save Matrix to localStorage ---

//    function saveContractMatrix(contractId) {

    function saveContractMatrix(contractId, matrixData) {
    const contracts = JSON.parse(localStorage.getItem('contracts') || '[]');
    const idx = contracts.findIndex(c => c.id === contractId);
    
    if (idx !== -1) {
        contracts[idx].matrix = matrixData;
        localStorage.setItem('contracts', JSON.stringify(contracts));
    }

        const matrices = loadAllMatrices();
        const matrix = {
            regulatory: collectSectionRows('regulatory-section'),
            insurance: collectSectionRows('insurance-section'),
            technical: collectSectionRows('technical-section'),
            commercial: collectSectionRows('commercial-section'),
            updatedAt: new Date().toISOString()
        };

        matrices[contractId] = matrix;
        saveAllMatrices(matrices);

        if (window.showMessage) {
            alert("matrix saved"); // Simple fallback, or replace with a custom UI

            window.showMessage('Contract matrix saved successfully', 'success');
        }
        if (window.updateDashboard) {
            window.updateDashboard();
        }
    }

    function collectSectionRows(sectionId) {
        const sectionEl = document.getElementById(sectionId);
        if (!sectionEl) return [];

        const rows = Array.from(sectionEl.querySelectorAll('.matrix-row'));
        return rows.map(row => {
            const requirement = row.querySelector('.matrix-requirement')?.value || '';
            const description = row.querySelector('.matrix-description')?.value || '';
            const responsible = row.querySelector('.matrix-responsible')?.value || '';
            const dueDate = row.querySelector('.matrix-dueDate')?.value || '';
            return { requirement, description, responsible, dueDate };
        }).filter(r => r.requirement || r.description); // ignore totally empty rows
    }

    // --- PUBLIC: Parse Contract (Upload + OCR Hook) ---

    function parseContract(contractId) {
        const fileInput = document.getElementById('contractFile');
        if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
            window.showMessage && window.showMessage('Please select a file to upload.', 'error');
            return;
        }

        const file = fileInput.files[0];

        // In a real app, this would call your backend / Prisma OCR.
        // Here we simulate OCR for the prototype.
        fakePrismaOCR(file)
            .then(text => {
                const parsedMatrix = parseContractTextToMatrix(text);
                applyParsedMatrixToUI(parsedMatrix);
                window.showMessage && window.showMessage('Contract parsed into matrix (prototype).', 'success');
            })
            .catch(err => {
                console.error('Error parsing contract', err);
                window.showMessage && window.showMessage('Unable to parse contract.', 'error');
            });
    }

    // Simulated OCR: read text or just produce dummy text
    function fakePrismaOCR(file) {
        return new Promise((resolve, reject) => {
            // If it's a .txt, read it directly; else return a canned sample
            if (file.type === 'text/plain') {
                const reader = new FileReader();
                reader.onload = e => resolve(String(e.target.result || ''));
                reader.onerror = reject;
                reader.readAsText(file);
            } else {
                // Minimal stub representing OCR result
                const sampleText = `
                    Human Trafficking Affidavit must be provided before work begins.
                    Vendor shall maintain Commercial General Liability coverage of $5M.
                    Vendor must comply with NFPA 110 and Florida Building Code.
                    Vendor shall provide monthly performance reports and agrees to LDs at 1500 per day.
                `;
                resolve(sampleText);
            }
        });
    }

    // Parse OCR text into our 4-section matrix shape
    function parseContractTextToMatrix(text) {
        const lower = text.toLowerCase();
        const matrix = getEmptyMatrix();

        // Extremely naive keyword-based mapping; replace with real NLP later.
        if (lower.includes('human trafficking')) {
            matrix.regulatory.push({
                requirement: 'Human Trafficking Affidavit',
                description: 'Signed affidavit before work begins',
                responsible: 'Legal/Compliance',
                dueDate: ''
            });
        }
        if (lower.includes('public records')) {
            matrix.regulatory.push({
                requirement: 'Florida Public Records Law',
                description: 'Record keeping & disclosure compliance',
                responsible: 'Legal',
                dueDate: ''
            });
        }

        if (lower.includes('general liability') || lower.includes('commercial general liability')) {
            matrix.insurance.push({
                requirement: 'Commercial General Liability',
                description: '$5M minimum coverage',
                responsible: 'Risk Management',
                dueDate: ''
            });
        }

        if (lower.includes('nfpa 110')) {
            matrix.technical.push({
                requirement: 'NFPA 110 Compliance',
                description: 'Emergency power systems standards',
                responsible: 'Engineering/EHS',
                dueDate: ''
            });
        }
        if (lower.includes('florida building code')) {
            matrix.technical.push({
                requirement: 'Florida Building Code (FBC)',
                description: 'ASCE 7 compliance',
                responsible: 'Engineering',
                dueDate: ''
            });
        }

        if (lower.includes('monthly') && lower.includes('report')) {
            matrix.commercial.push({
                requirement: 'Monthly Reporting',
                description: 'Performance & maintenance reports',
                responsible: 'Project Management',
                dueDate: ''
            });
        }
        if (lower.includes('liquidated damages') || lower.includes('lds') || lower.includes('1500')) {
            matrix.commercial.push({
                requirement: 'Liquidated Damages (LDs)',
                description: '$1,500/day early termination cost',
                responsible: 'Finance',
                dueDate: ''
            });
        }

        // If any section is empty, give one blank row to keep UX consistent
        ['regulatory', 'insurance', 'technical', 'commercial'].forEach(sec => {
            if (matrix[sec].length === 0) {
                matrix[sec].push({ requirement: '', description: '', responsible: '', dueDate: '' });
            }
        });

        return matrix;
    }

    function applyParsedMatrixToUI(matrix) {
        renderSection('regulatory-section', matrix.regulatory);
        renderSection('insurance-section', matrix.insurance);
        renderSection('technical-section', matrix.technical);
        renderSection('commercial-section', matrix.commercial);
    }

    // Seed default matrix (your canned requirements) for first-time use
    function getDefaultSeedMatrix() {
        const m = getEmptyMatrix();

        m.regulatory = [
            {
                requirement: 'Human Trafficking Affidavit',
                description: 'Signed affidavit before work begins',
                responsible: 'Legal/Compliance',
                dueDate: ''
            },
            {
                requirement: 'E-Verify Employment Eligibility',
                description: 'Electronic verification of all workers',
                responsible: 'HR/Compliance',
                dueDate: ''
            },
            {
                requirement: 'Florida Public Records Law',
                description: 'Full record keeping & disclosure compliance',
                responsible: 'Legal',
                dueDate: ''
            },
            {
                requirement: 'Federal Contract Provisions',
                description: 'Nondiscrimination compliance certification',
                responsible: 'Legal/EEO',
                dueDate: ''
            },
            {
                requirement: 'Scrutinized Companies',
                description: 'Certification of no prohibited foreign ties',
                responsible: 'Legal',
                dueDate: ''
            }
        ];

        m.insurance = [
            {
                requirement: 'Commercial General Liability',
                description: '$5M minimum coverage',
                responsible: 'Risk Management',
                dueDate: ''
            },
            {
                requirement: 'Business Auto Liability',
                description: '$1M minimum coverage',
                responsible: 'Risk Management',
                dueDate: ''
            },
            {
                requirement: 'Certificate of Insurance (COI)',
                description: 'Blanket endorsement required',
                responsible: 'Risk Management',
                dueDate: ''
            },
            {
                requirement: 'Performance Bond',
                description: 'Per project value',
                responsible: 'Finance',
                dueDate: ''
            }
        ];

        m.technical = [
            {
                requirement: 'NFPA 110 Compliance',
                description: 'Emergency power systems standards',
                responsible: 'Engineering/EHS',
                dueDate: ''
            },
            {
                requirement: 'Florida Building Code (FBC)',
                description: 'ASCE 7 compliance',
                responsible: 'Engineering',
                dueDate: ''
            },
            {
                requirement: 'Equipment Monitoring',
                description: 'Real-time system monitoring',
                responsible: 'Operations',
                dueDate: ''
            },
            {
                requirement: 'Environmental Permits',
                description: 'FDEP compliance, spill response plan',
                responsible: 'Environmental',
                dueDate: ''
            }
        ];

        m.commercial = [
            {
                requirement: 'Service Level Agreements',
                description: '24/7 system health monitoring',
                responsible: 'Operations',
                dueDate: ''
            },
            {
                requirement: 'Equipment Replacement',
                description: 'Generator capacity maintenance',
                responsible: 'Operations',
                dueDate: ''
            },
            {
                requirement: 'Monthly Reporting',
                description: 'Performance & maintenance reports',
                responsible: 'Project Management',
                dueDate: ''
            },
            {
                requirement: 'Liquidated Damages (LDs)',
                description: '$1,500/day early termination cost',
                responsible: 'Finance',
                dueDate: ''
            }
        ];

        m.updatedAt = new Date().toISOString();
        return m;
    }

    // Expose public functions globally for inline handlers in HTML
    window.addMatrixRow = addMatrixRow;
    window.removeMatrixRow = removeMatrixRow;
    window.saveContractMatrix = saveContractMatrix;
    window.parseContract = parseContract;
    window.loadContractMatrix = loadContractMatrix;
})();
