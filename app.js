/**
 * App Module - Orchestrates everything
 */
document.addEventListener('DOMContentLoaded', async () => {
    // Initialize Modules
    const camera = new window.CameraModule('camera-feed', 'capture-canvas');
    const sessions = new window.SessionManager();
    const gemini = new window.GeminiService();

    // UI Elements
    const captureBtn = document.getElementById('capture-btn');
    const statusIndicator = document.getElementById('status-indicator');
    const resultsPanel = document.getElementById('results-panel');
    const objectName = document.getElementById('object-name');
    const objectDesc = document.getElementById('object-description');
    const confidenceTag = document.getElementById('confidence-tag');
    const categoryTag = document.getElementById('category-tag');

    const confirmationActions = document.getElementById('confirmation-actions');
    const confirmBtn = document.getElementById('confirm-btn');
    const retryBtn = document.getElementById('retry-btn');

    const followupActions = document.getElementById('followup-actions');
    const followupQuestion = document.getElementById('followup-question');
    const followupInput = document.getElementById('followup-input');
    const submitFollowupBtn = document.getElementById('submit-followup-btn');

    const retryFeedback = document.getElementById('retry-feedback');
    const retryInput = document.getElementById('retry-input');
    const submitRetryBtn = document.getElementById('submit-retry-btn');

    const logsBody = document.getElementById('logs-body');
    const sessionSelector = document.getElementById('session-selector');
    const newSessionBtn = document.getElementById('new-session-btn');
    const settingsBtn = document.getElementById('settings-btn');
    const exportBtn = document.getElementById('export-btn');

    // Modals
    const settingsModal = document.getElementById('settings-modal');
    const apiKeyInput = document.getElementById('api-key-input');
    const saveSettingsBtn = document.getElementById('save-settings-btn');
    const closeModalBtn = document.getElementById('close-modal-btn');

    const newSessionModal = document.getElementById('new-session-modal');
    const sessionNameInput = document.getElementById('session-name-input');
    const createSessionBtn = document.getElementById('create-session-btn');
    const closeSessionModalBtn = document.getElementById('close-session-modal-btn');

    // Application State
    let currentImage = null;
    let currentDetection = null;

    // --- INITIALIZATION ---
    await camera.init();
    renderSessionList();
    renderLogs();

    // Set initial API key in input if exists
    apiKeyInput.value = gemini.apiKey;
    if (!gemini.apiKey) {
        settingsModal.classList.remove('hidden');
    }

    // --- CORE FLOW ---

    // Capture Trigger
    captureBtn.addEventListener('click', async () => {
        if (!sessions.getActiveSession()) {
            alert('Please create or select a session first!');
            newSessionModal.classList.remove('hidden');
            return;
        }

        currentImage = camera.captureFrame();
        if (!currentImage) return;

        showState('detecting');

        try {
            currentDetection = await gemini.identifyObject(currentImage);
            handleDetectionResult(currentDetection);
        } catch (error) {
            alert(error.message);
            showState('idle');
        }
    });

    // Handle Gemini Response
    function handleDetectionResult(result) {
        objectName.textContent = result.name;
        objectDesc.textContent = result.description;
        confidenceTag.textContent = `Confidence: ${result.confidence}`;
        categoryTag.textContent = `Category: ${result.category || 'General'}`;

        if (result.needsMoreInfo) {
            followupQuestion.textContent = result.followUpQuestion;
            showState('awaiting-followup');
        } else {
            showState('awaiting-confirmation');
        }
    }

    // Confirm & Log
    confirmBtn.addEventListener('click', () => {
        if (currentDetection) {
            sessions.logObject(currentDetection);
            renderLogs();
            showState('idle');
            currentDetection = null;
            currentImage = null;
        }
    });

    // Retry (Show Feedback Input)
    retryBtn.addEventListener('click', () => {
        showState('awaiting-retry-feedback');
    });

    // Submit Follow-up Answer
    const handleFollowUpSubmit = async () => {
        const answer = followupInput.value.trim();
        if (!answer) return;

        showState('detecting');
        try {
            currentDetection = await gemini.askFollowUp(currentImage, currentDetection, answer);
            handleDetectionResult(currentDetection);
            followupInput.value = '';
        } catch (error) {
            alert(error.message);
            showState('awaiting-followup');
        }
    };

    submitFollowupBtn.addEventListener('click', handleFollowUpSubmit);
    followupInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleFollowUpSubmit();
        }
    });

    // Submit Retry Feedback
    const handleRetrySubmit = async () => {
        const feedback = retryInput.value.trim();
        if (!feedback) return;

        showState('detecting');
        try {
            currentDetection = await gemini.retryIdentification(currentImage, feedback);
            handleDetectionResult(currentDetection);
            retryInput.value = '';
        } catch (error) {
            alert(error.message);
            showState('awaiting-retry-feedback');
        }
    };

    submitRetryBtn.addEventListener('click', handleRetrySubmit);
    retryInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleRetrySubmit();
        }
    });

    // --- UI HELPERS ---

    // Escape HTML to prevent XSS
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function showState(state) {
        statusIndicator.classList.add('hidden');
        resultsPanel.classList.add('hidden');
        confirmationActions.classList.add('hidden');
        followupActions.classList.add('hidden');
        retryFeedback.classList.add('hidden');
        
        // Reset all interactive buttons
        captureBtn.disabled = false;
        confirmBtn.disabled = false;
        retryBtn.disabled = false;
        submitFollowupBtn.disabled = false;
        submitRetryBtn.disabled = false;

        switch (state) {
            case 'idle':
                break;
            case 'detecting':
                statusIndicator.classList.remove('hidden');
                captureBtn.disabled = true;
                confirmBtn.disabled = true;
                retryBtn.disabled = true;
                submitFollowupBtn.disabled = true;
                submitRetryBtn.disabled = true;
                break;
            case 'awaiting-confirmation':
                resultsPanel.classList.remove('hidden');
                confirmationActions.classList.remove('hidden');
                break;
            case 'awaiting-followup':
                resultsPanel.classList.remove('hidden');
                followupActions.classList.remove('hidden');
                break;
            case 'awaiting-retry-feedback':
                resultsPanel.classList.remove('hidden');
                retryFeedback.classList.remove('hidden');
                break;
        }
    }

    function renderLogs() {
        const session = sessions.getActiveSession();
        logsBody.innerHTML = '';

        if (!session) {
            logsBody.innerHTML = '<tr><td colspan="6" style="text-align: center; opacity: 0.5;">No session selected</td></tr>';
            return;
        }

        const logs = sessions.getSessionLogs(session.id);
        if (!logs.length) {
            logsBody.innerHTML = '<tr><td colspan="6" style="text-align: center; opacity: 0.5;">No items logged yet</td></tr>';
            return;
        }

        logs.forEach(log => {
            const tr = document.createElement('tr');
            const qty = log.qty || 1;
            tr.innerHTML = `
                <td>${new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                <td><strong>${escapeHtml(log.name)}</strong></td>
                <td><span class="qty-badge">${qty}</span></td>
                <td><span class="tag">${escapeHtml(log.category || 'General')}</span></td>
                <td>${escapeHtml(log.description)}</td>
                <td><button class="delete-btn" data-id="${log.id}">🗑️</button></td>
            `;

            tr.querySelector('.delete-btn').addEventListener('click', () => {
                if (confirm('Delete this entry?')) {
                    sessions.deleteLog(log.id);
                    renderLogs();
                }
            });

            logsBody.appendChild(tr);
        });
    }

    function renderSessionList() {
        const allSessions = sessions.getAllSessions();
        const activeId = sessions.data.activeSessionId;

        sessionSelector.innerHTML = '<option value="">Select Session...</option>';
        allSessions.forEach(s => {
            const option = document.createElement('option');
            option.value = s.id;
            option.textContent = s.name;
            if (s.id === activeId) option.selected = true;
            sessionSelector.appendChild(option);
        });
    }

    // --- EVENT LISTENERS ---

    sessionSelector.addEventListener('change', (e) => {
        sessions.setActiveSession(e.target.value);
        renderLogs();
    });

    newSessionBtn.addEventListener('click', () => newSessionModal.classList.remove('hidden'));

    const handleCreateSession = () => {
        const name = sessionNameInput.value.trim();
        if (name) {
            sessions.createSession(name);
            renderSessionList();
            renderLogs();
            newSessionModal.classList.add('hidden');
            sessionNameInput.value = '';
        }
    };

    createSessionBtn.addEventListener('click', handleCreateSession);
    sessionNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleCreateSession();
        }
    });

    settingsBtn.addEventListener('click', () => {
        apiKeyInput.value = gemini.apiKey;
        settingsModal.classList.remove('hidden');
    });

    saveSettingsBtn.addEventListener('click', () => {
        const key = apiKeyInput.value.trim();
        if (key) {
            gemini.setApiKey(key);
            settingsModal.classList.add('hidden');
        } else {
            alert('Please enter a valid API key');
        }
    });

    exportBtn.addEventListener('click', () => {
        const session = sessions.getActiveSession();
        if (!session) {
            alert('Please select a session to export.');
            return;
        }
        sessions.exportToCSV();
    });

    // Close Modals
    [closeModalBtn, closeSessionModalBtn].forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.modal').classList.add('hidden');
        });
    });

    // Close modals on backdrop click
    [settingsModal, newSessionModal].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.add('hidden');
            }
        });
    });

    // Close modals on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            settingsModal.classList.add('hidden');
            newSessionModal.classList.add('hidden');
        }
    });

    // Enter key for API key input
    apiKeyInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            saveSettingsBtn.click();
        }
    });
});
