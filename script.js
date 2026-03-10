// ===== Banker's Algorithm Implementation =====

// Switch between tabs
function switchTab(tabName) {
    const contents = document.querySelectorAll('.tab-content');
    const buttons = document.querySelectorAll('.tab-btn');

    contents.forEach(content => content.classList.remove('active'));
    buttons.forEach(btn => btn.classList.remove('active'));

    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');
}

// ===== SAFETY ALGORITHM =====

function generateSafetyInputFields() {
    const n = parseInt(document.getElementById('safetyProcesses').value);
    const m = parseInt(document.getElementById('safetyResources').value);

    if (n < 1 || m < 1) {
        alert('Please enter valid numbers');
        return;
    }

    let html = '';

    // Allocation Matrix
    html += '<div class="matrix-container">';
    html += '<h3>Allocation Matrix (A)</h3>';
    html += '<p style="color: #7f8c8d; margin-bottom: 10px; font-size: 0.9em;">Already allocated resources to each process</p>';
    html += '<div class="matrix-grid">';
    for (let i = 0; i < n; i++) {
        html += '<div class="matrix-row" style="grid-template-columns: repeat(' + m + ', 1fr);">';
        html += '<span style="font-weight: 600; color: #667eea; padding: 10px; grid-column: 1 / -1;">P' + i + '</span>';
        for (let j = 0; j < m; j++) {
            html += '<input type="number" id="alloc_' + i + '_' + j + '" min="0" value="0">';
        }
        html += '</div>';
    }
    html += '</div>';
    html += '</div>';

    // Maximum Matrix
    html += '<div class="matrix-container">';
    html += '<h3>Maximum Matrix (M)</h3>';
    html += '<p style="color: #7f8c8d; margin-bottom: 10px; font-size: 0.9em;">Maximum resources each process may need</p>';
    html += '<div class="matrix-grid">';
    for (let i = 0; i < n; i++) {
        html += '<div class="matrix-row" style="grid-template-columns: repeat(' + m + ', 1fr);">';
        html += '<span style="font-weight: 600; color: #667eea; padding: 10px; grid-column: 1 / -1;">P' + i + '</span>';
        for (let j = 0; j < m; j++) {
            html += '<input type="number" id="max_' + i + '_' + j + '" min="0" value="' + (j + 2) + '">';
        }
        html += '</div>';
    }
    html += '</div>';
    html += '</div>';

    // Available Resources
    html += '<div class="matrix-container">';
    html += '<h3>Available Resources (V)</h3>';
    html += '<p style="color: #7f8c8d; margin-bottom: 10px; font-size: 0.9em;">Available resources in the system</p>';
    html += '<div class="matrix-row" style="grid-template-columns: repeat(' + m + ', 1fr); grid-auto-columns: 1fr;">';
    for (let j = 0; j < m; j++) {
        html += '<input type="number" id="avail_' + j + '" min="0" value="' + (j + 3) + '">';
    }
    html += '</div>';
    html += '</div>';

    document.getElementById('safetyMatricesContainer').innerHTML = html;
}

function executeSafetyAlgorithm() {
    const n = parseInt(document.getElementById('safetyProcesses').value);
    const m = parseInt(document.getElementById('safetyResources').value);

    if (n < 1 || m < 1) {
        alert('Please generate input fields first');
        return;
    }

    // Read Allocation Matrix
    const allocation = [];
    for (let i = 0; i < n; i++) {
        allocation[i] = [];
        for (let j = 0; j < m; j++) {
            allocation[i][j] = parseInt(document.getElementById('alloc_' + i + '_' + j).value) || 0;
        }
    }

    // Read Maximum Matrix
    const maximum = [];
    for (let i = 0; i < n; i++) {
        maximum[i] = [];
        for (let j = 0; j < m; j++) {
            maximum[i][j] = parseInt(document.getElementById('max_' + i + '_' + j).value) || 0;
        }
    }

    // Read Available Resources
    const available = [];
    for (let j = 0; j < m; j++) {
        available[j] = parseInt(document.getElementById('avail_' + j).value) || 0;
    }

    // Calculate Need Matrix
    const need = [];
    for (let i = 0; i < n; i++) {
        need[i] = [];
        for (let j = 0; j < m; j++) {
            need[i][j] = maximum[i][j] - allocation[i][j];
        }
    }

    // Run Safety Algorithm
    const result = checkSafety(n, m, allocation, maximum, available, need);

    // Display results
    displaySafetyResults(result);
}

