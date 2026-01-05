/**
 * Session Manager - Handles sessions and logging to localStorage
 */
class SessionManager {
    constructor() {
        this.storageKey = 'gemini_object_logger_data';
        this.data = this.loadData();
    }

    /**
     * Load data from localStorage
     */
    loadData() {
        const stored = localStorage.getItem(this.storageKey);
        if (stored) {
            return JSON.parse(stored);
        }
        return {
            sessions: [],
            activeSessionId: null
        };
    }

    /**
     * Save current data to localStorage
     */
    saveData() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.data));
    }

    /**
     * Create a new session
     */
    createSession(name) {
        const id = crypto.randomUUID();
        const newSession = {
            id: id,
            name: name || `Session ${new Date().toLocaleDateString()}`,
            createdAt: new Date().toISOString(),
            logs: []
        };
        this.data.sessions.unshift(newSession); // Newest first
        this.data.activeSessionId = id;
        this.saveData();
        return newSession;
    }

    /**
     * Add log entry to active session (alias for logObject)
     */
    addLog(objectData) {
        return this.logObject(objectData);
    }

    /**
     * Log an object to the current session (with quantity tracking)
     */
    logObject(objectData) {
        const session = this.getActiveSession();
        if (!session) return null;

        // Check if same object already exists (match by name, case-insensitive)
        const existingLog = session.logs.find(log => 
            log.name.toLowerCase().trim() === objectData.name.toLowerCase().trim()
        );

        if (existingLog) {
            // Increment quantity of existing entry
            existingLog.qty = (existingLog.qty || 1) + 1;
            existingLog.lastUpdated = new Date().toISOString();
            this.saveData();
            return existingLog;
        }

        // Create new entry with qty = 1
        const logEntry = {
            id: crypto.randomUUID(),
            timestamp: new Date().toISOString(),
            qty: 1,
            ...objectData
        };

        session.logs.unshift(logEntry);
        this.saveData();
        return logEntry;
    }

    /**
     * Get logs for a specific session
     */
    getSessionLogs(sessionId) {
        const session = this.data.sessions.find(s => s.id === sessionId);
        return session ? session.logs : [];
    }

    /**
     * Get the active session object
     */
    getActiveSession() {
        return this.data.sessions.find(s => s.id === this.data.activeSessionId) || null;
    }

    /**
     * Set the active session ID
     */
    setActiveSession(id) {
        this.data.activeSessionId = id;
        this.saveData();
    }

    /**
     * Get all sessions
     */
    getAllSessions() {
        return this.data.sessions;
    }

    /**
     * Delete a session
     */
    deleteSession(id) {
        this.data.sessions = this.data.sessions.filter(s => s.id !== id);
        if (this.data.activeSessionId === id) {
            this.data.activeSessionId = this.data.sessions[0]?.id || null;
        }
        this.saveData();
    }

    /**
     * Delete a single log from active session
     */
    deleteLog(logId) {
        const session = this.getActiveSession();
        if (session) {
            session.logs = session.logs.filter(l => l.id !== logId);
            this.saveData();
        }
    }

    /**
     * Export session logs as CSV (Excel-compatible)
     */
    exportCSV(sessionId) {
        return this.exportToCSV(sessionId);
    }

    /**
     * Escape a value for CSV (handles quotes and commas)
     */
    escapeCSVValue(value) {
        if (value == null) return '';
        const str = String(value);
        // If contains comma, newline, or quote, wrap in quotes and escape internal quotes
        if (str.includes(',') || str.includes('\n') || str.includes('"')) {
            return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
    }

    /**
     * Export session logs as CSV
     */
    exportToCSV(sessionId) {
        const session = this.data.sessions.find(s => s.id === (sessionId || this.data.activeSessionId));
        if (!session || session.logs.length === 0) {
            alert('No logs to export for this session.');
            return null;
        }

        const headers = ['Timestamp', 'Object Name', 'Qty', 'Category', 'Description', 'Confidence'];
        const rows = session.logs.map(log => [
            this.escapeCSVValue(new Date(log.timestamp).toLocaleString()),
            this.escapeCSVValue(log.name),
            this.escapeCSVValue(log.qty || 1),
            this.escapeCSVValue(log.category || 'General'),
            this.escapeCSVValue(log.description),
            this.escapeCSVValue(log.confidence)
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(r => r.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `${session.name.replace(/\s+/g, '_')}_logs.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    /**
     * Export session logs as Excel-compatible CSV (alias for exportToCSV)
     */
    exportToExcel(sessionId) {
        return this.exportToCSV(sessionId);
    }
}

// Export as global
window.SessionManager = SessionManager;
