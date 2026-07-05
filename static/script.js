// script.js - Client-side logic for the FinanceAI interface

let currentAgent = 'expense';

const agentConfig = {
    expense: {
        title: 'Track Expense',
        icon: 'bi-wallet2',
        colorClass: 'text-emerald'
    },
    budget: {
        title: 'Generate Budget Plan',
        icon: 'bi-pie-chart',
        colorClass: 'text-primary'
    },
    fraud: {
        title: 'Analyse Fraud Risk',
        icon: 'bi-shield-exclamation',
        colorClass: 'text-danger'
    },
    investment: {
        title: 'Investment Advisory',
        icon: 'bi-graph-up-arrow',
        colorClass: 'text-gold'
    }
};

/**
 * Handles toggling between different Agent views.
 * Swaps visible forms, headers, icons, and clears response states.
 */
function switchAgent(agent) {
    currentAgent = agent;
    
    // Update button states
    document.querySelectorAll('.btn-agent').forEach(btn => {
        btn.classList.remove('active');
    });
    const activeBtn = document.querySelector(`.btn-${agent}`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }
    
    // Update Form Title, Icon and styling classes
    const config = agentConfig[agent];
    const formTitle = document.getElementById('form-title');
    const formIcon = document.getElementById('form-icon');
    
    if (formTitle && formIcon) {
        formTitle.innerText = config.title;
        formTitle.className = `mb-0 fw-semibold ${config.colorClass}`;
        formIcon.className = `bi ${config.icon} ${config.colorClass} fs-4 me-3`;
    }
    
    // Hide all forms, then display target form
    document.querySelectorAll('.agent-form').forEach(form => {
        form.classList.add('d-none');
    });
    const targetForm = document.getElementById(`form-${agent}`);
    if (targetForm) {
        targetForm.classList.remove('d-none');
    }
    
    // Clear previous results or error alerts
    hideAlert();
    hideResult();
}

// Attach event listeners to all agent forms on load
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.agent-form').forEach(form => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            hideAlert();
            hideResult();
            
            let payload = {};
            let endpoint = '';
            
            // Construct payload based on active agent
            if (currentAgent === 'expense') {
                endpoint = '/expense';
                payload = {
                    amount: parseFloat(document.getElementById('expense-amount').value),
                    category: document.getElementById('expense-category').value,
                    description: document.getElementById('expense-description').value
                };
            } else if (currentAgent === 'budget') {
                endpoint = '/budget';
                payload = {
                    salary: parseFloat(document.getElementById('budget-salary').value)
                };
            } else if (currentAgent === 'fraud') {
                endpoint = '/fraud';
                payload = {
                    amount: parseFloat(document.getElementById('fraud-amount').value),
                    location: document.getElementById('fraud-location').value,
                    time: document.getElementById('fraud-time').value
                };
                
                const prevLoc = document.getElementById('fraud-prev-location').value;
                if (prevLoc && prevLoc.trim() !== '') {
                    payload.previous_location = prevLoc;
                }
                
                const count = document.getElementById('fraud-count').value;
                if (count && count.trim() !== '') {
                    payload.transaction_count_today = parseInt(count);
                }
            } else if (currentAgent === 'investment') {
                endpoint = '/investment';
                payload = {
                    company: document.getElementById('investment-company').value
                };
            }
            
            try {
                showLoading();
                
                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });
                
                const data = await response.json();
                
                if (!response.ok) {
                    throw new Error(data.error || `Server returned error status ${response.status}`);
                }
                
                displayResult(data);
            } catch (err) {
                hideResult();
                showAlert(err.message);
            }
        });
    });
});

/**
 * Format and display the successful response payload inside metric templates.
 */