function checkSafety(n, m, allocation, maximum, available, need) {
    const work = available.slice();
    const finish = new Array(n).fill(false);
    const safeSequence = [];

    for (let count = 0; count < n; count++) {
        let found = false;

        for (let i = 0; i < n; i++) {
            if (!finish[i]) {
                let canAllocate = true;

                // Check if Need[i] <= Work
                for (let j = 0; j < m; j++) {
                    if (need[i][j] > work[j]) {
                        canAllocate = false;
                        break;
                    }
                }

                if (canAllocate) {
                    // Allocate resources
                    for (let j = 0; j < m; j++) {
                        work[j] += allocation[i][j];
                    }

                    finish[i] = true;
                    safeSequence.push(i);
                    found = true;
                    break;
                }
            }
        }

        if (!found) {
            // System is not safe
            return {
                isSafe: false,
                safeSequence: [],
                work: work
            };
        }
    }

    return {
        isSafe: true,
        safeSequence: safeSequence,
        work: work
    };
}

function displaySafetyResults(result) {
    const outputDiv = document.getElementById('safetyOutput');
    const resultDiv = document.getElementById('safetyResult');

    if (result.isSafe) {
        const sequence = result.safeSequence.map(i => 'P' + i).join(' → ');
        resultDiv.innerHTML = `
            <div class="result-safe">
                <div class="result-safe-header">✓ System is in a SAFE STATE</div>
                <p><strong>Safe Sequence:</strong></p>
                <div class="sequence-display">${sequence}</div>
                <p style="margin-top: 15px;">The system can satisfy all requests for remaining processes by following this safe sequence. No deadlock will occur.</p>
            </div>
        `;
    } else {
        resultDiv.innerHTML = `
            <div class="result-unsafe">
                <div class="result-unsafe-header">✗ System is in an UNSAFE STATE</div>
                <p>The system cannot guarantee that all processes will complete without deadlock. No safe sequence exists.</p>
            </div>
        `;
    }

    outputDiv.classList.remove('hidden');
}

// ===== RESOURCE REQUEST ALGORITHM =====

function generateRequestInputFields() {
    const n = parseInt(document.getElementById('requestProcesses').value);
    const m = parseInt(document.getElementById('requestResources').value);

    if (n < 1 || m < 1) {
        alert('Please enter valid numbers');
        return;
    }

    let html = '';

    // Allocation Matrix
    html += '<div class="matrix-container">';
    html += '<h3>Allocation Matrix (A)</h3>';
    html += '<p style="color: #7f8c8d; margin-bottom: 10px; font-size: 0.9em;">Already allocated resources to each process</p>';
    html += '<div class="matrix-grid">';
    for (let i = 0; i < n; i++) {
        html += '<div class="matrix-row" style="grid-template-columns: repeat(' + m + ', 1fr);">';
        html += '<span style="font-weight: 600; color: #667eea; padding: 10px; grid-column: 1 / -1;">P' + i + '</span>';
        for (let j = 0; j < m; j++) {
            html += '<input type="number" id="req_alloc_' + i + '_' + j + '" min="0" value="0">';
        }
        html += '</div>';
    }
    html += '</div>';
    html += '</div>';

    // Maximum Matrix
    html += '<div class="matrix-container">';
    html += '<h3>Maximum Matrix (M)</h3>';
    html += '<p style="color: #7f8c8d; margin-bottom: 10px; font-size: 0.9em;">Maximum resources each process may need</p>';
    html += '<div class="matrix-grid">';
    for (let i = 0; i < n; i++) {
        html += '<div class="matrix-row" style="grid-template-columns: repeat(' + m + ', 1fr);">';
        html += '<span style="font-weight: 600; color: #667eea; padding: 10px; grid-column: 1 / -1;">P' + i + '</span>';
        for (let j = 0; j < m; j++) {
            html += '<input type="number" id="req_max_' + i + '_' + j + '" min="0" value="' + (j + 2) + '">';
        }
        html += '</div>';
    }
    html += '</div>';
    html += '</div>';

    // Available Resources
    html += '<div class="matrix-container">';
    html += '<h3>Available Resources (V)</h3>';
    html += '<p style="color: #7f8c8d; margin-bottom: 10px; font-size: 0.9em;">Available resources in the system</p>';
    html += '<div class="matrix-row" style="grid-template-columns: repeat(' + m + ', 1fr); grid-auto-columns: 1fr;">';
    for (let j = 0; j < m; j++) {
        html += '<input type="number" id="req_avail_' + j + '" min="0" value="' + (j + 3) + '">';
    }
    html += '</div>';
    html += '</div>';

    document.getElementById('requestMatricesContainer').innerHTML = html;

    // Generate request input fields
    let requestHtml = '';
    for (let j = 0; j < m; j++) {
        requestHtml += '<div class="input-group">';
        requestHtml += '<label for="request_' + j + '">Resource ' + j + ':</label>';
        requestHtml += '<input type="number" id="request_' + j + '" min="0" value="0">';
        requestHtml += '</div>';
    }
    document.getElementById('requestResourcesContainer').innerHTML = requestHtml;
    document.getElementById('requestInputContainer').classList.remove('hidden');
}

