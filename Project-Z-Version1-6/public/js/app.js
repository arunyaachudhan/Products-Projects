// Global application state
window.currentUser = null;
window.contracts = [];
window.vendors = [];
window.tasks = [];
window.issues = [];
const BUSINESS_UNITS = [
    'Resilience as a Service',
    'Lighting - Regulated',
    'Lighting - Non-Regulated',
    'NextCity Networks - Fiber'
];
window.activeBusinessUnit = BUSINESS_UNITS[0];
window.BUSINESS_UNITS = BUSINESS_UNITS;

document.addEventListener('DOMContentLoaded', () => {
    loadData();

    const savedBusinessUnit = localStorage.getItem('activeBusinessUnit');
    if (savedBusinessUnit && BUSINESS_UNITS.includes(savedBusinessUnit)) {
        window.activeBusinessUnit = savedBusinessUnit;
    } else {
        window.activeBusinessUnit = BUSINESS_UNITS[0];
    }

    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        window.currentUser = JSON.parse(savedUser);
        showApp();
    } else {
        showLogin();
    }

    initializeSampleData();
    initializeBusinessUnitSelect();
    handleVendorInsuranceAlerts();
/*
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
        */
       document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const loginScreen = document.getElementById('loginScreen');
    const appContainer = document.getElementById('appContainer');
    const currentUser = document.getElementById('currentUser');

    // Simple login logic (replace with real backend auth later)
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();

        // For demo: accept any non-empty username/password
        if (username && password) {
            localStorage.setItem('cmsUser', username);
            if (currentUser) currentUser.textContent = username;
            loginScreen.style.display = 'none';
            appContainer.style.display = '';
        } else {
            alert('Please enter username and password.');
        }
    });

    // Auto-login if already in localStorage
    const savedUser = localStorage.getItem('cmsUser');
    if (savedUser) {
        if (currentUser) currentUser.textContent = savedUser;
        loginScreen.style.display = 'none';
        appContainer.style.display = '';
    } else {
        loginScreen.style.display = '';
        appContainer.style.display = 'none';
    }
});

// Logout function
function logout() {
    localStorage.removeItem('cmsUser');
    location.reload();
}
window.logout = logout;
});

function handleLogin(event) {
    event.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    if (username === 'admin' && password === 'admin123') {
        window.currentUser = {
            username,
            name: 'Admin User',
            role: 'Administrator'
        };
        localStorage.setItem('currentUser', JSON.stringify(window.currentUser));
        showApp();
        showMessage('Login successful!', 'success');
    } else {
        showMessage('Invalid credentials. Try admin/admin', 'error');
    }
}

function logout() {
    window.currentUser = null;
    localStorage.removeItem('currentUser');
    showLogin();
    showMessage('Logged out successfully', 'success');
}

function showLogin() {
    const loginScreen = document.getElementById('loginScreen');
    const appContainer = document.getElementById('appContainer');

    if (loginScreen) {
        loginScreen.style.display = 'flex';
    }
    if (appContainer) {
        appContainer.classList.remove('active');
    }
}

function showApp() {
    const loginScreen = document.getElementById('loginScreen');
    const appContainer = document.getElementById('appContainer');
    const currentUserLabel = document.getElementById('currentUser');

    if (loginScreen) {
        loginScreen.style.display = 'none';
    }
    if (appContainer) {
        appContainer.classList.add('active');
    }
    if (currentUserLabel && window.currentUser) {
        currentUserLabel.textContent = window.currentUser.name;
    }

    loadData();
    syncBusinessUnitSelect();
    handleVendorInsuranceAlerts();
    updateDashboard();
    refreshActiveSection();
}

function showSection(event, sectionName) {
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => section.classList.remove('active'));

    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => link.classList.remove('active'));

    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add('active');
    }

    if (event && event.currentTarget) {
        event.currentTarget.classList.add('active');
    }

    if (sectionName === 'dashboard') {
        updateDashboard();
    } else if (sectionName === 'contracts') {
        if (typeof displayContracts === 'function') {
            displayContracts();
        }
    } else if (sectionName === 'vendors') {
        if (typeof displayVendors === 'function') {
            displayVendors();
        }
    } else if (sectionName === 'tasks') {
        if (typeof displayTasks === 'function') {
            displayTasks();
        }
    }
}

