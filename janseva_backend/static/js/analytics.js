// Analytics Module
const JansevaAnalytics = {
    show: function() {
        const html = `
            <div class="section-card">
                <h3>Analytics & Reports</h3>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px; margin:20px 0;">
                    <div class="stat-card">
                        <div class="stat-info">
                            <h4>Resolution Rate</h4>
                            <div class="stat-number">88%</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-info">
                            <h4>User Growth</h4>
                            <div class="stat-number">+12%</div>
                        </div>
                    </div>
                </div>
                <p>Defaulter analysis: 2 users flagged</p>
                <p>KYC Approval Rate: 78%</p>
                <p>Top Demanded Service: Water Bill Payment</p>
                <button class="btn" onclick="JansevaUtils.exportCSV()">
                    <i class="fas fa-download"></i> Export Reports (CSV)
                </button>
            </div>
        `;

        document.getElementById('contentArea').innerHTML = html;
    }
};