function executeRequestAlgorithm() {
    const n = parseInt(document.getElementById('requestProcesses').value);
    const m = parseInt(document.getElementById('requestResources').value);
    const processId = parseInt(document.getElementById('requestProcessId').value);

    if (n < 1 || m < 1 || processId < 0 || processId >= n) {
        alert('Please generate input fields and enter a valid process ID');
        return;
    }

    // Read Allocation Matrix
    const allocation = [];
    for (let i = 0; i < n; i++) {
        allocation[i] = [];
        for (let j = 0; j < m; j++) {
            allocation[i][j] = parseInt(document.getElementById('req_alloc_' + i + '_' + j).value) || 0;
        }
    }

    // Read Maximum Matrix
    const maximum = [];
    for (let i = 0; i < n; i++) {
        maximum[i] = [];
        for (let j = 0; j < m; j++) {
            maximum[i][j] = parseInt(document.getElementById('req_max_' + i + '_' + j).value) || 0;
        }
    }

    // Read Available Resources
    const available = [];
    for (let j = 0; j < m; j++) {
        available[j] = parseInt(document.getElementById('req_avail_' + j).value) || 0;
    }

    // Read Request
    const request = [];
    for (let j = 0; j < m; j++) {
        request[j] = parseInt(document.getElementById('request_' + j).value) || 0;
    }

    // Calculate Need Matrix
    const need = [];
    for (let i = 0; i < n; i++) {
        need[i] = [];
        for (let j = 0; j < m; j++) {
            need[i][j] = maximum[i][j] - allocation[i][j];
        }
    }

    // Run Resource Request Algorithm
    const result = checkResourceRequest(n, m, processId, allocation, maximum, available, need, request);

    // Display results
    displayRequestResults(result, request, processId);
}

function checkResourceRequest(n, m, processId, allocation, maximum, available, need, request) {
    // Step 1: Check if request <= need
    for (let j = 0; j < m; j++) {
        if (request[j] > need[processId][j]) {
            return {
                isGranted: false,
                reason: 'requested allocation exceeds need'
            };
        }
    }

    // Step 2: Check if request <= available
    for (let j = 0; j < m; j++) {
        if (request[j] > available[j]) {
            return {
                isGranted: false,
                reason: 'requested resources are not available'
            };
        }
    }

    // Step 3: Simulate allocation and check safety
    const newAllocation = allocation.map(row => [...row]);
    const newAvailable = available.slice();
    const newNeed = need.map(row => [...row]);

    for (let j = 0; j < m; j++) {
        newAllocation[processId][j] += request[j];
        newAvailable[j] -= request[j];
        newNeed[processId][j] -= request[j];
    }

    // Check if new state is safe
    const safetyResult = checkSafety(n, m, newAllocation, maximum, newAvailable, newNeed);

    return {
        isGranted: safetyResult.isSafe,
        reason: safetyResult.isSafe ? 'safe state maintained' : 'would result in unsafe state'
    };
}

function displayRequestResults(result, request, processId) {
    const outputDiv = document.getElementById('requestOutput');
    const resultDiv = document.getElementById('requestResult');
    const requestStr = request.join(', ');

    if (result.isGranted) {
        resultDiv.innerHTML = `
            <div class="result-granted">
                <div class="result-granted-header">✓ Request GRANTED</div>
                <p><strong>Process:</strong> P${processId}</p>
                <p><strong>Request:</strong> [${requestStr}]</p>
                <p><strong>Reason:</strong> The requested resources can be allocated while maintaining a safe state. No deadlock will occur.</p>
            </div>
        `;
    } else {
        resultDiv.innerHTML = `
            <div class="result-denied">
                <div class="result-denied-header">✗ Request DENIED</div>
                <p><strong>Process:</strong> P${processId}</p>
                <p><strong>Request:</strong> [${requestStr}]</p>
                <p><strong>Reason:</strong> ${result.reason.charAt(0).toUpperCase() + result.reason.slice(1)}. Allocating these resources would lead to an unsafe state or deadlock.</p>
            </div>
        `;
    }

    outputDiv.classList.remove('hidden');
}
