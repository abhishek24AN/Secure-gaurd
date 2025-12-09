// Application State
const state = {
    activeTab: 'email',
    loading: false,
    results: {
        email: null,
        url: null,
        pdf: null,
        image: null
    },
    errors: {
        email: null,
        url: null,
        pdf: null,
        image: null
    }
};

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initTabNavigation();
    initEmailAnalysis();
    initURLChecker();
    initPDFAnalysis();
    initImageVerification();
});

// Tab Navigation
function initTabNavigation() {
    const tabButtons = document.querySelectorAll('.tab-button');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabName = button.dataset.tab;
            switchTab(tabName);
        });
    });
}

function switchTab(tabName) {
    // Update state
    state.activeTab = tabName;
    
    // Update tab buttons
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active');
        btn.setAttribute('aria-selected', 'false');
    });
    
    const activeButton = document.querySelector(`[data-tab="${tabName}"]`);
    activeButton.classList.add('active');
    activeButton.setAttribute('aria-selected', 'true');
    
    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    document.getElementById(`${tabName}-tab`).classList.add('active');
}

// Email Analysis
function initEmailAnalysis() {
    const form = document.getElementById('email-form');
    const input = document.getElementById('email-input');
    const errorSpan = document.getElementById('email-error');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Clear previous error
        errorSpan.textContent = '';
        
        // Validate input
        const emailContent = input.value.trim();
        if (!emailContent) {
            errorSpan.textContent = 'Please enter email content';
            return;
        }
        
        // Show loading
        showLoading('Analyzing email...');
        
        try {
            // Create FormData
            const formData = new FormData();
            formData.append('raw', emailContent);
            
            // Make API request
            const response = await fetch('/analyze/email', {
                method: 'POST',
                body: formData
            });
            
            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`);
            }
            
            const data = await response.json();
            
            // Store result
            state.results.email = data;
            state.errors.email = null;
            
            // Display result
            displayEmailResult(data);
            
        } catch (error) {
            console.error('Email analysis error:', error);
            state.errors.email = error.message;
            displayError('email-results', error.message);
        } finally {
            hideLoading();
        }
    });
}

function displayEmailResult(data) {
    const resultsContainer = document.getElementById('email-results');
    
    // Calculate spam percentage
    const spamPercentage = Math.round(data.score * 100);
    
    // Determine risk level
    let riskLevel, riskClass, riskBadge;
    if (data.score < 0.3) {
        riskLevel = 'Low Risk';
        riskClass = 'safe';
        riskBadge = 'badge-success';
    } else if (data.score < 0.7) {
        riskLevel = 'Medium Risk';
        riskClass = 'warning';
        riskBadge = 'badge-warning';
    } else {
        riskLevel = 'High Risk';
        riskClass = 'danger';
        riskBadge = 'badge-danger';
    }
    
    // Build HTML
    let html = `
        <div class="results-card">
            <div class="result-header">
                <h3 class="result-title">Analysis Results</h3>
                <span class="badge ${riskBadge}">${riskLevel}</span>
            </div>
            
            <div class="spam-score">
                <div class="score-circle ${riskClass}">
                    ${spamPercentage}%
                </div>
                <div class="score-label">Spam Probability</div>
            </div>
            
            <div class="result-section">
                <h3>📊 Details</h3>
                <div class="info-row">
                    <span class="info-label">Sender:</span>
                    <span class="info-value">${escapeHtml(data.from || 'Unknown')}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Spam Score:</span>
                    <span class="info-value">${data.score.toFixed(2)} / 1.00</span>
                </div>
            </div>
    `;
    
    // Add reasons if any
    if (data.reasons && data.reasons.length > 0) {
        html += `
            <div class="result-section">
                <h3>⚠️ Spam Indicators Found</h3>
                <ul class="result-list">
                    ${data.reasons.map(reason => `<li>${escapeHtml(reason)}</li>`).join('')}
                </ul>
            </div>
        `;
    } else {
        html += `
            <div class="result-section">
                <h3>✅ No Spam Indicators</h3>
                <p style="color: var(--success-color); padding: 12px; background: white; border-radius: 8px;">
                    This email appears to be legitimate with no obvious spam indicators.
                </p>
            </div>
        `;
    }
    
    html += `</div>`;
    
    resultsContainer.innerHTML = html;
}

// URL Checker
function initURLChecker() {
    const form = document.getElementById('url-form');
    const input = document.getElementById('url-input');
    const errorSpan = document.getElementById('url-error');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        errorSpan.textContent = '';
        
        const url = input.value.trim();
        if (!url) {
            errorSpan.textContent = 'Please enter a URL';
            return;
        }
        
        showLoading('Checking URL...');
        
        try {
            const formData = new FormData();
            formData.append('url', url);
            
            const response = await fetch('/check/url', {
                method: 'POST',
                body: formData
            });
            
            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`);
            }
            
            const data = await response.json();
            state.results.url = data;
            state.errors.url = null;
            
            displayURLResult(data);
            
        } catch (error) {
            console.error('URL check error:', error);
            state.errors.url = error.message;
            displayError('url-results', error.message);
        } finally {
            hideLoading();
        }
    });
}

