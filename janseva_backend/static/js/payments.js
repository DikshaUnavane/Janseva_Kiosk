// Payments Module
const JansevaPayments = {
    show: function() {
        let rows = '';
        JansevaData.payments.forEach(p => {
            rows += `
                <tr>
                    <td>${p.billId}</td>
                    <td>${p.consumer}</td>
                    <td>${p.name}</td>
                    <td>${p.mode}</td>
                    <td>${p.amount}</td>
                    <td>${p.status}</td>
                    <td><button class="btn-sm" onclick="alert('Refund processed (simulated)')">Refund</button></td>
                </tr>
            `;
        });

        const html = `
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-info">
                        <h4>Today Revenue</h4>
                        <div class="stat-number">₹1.2L</div>
                    </div>
                    <i class="fas fa-rupee-sign stat-icon"></i>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h4>Failed Transactions</h4>
                        <div class="stat-number">4</div>
                    </div>
                    <i class="fas fa-exclamation-circle stat-icon"></i>
                </div>
            </div>
            <div class="section-card">
                <h3>Payment Transactions</h3>
                <table>
                    <tr>
                        <th>Bill ID</th>
                        <th>Consumer</th>
                        <th>Name</th>
                        <th>Mode</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                    ${rows}
                </table>
            </div>
        `;

        document.getElementById('contentArea').innerHTML = html;
    }
};