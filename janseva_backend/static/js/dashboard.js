// Dashboard Module - Updated to use API
const JansevaDashboard = {
    show: async function() {
        // Show loading state
        document.getElementById('contentArea').innerHTML = `
            <div style="display:flex; justify-content:center; align-items:center; height:400px;">
                <div class="spinner"></div>
                <span style="margin-left:15px;">Loading dashboard...</span>
            </div>
        `;

        try {
            // Fetch dashboard stats from API
            const stats = await JansevaAPI.get('dashboard/stats/');
            const chartData = await JansevaAPI.get('dashboard/charts/');
            
            this.renderDashboard(stats, chartData);
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
            // Fallback to default data
            this.renderDashboard(JansevaData.getStats(), JansevaData.getChartData());
        }
    },

    renderDashboard: function(stats, chartData) {
        const statsHtml = `
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-info">
                        <h4>Total Users</h4>
                        <div class="stat-number">${stats.users.total}</div>
                    </div>
                    <i class="fas fa-users stat-icon"></i>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h4>Active Users</h4>
                        <div class="stat-number">${stats.users.active}</div>
                    </div>
                    <i class="fas fa-user-check stat-icon" style="color:green"></i>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h4>Pending KYC</h4>
                        <div class="stat-number">${stats.kyc.pending}</div>
                    </div>
                    <i class="fas fa-id-card stat-icon" style="color:orange"></i>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h4>Complaints</h4>
                        <div class="stat-number">${stats.complaints.total}</div>
                    </div>
                    <i class="fas fa-exclamation-triangle stat-icon" style="color:#e5a13e"></i>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h4>High Priority</h4>
                        <div class="stat-number">${stats.complaints.high_priority}</div>
                    </div>
                    <i class="fas fa-flag stat-icon" style="color:#b13e2d"></i>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h4>Today's Payments</h4>
                        <div class="stat-number">₹${(stats.payments.today / 1000).toFixed(1)}K</div>
                    </div>
                    <i class="fas fa-credit-card stat-icon"></i>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h4>Total Revenue</h4>
                        <div class="stat-number">₹${(stats.payments.total / 100000).toFixed(1)}L</div>
                    </div>
                    <i class="fas fa-chart-line stat-icon"></i>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h4>Blocked Users</h4>
                        <div class="stat-number">${stats.users.blocked}</div>
                    </div>
                    <i class="fas fa-user-slash stat-icon" style="color:red"></i>
                </div>
            </div>
        `;

        const html = `
            ${statsHtml}
            <div class="charts-row">
                <div class="chart-card">
                    <h3><i class="fas fa-calendar-day" style="color:#7B9669;"></i> Daily transactions</h3>
                    <canvas id="lineChart"></canvas>
                </div>
                <div class="chart-card">
                    <h3><i class="fas fa-chart-pie" style="color:#924DBF;"></i> Service usage</h3>
                    <canvas id="pieChart"></canvas>
                </div>
                <div class="chart-card">
                    <h3><i class="fas fa-chart-bar" style="color:#e5a13e;"></i> Complaint categories</h3>
                    <canvas id="barChart"></canvas>
                </div>
            </div>
            <div class="section-card">
                <h3><i class="fas fa-bell"></i> Real‑time notifications</h3>
                <ul style="list-style: none; padding: 10px;" id="notificationList">
                    <li><i class="fas fa-circle" style="color:#FDC1B4; font-size:0.6rem;"></i> Loading notifications...</li>
                </ul>
            </div>
        `;

        document.getElementById('contentArea').innerHTML = html;

        // Initialize charts after DOM is updated
        setTimeout(() => {
            this.initCharts(chartData);
            this.loadNotifications();
        }, 100);
    },

    initCharts: function(chartData) {
        // Line Chart - Daily Transactions
        new Chart(document.getElementById('lineChart'), {
            type: 'line',
            data: {
                labels: chartData.daily_transactions.labels,
                datasets: [{
                    label: 'Transactions',
                    data: chartData.daily_transactions.data,
                    borderColor: '#335765',
                    backgroundColor: 'rgba(51, 87, 101, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });

        // Pie Chart - Service Usage
        new Chart(document.getElementById('pieChart'), {
            type: 'pie',
            data: {
                labels: chartData.service_usage.labels,
                datasets: [{
                    data: chartData.service_usage.data,
                    backgroundColor: ['#B6D9E9', '#7F543D', '#FDC1B4', '#924DBF', '#7B9669']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });

        // Bar Chart - Complaint Categories
        new Chart(document.getElementById('barChart'), {
            type: 'bar',
            data: {
                labels: chartData.complaint_categories.labels,
                datasets: [{
                    data: chartData.complaint_categories.data,
                    backgroundColor: '#e5a13e',
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    },

    loadNotifications: async function() {
        try {
            const notifications = await JansevaAPI.get('notifications/');
            const list = document.getElementById('notificationList');
            
            if (notifications.notifications && notifications.notifications.length > 0) {
                list.innerHTML = notifications.notifications.map(n => `
                    <li style="margin-bottom:10px; padding:8px; background:${n.is_read ? '#f5f5f5' : '#e6f0f7'}; border-radius:8px;">
                        <i class="fas fa-circle" style="color:${n.notification_type === 'alert' ? '#FDC1B4' : '#7B9669'}; font-size:0.6rem;"></i>
                        ${n.message}
                        ${!n.is_read ? '<span class="badge" style="margin-left:10px;">New</span>' : ''}
                    </li>
                `).join('');
            } else {
                list.innerHTML = `
                    <li><i class="fas fa-circle" style="color:#7B9669;"></i> No new notifications</li>
                    <li><i class="fas fa-circle" style="color:#FDC1B4;"></i> System is running normally</li>
                `;
            }
        } catch (error) {
            console.error('Failed to load notifications:', error);
            // Fallback notifications
            document.getElementById('notificationList').innerHTML = `
                <li><i class="fas fa-circle" style="color:#FDC1B4;"></i> ${JansevaData.getPendingKYC().length} pending KYC approvals</li>
                <li><i class="fas fa-circle" style="color:#FDC1B4;"></i> High priority complaint in Zone 4</li>
                <li><i class="fas fa-circle" style="color:#7B9669;"></i> Payment failure: 2 transactions</li>
            `;
        }
    },

    refresh: function() {
        this.show();
    }
};