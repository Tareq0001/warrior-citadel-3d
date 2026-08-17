// Storage Module for local persistence
const Storage = {
    // Journal Methods
    saveJournalEntry: function(content) {
        const entries = this.getJournalEntries();
        const newEntry = {
            id: Date.now().toString(),
            date: new Date().toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
            content: content,
            timestamp: new Date().getTime()
        };
        entries.unshift(newEntry); // Add to beginning
        localStorage.setItem('warrior_journal', JSON.stringify(entries));
        return entries;
    },

    getJournalEntries: function() {
        const data = localStorage.getItem('warrior_journal');
        return data ? JSON.parse(data) : [];
    },

    deleteJournalEntry: function(id) {
        let entries = this.getJournalEntries();
        entries = entries.filter(e => e.id !== id);
        localStorage.setItem('warrior_journal', JSON.stringify(entries));
        return entries;
    },

    // Virtue Tracker Methods
    saveVirtueScores: function(scores) {
        const tracking = this.getVirtueTracking();
        const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD format for unique daily keys

        const existingIndex = tracking.findIndex(t => t.date === today);
        if (existingIndex > -1) {
            tracking[existingIndex].scores = scores; // Update today's score
        } else {
            tracking.push({ date: today, scores: scores });
        }
        
        // Keep only last 30 days
        if (tracking.length > 30) tracking.shift();
        
        localStorage.setItem('warrior_virtues', JSON.stringify(tracking));
        return tracking;
    },

    getVirtueTracking: function() {
        const data = localStorage.getItem('warrior_virtues');
        return data ? JSON.parse(data) : [];
    },

    // User Settings / Progress (can be expanded later)
    getStats: function() {
        const entries = this.getJournalEntries();
        const tracking = this.getVirtueTracking();
        return {
            totalEntries: entries.length,
            trackedDays: tracking.length,
            lastActive: entries.length > 0 ? entries[0].date : 'لم تبدأ بعد'
        };
    }
};
