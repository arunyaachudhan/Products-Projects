function displayTasks() {
    const container = document.getElementById('tasks-cards-container');
    if (!container) {
        return;
    }

    container.innerHTML = '';

    const activeUnit = window.getActiveBusinessUnit ? window.getActiveBusinessUnit() : window.activeBusinessUnit;
    const defaultUnit = window.BUSINESS_UNITS ? window.BUSINESS_UNITS[0] : '';
    const filteredTasks = window.tasks.filter(task => (task.businessUnit || defaultUnit) === activeUnit);

    if (filteredTasks.length === 0) {
        container.innerHTML = '<p style="color: #666; font-style: italic;">No tasks for this business unit.</p>';
        return;
    }

    filteredTasks.forEach(task => {
        const contract = window.contracts.find(c => c.id === task.contractId);
        const vendor = window.vendors.find(v => v.id === task.vendorId);
        const statusClass = task.status.toLowerCase().replace(/\s+/g, '-');
        const priorityLabel = task.priority || 'Medium';
        const priorityClass = priorityLabel.toLowerCase();
        const card = document.createElement('div');
        card.className = 'card-item task-card';
        card.innerHTML = `
            <div class="card-header">
                <div>
                    <div class="card-title">${task.title}</div>
                    <div class="card-subtitle">Task ID: ${task.id}</div>
                    <div class="card-subtitle">Business Unit: ${task.businessUnit}</div>
                </div>
                <span class="card-status status-${statusClass}">${task.status}</span>
            </div>

            <div class="card-info">
                <div class="card-info-item">
                    <i class="fas fa-file-contract"></i>
                    <span>Contract: ${contract ? contract.title : 'Unknown'}</span>
                </div>
                <div class="card-info-item">
                    <i class="fas fa-building"></i>
                    <span>Vendor: ${vendor ? vendor.name : 'Unknown'}</span>
                </div>
                <div class="card-info-item">
                    <i class="fas fa-exclamation-circle"></i>
                    <span>Priority: <span class="task-priority priority-${priorityClass}">${priorityLabel}</span></span>
                </div>
                <div class="card-info-item">
                    <i class="fas fa-calendar"></i>
                    <span class="task-due-date">Due: ${task.dueDate || 'Not set'}</span>
                </div>
            </div>

            <div class="card-description">
                ${task.description || 'No description available'}
            </div>

            <div class="card-actions">
                <button class="btn-success" onclick="updateTaskStatus(${task.id}, 'Completed')">
                    <i class="fas fa-check"></i> Complete
                </button>
                <button class="btn-warning" onclick="editTask(${task.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-danger" onclick="deleteTask(${task.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        `;
        container.appendChild(card);
    });
}