function displayURLResult(data) {
    const resultsContainer = document.getElementById('url-results');
    
    let verdictClass, verdictBadge, verdictIcon;
    if (data.verdict === 'safe') {
        verdictClass = 'safe';
        verdictBadge = 'badge-success';
        verdictIcon = '✅';
    } else if (data.verdict === 'suspicious') {
        verdictClass = 'warning';
        verdictBadge = 'badge-warning';
        verdictIcon = '⚠️';
    } else {
        verdictClass = 'danger';
        verdictBadge = 'badge-danger';
        verdictIcon = '❌';
    }
    
    const html = `
        <div class="results-card">
            <div class="result-header">
                <h3 class="result-title">URL Check Results</h3>
                <span class="badge ${verdictBadge}">${verdictIcon} ${data.verdict.toUpperCase()}</span>
            </div>
            
            <div class="result-section">
                <h3>🔗 URL Information</h3>
                <div class="info-row">
                    <span class="info-label">URL:</span>
                    <span class="info-value" style="word-break: break-all;">${escapeHtml(data.url)}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Valid Format:</span>
                    <span class="info-value">${data.valid ? '✅ Yes' : '❌ No'}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Verdict:</span>
                    <span class="info-value">${data.verdict}</span>
                </div>
                ${data.suspicious !== undefined ? `
                <div class="info-row">
                    <span class="info-label">Suspicious:</span>
                    <span class="info-value">${data.suspicious ? '⚠️ Yes' : '✅ No'}</span>
                </div>
                ` : ''}
            </div>
        </div>
    `;
    
    resultsContainer.innerHTML = html;
}

// PDF Analysis
function initPDFAnalysis() {
    const form = document.getElementById('pdf-form');
    const input = document.getElementById('pdf-input');
    const errorSpan = document.getElementById('pdf-error');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        errorSpan.textContent = '';
        
        const file = input.files[0];
        if (!file) {
            errorSpan.textContent = 'Please select a PDF file';
            return;
        }
        
        // Validate file type
        if (!file.type.includes('pdf') && !file.name.endsWith('.pdf')) {
            errorSpan.textContent = 'Please select a valid PDF file';
            return;
        }
        
        showLoading('Analyzing PDF...');
        
        try {
            const formData = new FormData();
            formData.append('file', file);
            
            const response = await fetch('/analyze/pdf', {
                method: 'POST',
                body: formData
            });
            
            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`);
            }
            
            const data = await response.json();
            state.results.pdf = data;
            state.errors.pdf = null;
            
            displayPDFResult(data);
            
        } catch (error) {
            console.error('PDF analysis error:', error);
            state.errors.pdf = error.message;
            displayError('pdf-results', error.message);
        } finally {
            hideLoading();
        }
    });
}

function displayPDFResult(data) {
    const resultsContainer = document.getElementById('pdf-results');
    
    let html = `
        <div class="results-card">
            <div class="result-header">
                <h3 class="result-title">PDF Analysis Results</h3>
            </div>
            
            <div class="result-section">
                <h3>📄 Metadata</h3>
    `;
    
    if (data.metadata && Object.keys(data.metadata).length > 0) {
        for (const [key, value] of Object.entries(data.metadata)) {
            html += `
                <div class="info-row">
                    <span class="info-label">${escapeHtml(key)}:</span>
                    <span class="info-value">${escapeHtml(String(value))}</span>
                </div>
            `;
        }
    } else {
        html += `<p style="padding: 12px; background: white; border-radius: 8px;">No metadata found</p>`;
    }
    
    html += `</div>`;
    
    // Add links section
    if (data.links && data.links.length > 0) {
        html += `
            <div class="result-section">
                <h3>🔗 Extracted Links (${data.links.length})</h3>
                <ul class="result-list">
                    ${data.links.map(link => `
                        <li>
                            <span style="color: var(--warning-color);">⚠️</span>
                            <a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" 
                               style="color: var(--primary-color); word-break: break-all;">
                                ${escapeHtml(link)}
                            </a>
                        </li>
                    `).join('')}
                </ul>
            </div>
        `;
    } else {
        html += `
            <div class="result-section">
                <h3>🔗 Extracted Links</h3>
                <p style="padding: 12px; background: white; border-radius: 8px; color: var(--success-color);">
                    ✅ No links found in this PDF
                </p>
            </div>
        `;
    }
    
    html += `</div>`;
    
    resultsContainer.innerHTML = html;
}

// Image Verification
function initImageVerification() {
    const form = document.getElementById('image-form');
    const input = document.getElementById('image-input');
    const errorSpan = document.getElementById('image-error');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        errorSpan.textContent = '';
        
        const file = input.files[0];
        if (!file) {
            errorSpan.textContent = 'Please select an image file';
            return;
        }
        
        // Validate file type
        if (!file.type.startsWith('image/')) {
            errorSpan.textContent = 'Please select a valid image file';
            return;
        }
        
        showLoading('Verifying image...');
        
        try {
            const formData = new FormData();
            formData.append('file', file);
            
            const response = await fetch('/analyze/image', {
                method: 'POST',
                body: formData
            });
            
            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`);
            }
            
            const data = await response.json();
            state.results.image = data;
            state.errors.image = null;
            
            displayImageResult(data, file);
            
        } catch (error) {
            console.error('Image verification error:', error);
            state.errors.image = error.message;
            displayError('image-results', error.message);
        } finally {
            hideLoading();
        }
    });
}