function displayResult(data) {
    const contentDiv = document.getElementById('result-content');
    const resultCard = document.getElementById('result-card');
    const timestampSpan = document.getElementById('response-timestamp');
    
    if (!contentDiv || !resultCard) return;
    
    // Update simple timestamp
    timestampSpan.innerText = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    let html = '';
    
    if (currentAgent === 'expense') {
        html = `
            <div class="row g-3">
                <div class="col-12">
                    <div class="alert alert-success bg-success-subtle border-success text-success d-flex align-items-center mb-3">
                        <i class="bi bi-check-circle-fill me-2 fs-5"></i>
                        <span>Transaction recorded successfully in database!</span>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="metric-card">
                        <div class="text-secondary fs-7 mb-1">TODAY'S SPENDING TOTAL</div>
                        <div class="fs-3 fw-bold text-emerald">₹${parseFloat(data.today).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="metric-card">
                        <div class="text-secondary fs-7 mb-1">CURRENT MONTH SPENDING</div>
                        <div class="fs-3 fw-bold text-info">₹${parseFloat(data.month).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                    </div>
                </div>
            </div>
        `;
    } else if (currentAgent === 'budget') {
        const total = data.needs + data.wants + data.savings;
        const needsPct = (data.needs / total * 100).toFixed(0);
        const wantsPct = (data.wants / total * 100).toFixed(0);
        const savingsPct = (data.savings / total * 100).toFixed(0);
        
        html = `
            <div class="row g-3">
                <div class="col-12 mb-2">
                    <h6 class="text-secondary mb-2 fw-semibold">Allocation Rules Visualized (50% / 30% / 20%)</h6>
                    <div class="progress" style="height: 24px; background-color: rgba(255,255,255,0.05); border-radius: 8px; overflow: hidden;">
                        <div class="progress-bar bg-primary" role="progressbar" style="width: ${needsPct}%">${needsPct}% Needs</div>
                        <div class="progress-bar bg-warning text-dark" role="progressbar" style="width: ${wantsPct}%">${wantsPct}% Wants</div>
                        <div class="progress-bar bg-success" role="progressbar" style="width: ${savingsPct}%">${savingsPct}% Savings</div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="metric-card text-center">
                        <div class="text-primary fw-bold fs-7 mb-1"><i class="bi bi-house me-1"></i>NEEDS (50%)</div>
                        <div class="fs-4 fw-bold">₹${parseFloat(data.needs).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                        <div class="text-secondary fs-7 mt-1">Groceries, rent, utility bills</div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="metric-card text-center">
                        <div class="text-warning fw-bold fs-7 mb-1"><i class="bi bi-gift me-1"></i>WANTS (30%)</div>
                        <div class="fs-4 fw-bold">₹${parseFloat(data.wants).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                        <div class="text-secondary fs-7 mt-1">Dining, travel, shopping</div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="metric-card text-center">
                        <div class="text-success fw-bold fs-7 mb-1"><i class="bi bi-piggy-bank me-1"></i>SAVINGS (20%)</div>
                        <div class="fs-4 fw-bold">₹${parseFloat(data.savings).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                        <div class="text-secondary fs-7 mt-1">Investments, emergency savings</div>
                    </div>
                </div>
            </div>
        `;
    } else if (currentAgent === 'fraud') {
        let badgeColor = 'bg-success';
        let textColor = 'text-success';
        let alertIcon = 'bi-shield-check';
        
        if (data.status === 'Medium Risk') {
            badgeColor = 'bg-warning text-dark';
            textColor = 'text-warning';
            alertIcon = 'bi-shield-exclamation';
        } else if (data.status === 'High Risk') {
            badgeColor = 'bg-danger';
            textColor = 'text-danger';
            alertIcon = 'bi-shield-slash-fill';
        }
        
        html = `
            <div class="row g-3 align-items-center">
                <div class="col-md-4 text-center">
                    <div class="d-inline-block rounded-circle p-3 bg-opacity-10 ${badgeColor} mb-2">
                        <i class="bi ${alertIcon} ${textColor} fs-1"></i>
                    </div>
                    <div class="fs-6 text-secondary fw-semibold mt-1">CLASSIFICATION</div>
                    <span class="badge ${badgeColor} px-3 py-2 fs-6 mt-1">${data.status}</span>
                </div>
                <div class="col-md-8">
                    <div class="metric-card">
                        <div class="text-secondary fs-7 mb-1">TOTAL SCORING POINTS</div>
                        <div class="fs-2 fw-bold ${textColor}">${data.risk} <span class="fs-5 text-secondary">/ 100</span></div>
                        <div class="progress mt-2" style="height: 8px;">
                            <div class="progress-bar ${badgeColor}" role="progressbar" style="width: ${data.risk}%"></div>
                        </div>
                        <div class="text-secondary fs-7 mt-2">
                            ${data.risk > 70 ? 'High alert: Multiple risk factors detected. Security verification recommended.' : 
                              data.risk > 30 ? 'Caution: Minor anomalies detected. Keep review active.' : 
                              'Approved: Score lies within standard bounds.'}
                        </div>
                    </div>
                </div>
            </div>
        `;
    } else if (currentAgent === 'investment') {
        let badgeColor = 'bg-success';
        let textColor = 'text-success';
        let cardBorder = 'border-success';
        
        if (data.recommendation === 'Hold') {
            badgeColor = 'bg-warning text-dark';
            textColor = 'text-warning';
            cardBorder = 'border-warning';
        } else if (data.recommendation === 'Sell') {
            badgeColor = 'bg-danger';
            textColor = 'text-danger';
            cardBorder = 'border-danger';
        }
        
        html = `
            <div class="row g-3">
                <div class="col-md-6">
                    <div class="metric-card border-start border-4 ${cardBorder}">
                        <div class="text-secondary fs-7 mb-1">ADVISORY RECOMMENDATION</div>
                        <span class="badge ${badgeColor} px-3 py-2 fs-5 mt-1">${data.recommendation}</span>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="metric-card">
                        <div class="text-secondary fs-7 mb-1">DETERMINED RISK</div>
                        <div class="fs-3 fw-bold text-light">${data.risk} Risk Profile</div>
                    </div>
                </div>
            </div>
        `;
    }
    
    contentDiv.innerHTML = html;
    resultCard.classList.remove('d-none');
}

/**
 * Display loading spinner while request is outstanding.
 */
function showLoading() {
    const contentDiv = document.getElementById('result-content');
    const resultCard = document.getElementById('result-card');
    
    if (contentDiv && resultCard) {
        contentDiv.innerHTML = `
            <div class="text-center py-4">
                <div class="spinner-border text-info" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="text-secondary mt-3 mb-0">Contacting FinanceAI Agent...</p>
            </div>
        `;
        resultCard.classList.remove('d-none');
    }
}

function hideResult() {
    const card = document.getElementById('result-card');
    if (card) card.classList.add('d-none');
}

function showAlert(message) {
    const alertDiv = document.getElementById('api-alert');
    const textSpan = document.getElementById('api-alert-text');
    if (alertDiv && textSpan) {
        textSpan.innerText = message;
        alertDiv.classList.remove('d-none');
    }
}

function hideAlert() {
    const alertDiv = document.getElementById('api-alert');
    if (alertDiv) alertDiv.classList.add('d-none');
}