function initializeBusinessUnitSelect() {
    const select = document.getElementById('businessUnitSelect');
    if (!select) {
        return;
    }

    select.innerHTML = BUSINESS_UNITS.map(unit => `<option value="${unit}">${unit}</option>`).join('');
    select.value = window.activeBusinessUnit;
    select.addEventListener('change', event => {
        setActiveBusinessUnit(event.target.value);
    });
}

function syncBusinessUnitSelect() {
    const select = document.getElementById('businessUnitSelect');
    if (select) {
        select.value = window.activeBusinessUnit;
    }
}

function setActiveBusinessUnit(unit) {
    if (!BUSINESS_UNITS.includes(unit)) {
        return;
    }

    window.activeBusinessUnit = unit;
    localStorage.setItem('activeBusinessUnit', unit);
    syncBusinessUnitSelect();
    handleVendorInsuranceAlerts();
    updateDashboard();
    refreshActiveSection();
}

function refreshActiveSection() {
    const activeSection = document.querySelector('.content-section.active');
    if (!activeSection) {
        return;
    }

    if (activeSection.id === 'contracts' && typeof displayContracts === 'function') {
        displayContracts();
    } else if (activeSection.id === 'vendors' && typeof displayVendors === 'function') {
        displayVendors();
    } else if (activeSection.id === 'tasks' && typeof displayTasks === 'function') {
        displayTasks();
    } else if (activeSection.id === 'dashboard') {
        updateDashboard();
    }
}

function loadData() {
    window.contracts = JSON.parse(localStorage.getItem('contracts') || '[]');
    window.vendors = JSON.parse(localStorage.getItem('vendors') || '[]');
    window.tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    window.issues = JSON.parse(localStorage.getItem('issues') || '[]');
    applyBusinessUnitFallbacks();
    initializeVendorPolicyMetadata();
}

function applyBusinessUnitFallbacks() {
    const fallbackUnit = BUSINESS_UNITS[0];
    window.contracts.forEach(contract => {
        if (!contract.businessUnit) {
            contract.businessUnit = fallbackUnit;
        }
        if (!contract.contractType) {
            contract.contractType = 'Vendor Contract';
        }
    });
    window.vendors.forEach(vendor => {
        if (!vendor.businessUnit) {
            vendor.businessUnit = fallbackUnit;
        }
    });
    window.tasks.forEach(task => {
        if (!task.businessUnit) {
            task.businessUnit = fallbackUnit;
        }
    });
}

function initializeVendorPolicyMetadata() {
    window.vendors.forEach((vendor, index) => {
        if (!vendor.policyNumber) {
            vendor.policyNumber = generatePolicyNumber(vendor.id || index + 1);
        }
        if (typeof vendor.coiAlertCreated !== 'boolean') {
            vendor.coiAlertCreated = false;
        }
        if (!Array.isArray(vendor.coiDocuments)) {
            vendor.coiDocuments = [];
        }
    });
}

function matchesActiveBusinessUnit(record) {
    const unit = record.businessUnit || BUSINESS_UNITS[0];
    return unit === window.activeBusinessUnit;
}

function getContractsForActiveUnit() {
    return window.contracts.filter(matchesActiveBusinessUnit);
}

function getVendorsForActiveUnit() {
    return window.vendors.filter(matchesActiveBusinessUnit);
}

function getTasksForActiveUnit() {
    return window.tasks.filter(matchesActiveBusinessUnit);
}

function saveData() {
    localStorage.setItem('contracts', JSON.stringify(window.contracts));
    localStorage.setItem('vendors', JSON.stringify(window.vendors));
    localStorage.setItem('tasks', JSON.stringify(window.tasks));
    localStorage.setItem('issues', JSON.stringify(window.issues));
}