function displayImageResult(data, file) {
    const resultsContainer = document.getElementById('image-results');
    
    // Create image preview
    const reader = new FileReader();
    reader.onload = (e) => {
        let html = `
            <div class="results-card">
                <div class="result-header">
                    <h3 class="result-title">Image Verification Results</h3>
                </div>
                
                <div class="result-section">
                    <h3>🖼️ Image Preview</h3>
                    <div style="text-align: center; padding: 20px; background: white; border-radius: 8px;">
                        <img src="${e.target.result}" alt="Uploaded image" 
                             style="max-width: 100%; max-height: 400px; border-radius: 8px; box-shadow: var(--shadow);">
                    </div>
                </div>
                
                <div class="result-section">
                    <h3>🔐 Perceptual Hash</h3>
                    <div class="info-row">
                        <span class="info-label">Hash:</span>
                        <span class="info-value" style="font-family: monospace;">${escapeHtml(data.phash)}</span>
                    </div>
                </div>
                
                <div class="result-section">
                    <h3>📊 EXIF Data (${Object.keys(data.exif || {}).length} tags)</h3>
        `;
        
        if (data.exif && Object.keys(data.exif).length > 0) {
            for (const [key, value] of Object.entries(data.exif)) {
                html += `
                    <div class="info-row">
                        <span class="info-label">${escapeHtml(key)}:</span>
                        <span class="info-value">${escapeHtml(String(value))}</span>
                    </div>
                `;
            }
        } else {
            html += `<p style="padding: 12px; background: white; border-radius: 8px;">No EXIF data found</p>`;
        }
        
        html += `
                </div>
            </div>
        `;
        
        resultsContainer.innerHTML = html;
    };
    
    reader.readAsDataURL(file);
}

// Loading Overlay
function showLoading(message = 'Processing...') {
    state.loading = true;
    
    const overlay = document.createElement('div');
    overlay.className = 'loading-overlay';
    overlay.id = 'loading-overlay';
    overlay.innerHTML = `
        <div class="spinner"></div>
        <p>${message}</p>
    `;
    
    document.body.appendChild(overlay);
}

function hideLoading() {
    state.loading = false;
    
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.remove();
    }
}

// Error Display
function displayError(containerId, message) {
    const container = document.getElementById(containerId);
    
    const html = `
        <div class="error-message">
            <span class="error-icon">⚠️</span>
            <div class="error-content">
                <p class="error-text">Error: ${escapeHtml(message)}</p>
                <button class="retry-button" onclick="location.reload()">Retry</button>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
}

// Utility Functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
