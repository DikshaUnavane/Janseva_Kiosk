// Utility functions
const JansevaUtils = {
    exportCSV: function() {
        alert('Simulated CSV export - In production, this would download a CSV file');
    },

    closeModal: function() {
        document.getElementById('genericModal').style.display = 'none';
    },

    previewDoc: function(doc) {
        alert('Previewing ' + doc);
    }
};

// Main App Controller
const JansevaApp = {
    init: function() {
        // Show authentication screen
        JansevaAuth.showAuth();

        // Set up language selector
        document.getElementById('langSelect').addEventListener('change', (e) => {
            this.applyLanguage(e.target.value);
        });

        // Set up collapse button
        document.getElementById('collapseBtn').addEventListener('click', () => {
            document.getElementById('sidebar').classList.toggle('collapsed');
        });

        // Set up admin profile button
        document.getElementById('adminProfileBtn').addEventListener('click', () => {
            JansevaAuth.showAdminProfileModal();
        });

        // Set up modal close button
        document.getElementById('closeModalBtn').addEventListener('click', () => {
            JansevaUtils.closeModal();
        });
    },

    loadNav: function() {
        const items = ['dashboard', 'users', 'kyc', 'complaints', 'payments', 'slots', 'certificates', 'docs', 'analytics', 'system'];
        let navHtml = '';

        items.forEach(s => {
            let icon = '';
            switch(s) {
                case 'dashboard': icon = 'chart-pie'; break;
                case 'users': icon = 'users'; break;
                case 'kyc': icon = 'id-card'; break;
                case 'complaints': icon = 'exclamation-triangle'; break;
                case 'payments': icon = 'credit-card'; break;
                case 'slots': icon = 'calendar-check'; break;
                case 'certificates': icon = 'certificate'; break;
                case 'docs': icon = 'file-alt'; break;
                case 'analytics': icon = 'chart-line'; break;
                case 'system': icon = 'sliders-h'; break;
            }

            navHtml += `
                <div class="nav-item" data-section="${s}">
                    <i class="fas fa-${icon}"></i>
                    <span class="nav-label">${JansevaData.langData[JansevaData.currentLang][s] || s}</span>
                </div>
            `;
        });

        document.getElementById('navMenu').innerHTML = navHtml;

        // Add click handlers to nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', function() {
                document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
                this.classList.add('active');

                const section = this.dataset.section;
                document.getElementById('currentSectionTitle').innerText = this.innerText;

                // Call appropriate module
                switch(section) {
                    case 'dashboard':
                        JansevaDashboard.show();
                        break;
                    case 'users':
                        JansevaUsers.show();
                        break;
                    case 'kyc':
                        JansevaKyc.show();
                        break;
                    case 'complaints':
                        JansevaComplaints.show();
                        break;
                    case 'payments':
                        JansevaPayments.show();
                        break;
                    case 'slots':
                        JansevaSlots.show();
                        break;
                    case 'certificates':
                        JansevaCertificates.show();
                        break;
                    case 'docs':
                        JansevaDocs.show();
                        break;
                    case 'analytics':
                        JansevaAnalytics.show();
                        break;
                    case 'system':
                        JansevaSystem.show();
                        break;
                }
            });
        });

        // Activate first item and show dashboard
        document.querySelector('.nav-item').classList.add('active');
        JansevaDashboard.show();
    },

    applyLanguage: function(lang) {
        JansevaData.currentLang = lang;
        if (JansevaData.loggedIn) {
            this.loadNav();
        }
    }
};

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    JansevaApp.init();
});