function updateDashboard() {
    const contractCount = document.getElementById('contract-count');
    const vendorCount = document.getElementById('vendor-count');
    const taskCount = document.getElementById('task-count');
    const issueCount = document.getElementById('issue-count');

    const filteredContracts = getContractsForActiveUnit();
    const filteredVendors = getVendorsForActiveUnit();
    const filteredTasks = getTasksForActiveUnit();

    if (contractCount) {
        contractCount.textContent = filteredContracts.length;
    }
    if (vendorCount) {
        vendorCount.textContent = filteredVendors.filter(v => v.status === 'Active').length;
    }
    if (taskCount) {
        taskCount.textContent = filteredTasks.filter(t => t.status !== 'Completed').length;
    }
    if (issueCount) {
        issueCount.textContent = window.issues.filter(i => i.status === 'Open').length;
    }

    updateRecentActivity();
}

function updateRecentActivity() {
    const recentActivity = document.getElementById('recent-activity');
    if (!recentActivity) {
        return;
    }

    const activities = [];

    const recentContracts = getContractsForActiveUnit()
        .slice()
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 3);

    recentContracts.forEach(contract => {
        activities.push({
            type: 'contract',
            text: `New contract "${contract.title}" added`,
            date: contract.createdAt
        });
    });

    const recentTasks = getTasksForActiveUnit()
        .slice()
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 2);

    recentTasks.forEach(task => {
        activities.push({
            type: 'task',
            text: `New task "${task.title}" created`,
            date: task.createdAt
        });
    });

    activities.sort((a, b) => new Date(b.date) - new Date(a.date));

    if (activities.length === 0) {
        recentActivity.innerHTML = '<p style="color: #666; font-style: italic;">No recent activity to display</p>';
    } else {
        recentActivity.innerHTML = activities.slice(0, 5).map(activity => `
            <div style="padding: 0.5rem; border-bottom: 1px solid #e0e0e0;">
                <strong>${activity.text}</strong>
                <span style="color: #666; font-size: 0.8rem; float: right;">${formatDate(activity.date)}</span>
            </div>
        `).join('');
    }
}

function refreshDashboard() {
    loadData();
    const changes = handleVendorInsuranceAlerts();
    updateDashboard();
    showMessage('Dashboard refreshed', 'success');
    if (changes) {
        refreshActiveSection();
    }
}

function handleVendorInsuranceAlerts() {
    const now = new Date();
    const dayInMs = 24 * 60 * 60 * 1000;
    let dataChanged = false;

    window.vendors.forEach(vendor => {
        if (!vendor.coiExpiry) {
            if (vendor.coiAlertCreated) {
                vendor.coiAlertCreated = false;
                dataChanged = true;
            }
            return;
        }

        const expiryDate = new Date(vendor.coiExpiry);
        if (Number.isNaN(expiryDate.getTime())) {
            return;
        }

        const diffDays = Math.floor((expiryDate.getTime() - now.getTime()) / dayInMs);

        if (diffDays <= 30 && diffDays >= 0) {
            const taskCreated = createInsuranceAlertTask(vendor, expiryDate);
            if (!vendor.coiAlertCreated) {
                vendor.coiAlertCreated = true;
                dataChanged = true;
            }
            if (taskCreated) {
                dataChanged = true;
                sendInsuranceEmail(vendor, expiryDate);
            }
        } else if (diffDays > 30) {
            if (vendor.coiAlertCreated) {
                vendor.coiAlertCreated = false;
                dataChanged = true;
            }
        }
    });

    if (dataChanged) {
        saveData();
    }

    return dataChanged;
}

function createInsuranceAlertTask(vendor, expiryDate) {
    if (!vendor || !vendor.id) {
        return false;
    }

    const existingAlert = window.tasks.find(task =>
        task.alertType === 'COI_EXPIRY'
        && task.vendorId === vendor.id
        && task.status !== 'Completed'
    );

    if (existingAlert) {
        return false;
    }

    const relatedContract = window.contracts.find(contract =>
        contract.vendorId === vendor.id
        && matchesActiveBusinessUnit({ businessUnit: contract.businessUnit || vendor.businessUnit })
    ) || window.contracts.find(contract => contract.vendorId === vendor.id);

    const task = {
        id: Date.now(),
        title: `Insurance renewal for ${vendor.name}`,
        contractId: relatedContract ? relatedContract.id : null,
        vendorId: vendor.id,
        priority: 'High',
        dueDate: expiryDate.toISOString().split('T')[0],
        description: `Insurance policy ${vendor.policyNumber || 'N/A'} for ${vendor.name} expires on ${expiryDate.toLocaleDateString()}.`,
        status: 'Open',
        businessUnit: vendor.businessUnit || BUSINESS_UNITS[0],
        alertType: 'COI_EXPIRY',
        createdAt: new Date().toISOString()
    };

    window.tasks.push(task);
    return true;
}

