// Water Consumption Tracker
class WaterTracker {
    constructor() {
        this.goalAmount = this.loadGoal() || 2000; // Default goal in ml
        this.entries = this.loadEntries();
        this.init();
    }

    init() {
        // Set up form submission
        document.getElementById('waterForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addWater();
        });

        // Set up quick add buttons
        document.querySelectorAll('.quick-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const amount = parseInt(btn.getAttribute('data-amount'));
                document.getElementById('amount').value = amount;
                this.addWater();
            });
        });

        // Set up settings dialog
        this.setupDialog();

        // Load and display today's data
        this.updateDisplay();
    }

    setupDialog() {
        const settingsBtn = document.getElementById('settingsBtn');
        const dialogOverlay = document.getElementById('dialogOverlay');
        const closeBtn = document.getElementById('closeDialog');
        const cancelBtn = document.getElementById('cancelBtn');
        const saveBtn = document.getElementById('saveGoalBtn');
        const goalInput = document.getElementById('goalInput');

        // Open dialog
        settingsBtn.addEventListener('click', () => {
            goalInput.value = this.goalAmount;
            dialogOverlay.classList.add('active');
            goalInput.focus();
        });

        // Close dialog functions
        const closeDialog = () => {
            dialogOverlay.classList.remove('active');
        };

        closeBtn.addEventListener('click', closeDialog);
        cancelBtn.addEventListener('click', closeDialog);

        // Close on overlay click
        dialogOverlay.addEventListener('click', (e) => {
            if (e.target === dialogOverlay) {
                closeDialog();
            }
        });

        // Save goal
        saveBtn.addEventListener('click', () => {
            const newGoal = parseInt(goalInput.value);
            if (isNaN(newGoal) || newGoal < 100) {
                alert('Please enter a valid goal (minimum 100ml)');
                return;
            }
            this.setGoal(newGoal);
            closeDialog();
        });

        // Quick goal buttons
        document.querySelectorAll('.quick-goal-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const goal = parseInt(btn.getAttribute('data-goal'));
                goalInput.value = goal;
            });
        });

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && dialogOverlay.classList.contains('active')) {
                closeDialog();
            }
        });
    }

    loadGoal() {
        const saved = localStorage.getItem('waterGoal');
        return saved ? parseInt(saved) : null;
    }

    saveGoal() {
        localStorage.setItem('waterGoal', this.goalAmount.toString());
    }

    setGoal(amount) {
        this.goalAmount = amount;
        this.saveGoal();
        this.updateDisplay();
    }

    getTodayKey() {
        const today = new Date();
        return `water_${today.getFullYear()}_${today.getMonth()}_${today.getDate()}`;
    }

    loadEntries() {
        const todayKey = this.getTodayKey();
        const saved = localStorage.getItem(todayKey);
        return saved ? JSON.parse(saved) : [];
    }

    saveEntries() {
        const todayKey = this.getTodayKey();
        localStorage.setItem(todayKey, JSON.stringify(this.entries));
    }

    addWater() {
        const amountInput = document.getElementById('amount');
        const amount = parseInt(amountInput.value);

        if (isNaN(amount) || amount <= 0) {
            alert('Please enter a valid amount');
            return;
        }

        // Add new entry with timestamp
        const entry = {
            amount: amount,
            time: new Date().toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: true 
            })
        };

        this.entries.push(entry);
        this.saveEntries();
        this.updateDisplay();

        // Clear input
        amountInput.value = '';
        amountInput.focus();

        // Show success feedback
        this.showSuccessFeedback(amount);
    }

    showSuccessFeedback(amount) {
        const submitBtn = document.querySelector('.submit-btn');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = `✓ Added ${amount}ml!`;
        submitBtn.style.background = '#4caf50';
        
        setTimeout(() => {
            submitBtn.textContent = originalText;
            submitBtn.style.background = '';
        }, 1500);
    }

    getTotalToday() {
        return this.entries.reduce((total, entry) => total + entry.amount, 0);
    }

    updateDisplay() {
        // Reload entries in case date changed
        this.entries = this.loadEntries();
        
        const total = this.getTotalToday();
        const percentage = Math.min((total / this.goalAmount) * 100, 100);

        // Update total display
        document.getElementById('totalAmount').textContent = total.toLocaleString();
        
        // Update progress bar
        document.getElementById('progressFill').style.width = `${percentage}%`;

        // Update goal display
        document.getElementById('goalAmount').textContent = this.goalAmount;

        // Update entries list
        this.updateEntriesList();
    }

    updateEntriesList() {
        const entriesList = document.getElementById('entriesList');
        
        if (this.entries.length === 0) {
            entriesList.innerHTML = '<p class="empty-message">No entries yet today. Start tracking your water intake!</p>';
            return;
        }

        // Sort entries by time (newest first)
        const sortedEntries = [...this.entries].reverse();

        entriesList.innerHTML = sortedEntries.map((entry, index) => {
            const actualIndex = this.entries.length - 1 - index;
            return `
                <div class="entry-item">
                    <div>
                        <div class="entry-amount">${entry.amount} ml</div>
                        <div class="entry-time">${entry.time}</div>
                    </div>
                    <button class="delete-btn" onclick="waterTracker.deleteEntry(${actualIndex})">Delete</button>
                </div>
            `;
        }).join('');
    }

    deleteEntry(index) {
        if (confirm('Are you sure you want to delete this entry?')) {
            this.entries.splice(index, 1);
            this.saveEntries();
            this.updateDisplay();
        }
    }
}

// Initialize the tracker when page loads
let waterTracker;
document.addEventListener('DOMContentLoaded', () => {
    waterTracker = new WaterTracker();
    
    // Update display every minute to handle date changes
    setInterval(() => {
        waterTracker.updateDisplay();
    }, 60000);
});