function showAddTaskModal() {
    const activeUnit = window.getActiveBusinessUnit ? window.getActiveBusinessUnit() : window.activeBusinessUnit;
    const defaultUnit = window.BUSINESS_UNITS ? window.BUSINESS_UNITS[0] : '';
    const contractsForUnit = window.contracts.filter(contract => (contract.businessUnit || defaultUnit) === activeUnit);
    const vendorsForUnit = window.vendors.filter(vendor => (vendor.businessUnit || defaultUnit) === activeUnit);

    const modal = createModal('Add New Task', `
        <form id="taskForm" onsubmit="addTask(event)">
            <div class="form-row">
                <div class="form-group">
                    <label>Task Title *</label>
                    <input type="text" name="title" required>
                </div>
                <div class="form-group">
                    <label>Contract *</label>
                    <select name="contractId" required>
                        <option value="">Select Contract</option>
                        ${contractsForUnit.map(c => `<option value="${c.id}">${c.title}</option>`).join('')}
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Vendor *</label>
                    <select name="vendorId" required>
                        <option value="">Select Vendor</option>
                        ${vendorsForUnit.map(v => `<option value="${v.id}">${v.name}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Priority</label>
                    <select name="priority">
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Due Date</label>
                    <input type="date" name="dueDate">
                </div>
            </div>
            <div class="form-group">
                <label>Description</label>
                <textarea name="description" rows="3"></textarea>
            </div>
            <div class="form-group">
                <label>Status</label>
                <select name="status">
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Completed">Completed</option>
                </select>
            </div>
            <div style="text-align: right; margin-top: 1rem;">
                <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn-primary">Add Task</button>
            </div>
        </form>
    `);

    const modalContainer = document.getElementById('modalContainer');
    if (modalContainer) {
        modalContainer.appendChild(modal);
    }
}

function addTask(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const contractId = parseInt(formData.get('contractId'), 10);
    const vendorId = parseInt(formData.get('vendorId'), 10);
    const contract = window.contracts.find(c => c.id === contractId);
    const vendor = window.vendors.find(v => v.id === vendorId);
    const activeUnit = window.getActiveBusinessUnit ? window.getActiveBusinessUnit() : window.activeBusinessUnit;
    const task = {
        id: Date.now(),
        title: formData.get('title'),
        contractId,
        vendorId,
        priority: formData.get('priority'),
        dueDate: formData.get('dueDate'),
        description: formData.get('description'),
        status: formData.get('status'),
        businessUnit: (contract && contract.businessUnit) || (vendor && vendor.businessUnit) || activeUnit,
        createdAt: new Date().toISOString()
    };

    window.tasks.push(task);
    saveData();
    displayTasks();
    updateDashboard();
    closeModal();
    showMessage('Task added successfully', 'success');
}

function updateTaskStatus(taskId, newStatus) {
    const task = window.tasks.find(t => t.id === taskId);
    if (!task) {
        return;
    }

    task.status = newStatus;
    task.updatedAt = new Date().toISOString();
    saveData();
    displayTasks();
    updateDashboard();
    showMessage('Task status updated successfully', 'success');
}

function editTask(taskId) {
    const task = window.tasks.find(t => t.id === taskId);
    if (!task) {
        return;
    }

    const defaultUnit = window.BUSINESS_UNITS ? window.BUSINESS_UNITS[0] : '';
    const taskUnit = task.businessUnit || (window.getActiveBusinessUnit ? window.getActiveBusinessUnit() : window.activeBusinessUnit);
    const contractsForUnit = window.contracts.filter(c => (c.businessUnit || defaultUnit) === taskUnit);
    const vendorsForUnit = window.vendors.filter(v => (v.businessUnit || defaultUnit) === taskUnit);

    const modal = createModal('Edit Task', `
        <form id="editTaskForm" onsubmit="updateTask(event, ${taskId})">
            <div class="form-row">
                <div class="form-group">
                    <label>Task Title *</label>
                    <input type="text" name="title" value="${task.title}" required>
                </div>
                <div class="form-group">
                    <label>Contract *</label>
                    <select name="contractId" required>
                        <option value="">Select Contract</option>
                        ${contractsForUnit.map(c => `<option value="${c.id}" ${c.id === task.contractId ? 'selected' : ''}>${c.title}</option>`).join('')}
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Vendor *</label>
                    <select name="vendorId" required>
                        <option value="">Select Vendor</option>
                        ${vendorsForUnit.map(v => `<option value="${v.id}" ${v.id === task.vendorId ? 'selected' : ''}>${v.name}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Priority</label>
                    <select name="priority">
                        <option value="Low" ${task.priority === 'Low' ? 'selected' : ''}>Low</option>
                        <option value="Medium" ${task.priority === 'Medium' ? 'selected' : ''}>Medium</option>
                        <option value="High" ${task.priority === 'High' ? 'selected' : ''}>High</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Due Date</label>
                    <input type="date" name="dueDate" value="${task.dueDate || ''}">
                </div>
            </div>
            <div class="form-group">
                <label>Description</label>
                <textarea name="description" rows="3">${task.description || ''}</textarea>
            </div>
            <div class="form-group">
                <label>Status</label>
                <select name="status">
                    <option value="Open" ${task.status === 'Open' ? 'selected' : ''}>Open</option>
                    <option value="In Progress" ${task.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                    <option value="On Hold" ${task.status === 'On Hold' ? 'selected' : ''}>On Hold</option>
                    <option value="Completed" ${task.status === 'Completed' ? 'selected' : ''}>Completed</option>
                </select>
            </div>
            <div style="text-align: right; margin-top: 1rem;">
                <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn-primary">Update Task</button>
            </div>
        </form>
    `);

    const modalContainer = document.getElementById('modalContainer');
    if (modalContainer) {
        modalContainer.appendChild(modal);
    }
}

function updateTask(event, taskId) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const task = window.tasks.find(t => t.id === taskId);

    if (!task) {
        return;
    }

    const contractId = parseInt(formData.get('contractId'), 10);
    const vendorId = parseInt(formData.get('vendorId'), 10);
    const contract = window.contracts.find(c => c.id === contractId);
    const vendor = window.vendors.find(v => v.id === vendorId);

    task.title = formData.get('title');
    task.contractId = contractId;
    task.vendorId = vendorId;
    task.priority = formData.get('priority');
    task.dueDate = formData.get('dueDate');
    task.description = formData.get('description');
    task.status = formData.get('status');
    task.businessUnit = (contract && contract.businessUnit) || (vendor && vendor.businessUnit) || task.businessUnit;
    task.updatedAt = new Date().toISOString();

    saveData();
    displayTasks();
    updateDashboard();
    closeModal();
    showMessage('Task updated successfully', 'success');
}

function deleteTask(taskId) {
    if (!confirm('Are you sure you want to delete this task?')) {
        return;
    }

    window.tasks = window.tasks.filter(t => t.id !== taskId);
    saveData();
    displayTasks();
    updateDashboard();
    showMessage('Task deleted successfully', 'success');
}

function searchTasks() {
    const searchTerm = document.getElementById('taskSearch')?.value.toLowerCase() || '';
    const cards = document.querySelectorAll('.task-card');

    cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

function filterTasks() {
    const statusFilter = document.getElementById('taskStatusFilter')?.value || '';
    const priorityFilter = document.getElementById('taskPriorityFilter')?.value || '';
    const cards = document.querySelectorAll('.task-card');

    cards.forEach(card => {
        const statusElement = card.querySelector('.card-status');
        const priorityElement = card.querySelector('.task-priority');

        const statusMatch = !statusFilter || (statusElement && statusElement.textContent.includes(statusFilter));
        const priorityMatch = !priorityFilter || (priorityElement && priorityElement.textContent.includes(priorityFilter));

        card.style.display = statusMatch && priorityMatch ? '' : 'none';
    });
}

window.displayTasks = displayTasks;
window.showAddTaskModal = showAddTaskModal;
window.addTask = addTask;
window.updateTaskStatus = updateTaskStatus;
window.editTask = editTask;
window.updateTask = updateTask;
window.deleteTask = deleteTask;
window.searchTasks = searchTasks;
window.filterTasks = filterTasks;