function sendInsuranceEmail(vendor, expiryDate) {
    if (!vendor) {
        return;
    }

    const expiryText = expiryDate ? expiryDate.toLocaleDateString() : vendor.coiExpiry;
    console.info(`Insurance alert email: Policy ${vendor.policyNumber || 'N/A'} for ${vendor.name} expires on ${expiryText}.`);
}

function generatePolicyNumber(seed) {
    const base = typeof seed === 'number' ? seed : Date.now();
    return `FPLES-${String(base).padStart(6, '0')}`;
}

function createModal(title, content, size = 'normal') {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    const sizeClass = size === 'large' ? 'large' : '';
    modal.innerHTML = `
        <div class="modal-content ${sizeClass}">
            <div class="modal-header">
                <h3>${title}</h3>
                <button class="close-btn" onclick="closeModal()">&times;</button>
            </div>
            ${content}
        </div>
    `;
    return modal;
}

function closeModal() {
    const modal = document.querySelector('.modal');
    if (modal) {
        modal.remove();
    }
}

function showMessage(text, type) {
    const messageContainer = document.getElementById('messageContainer');
    if (!messageContainer) {
        return;
    }

    const message = document.createElement('div');
    message.className = `message ${type} show`;
    message.textContent = text;
    messageContainer.appendChild(message);

    setTimeout(() => {
        message.remove();
    }, 3000);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) {
        return '';
    }
    return date.toLocaleDateString();
}

function initializeSampleData() {
    if (window.vendors.length === 0) {
        const vendorNames = [
            'Arrow Software Solutions', 'Altiplano Systems', 'Fulcrum Inspections', 'TechCorp Solutions',
            'DataFlow Analytics', 'CloudTech Services', 'SecureNet Systems', 'InnovateIT Solutions',
            'ProActive Consulting', 'SmartGrid Technologies', 'EnergyMax Solutions', 'PowerFlow Systems',
            'GreenTech Innovations', 'EcoSolutions Inc', 'Renewable Energy Corp', 'SolarTech Systems',
            'WindPower Solutions', 'HydroEnergy Corp', 'BioFuel Technologies', 'CleanAir Systems',
            'Environmental Solutions', 'SafetyFirst Corp', 'ComplianceTech', 'Regulatory Solutions',
            'AuditPro Services', 'QualityAssurance Inc', 'TestTech Solutions', 'MonitorPro Systems',
            'AnalyticsPro Corp', 'Reporting Solutions'
        ];

        const categories = ['Software', 'Hardware', 'Professional Services', 'Maintenance', 'Consulting'];
        const statuses = ['Active', 'Inactive', 'Pending'];

        for (let i = 0; i < 30; i += 1) {
            const businessUnit = BUSINESS_UNITS[i % BUSINESS_UNITS.length];
            window.vendors.push({
                id: i + 1,
                name: vendorNames[i],
                category: categories[i % categories.length],
                contactPerson: `Contact ${i + 1}`,
                email: `contact${i + 1}@vendor${i + 1}.com`,
                phone: `(555) ${String(i + 1).padStart(3, '0')}-${String(i + 1000).padStart(4, '0')}`,
                description: `Description for vendor ${i + 1}`,
                status: statuses[i % statuses.length],
                contractId: `CT-${String(i + 1).padStart(4, '0')}`,
                coiStatus: Math.random() > 0.3 ? 'Valid' : 'Expired',
                coiExpiry: new Date(Date.now() + Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                poCount: Math.floor(Math.random() * 10) + 1,
                poValue: Math.floor(Math.random() * 500000) + 10000,
                performanceScore: Math.floor(Math.random() * 40) + 60,
                lastReview: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
                businessUnit,
                policyNumber: generatePolicyNumber(i + 1),
                coiAlertCreated: false
            });
        }
    }

    if (window.contracts.length === 0) {
        const contractTitles = [
            'Software License Agreement', 'Hardware Maintenance Contract', 'Professional Services Agreement',
            'Consulting Services Contract', 'Data Analytics Platform', 'Cloud Infrastructure Services',
            'Security Assessment Services', 'Network Monitoring Contract', 'Database Management Services',
            'Application Development Contract', 'System Integration Services', 'IT Support Contract',
            'Cybersecurity Services', 'Compliance Audit Services', 'Risk Assessment Contract',
            'Environmental Impact Study', 'Safety Training Services', 'Regulatory Compliance Services',
            'Performance Monitoring Contract', 'Quality Assurance Services', 'Testing Services Contract',
            'Documentation Services', 'Training Services Contract', 'Implementation Services',
            'Maintenance Services Contract', 'Support Services Agreement', 'Monitoring Services Contract',
            'Reporting Services Contract', 'Analytics Services Agreement', 'Consulting Services Contract'
        ];

        for (let i = 0; i < 30; i += 1) {
            const vendor = window.vendors[(i % window.vendors.length)];
            window.contracts.push({
                id: i + 1,
                title: contractTitles[i],
                vendorId: vendor ? vendor.id : ((i % window.vendors.length) + 1),
                contractType: vendor ? 'Vendor Contract' : 'Project Contract',
                startDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                endDate: new Date(Date.now() + Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                value: Math.floor(Math.random() * 500000) + 10000,
                description: `Contract description for ${contractTitles[i]}`,
                status: ['Active', 'Inactive', 'Pending'][i % 3],
                createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
                businessUnit: vendor ? vendor.businessUnit : BUSINESS_UNITS[0]
            });
        }
    }

    if (window.tasks.length === 0) {
        const taskTitles = [
            'System Implementation', 'Security Audit', 'Performance Review', 'Compliance Check',
            'Documentation Update', 'Training Session', 'Maintenance Task', 'Monitoring Setup',
            'Data Migration', 'Backup Configuration', 'Network Setup', 'Database Optimization',
            'User Training', 'System Testing', 'Code Review', 'Documentation Review',
            'Security Assessment', 'Performance Testing', 'Compliance Audit', 'Risk Assessment',
            'Environmental Impact Study', 'Safety Training', 'Regulatory Review', 'Quality Check',
            'System Upgrade', 'Data Analysis', 'Report Generation', 'Monitoring Setup',
            'Backup Verification', 'Security Update'
        ];

        const priorities = ['High', 'Medium', 'Low'];
        const statuses = ['Open', 'In Progress', 'Completed', 'On Hold'];

        for (let i = 0; i < 30; i += 1) {
            const contract = window.contracts[(i % window.contracts.length)];
            const vendor = window.vendors[(i % window.vendors.length)];
            window.tasks.push({
                id: i + 1,
                title: taskTitles[i],
                contractId: contract ? contract.id : ((i % window.contracts.length) + 1),
                vendorId: vendor ? vendor.id : ((i % window.vendors.length) + 1),
                priority: priorities[i % priorities.length],
                dueDate: new Date(Date.now() + Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                description: `Task description for ${taskTitles[i]}`,
                status: statuses[i % statuses.length],
                createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
                businessUnit: contract ? contract.businessUnit : (vendor ? vendor.businessUnit : BUSINESS_UNITS[0])
            });
        }
    }

    saveData();
}

// Expose functions globally for inline handlers and other modules
window.logout = logout;
window.showSection = showSection;
window.refreshDashboard = refreshDashboard;
window.saveData = saveData;
window.showMessage = showMessage;
window.createModal = createModal;
window.closeModal = closeModal;
window.formatDate = formatDate;
window.updateDashboard = updateDashboard;
window.setActiveBusinessUnit = setActiveBusinessUnit;
window.getActiveBusinessUnit = () => window.activeBusinessUnit;
window.handleVendorInsuranceAlerts = handleVendorInsuranceAlerts;

