// System Settings Module
const JansevaSystem = {
    show: function() {
        const html = `
            <div class="section-card">
                <h3><i class="fas fa-cog"></i> System Configuration</h3>
                
                <div class="settings-group">
                    <h4><i class="fas fa-sliders-h"></i> Service Settings</h4>
                    <div class="setting-row">
                        <span>Slot Booking Limit per User:</span>
                        <span><strong>5 slots</strong> <button class="btn-sm" onclick="alert('Change slot limit')">Edit</button></span>
                    </div>
                    <div class="setting-row">
                        <span>Complaint Auto-Close Days:</span>
                        <span><strong>7 days</strong> <button class="btn-sm" onclick="alert('Change auto-close')">Edit</button></span>
                    </div>
                    <div class="setting-row">
                        <span>Payment Reminder Frequency:</span>
                        <span><strong>Daily</strong> <button class="btn-sm" onclick="alert('Change reminder')">Edit</button></span>
                    </div>
                </div>

                <div class="settings-group">
                    <h4><i class="fas fa-building"></i> Department Management</h4>
                    <div class="setting-row">
                        <span>Municipal Corporation</span>
                        <span><button class="btn-sm" onclick="alert('Edit department')">Edit</button></span>
                    </div>
                    <div class="setting-row">
                        <span>Water Board</span>
                        <span><button class="btn-sm" onclick="alert('Edit department')">Edit</button></span>
                    </div>
                    <div class="setting-row">
                        <span>Electricity Board</span>
                        <span><button class="btn-sm" onclick="alert('Edit department')">Edit</button></span>
                    </div>
                    <div class="setting-row">
                        <span>Gas Authority</span>
                        <span><button class="btn-sm" onclick="alert('Edit department')">Edit</button></span>
                    </div>
                    <button class="btn btn-sm" style="margin-top:10px;" onclick="alert('Add new department')">
                        <i class="fas fa-plus"></i> Add Department
                    </button>
                </div>

                <div class="settings-group">
                    <h4><i class="fas fa-bell"></i> Notification Templates</h4>
                    <div class="setting-row">
                        <span>KYC Approval SMS:</span>
                        <button class="btn-sm" onclick="alert('Edit KYC template')">Edit</button>
                    </div>
                    <div class="setting-row">
                        <span>Payment Reminder:</span>
                        <button class="btn-sm" onclick="alert('Edit payment template')">Edit</button>
                    </div>
                    <div class="setting-row">
                        <span>Complaint Update:</span>
                        <button class="btn-sm" onclick="alert('Edit complaint template')">Edit</button>
                    </div>
                </div>

                <div class="settings-group">
                    <h4><i class="fas fa-shield-alt"></i> Admin Roles</h4>
                    <div class="setting-row">
                        <span>Super Admin (Full access)</span>
                        <span><button class="btn-sm" onclick="alert('Edit role')">Edit</button></span>
                    </div>
                    <div class="setting-row">
                        <span>KYC Officer</span>
                        <span><button class="btn-sm" onclick="alert('Edit role')">Edit</button></span>
                    </div>
                    <div class="setting-row">
                        <span>Complaint Manager</span>
                        <span><button class="btn-sm" onclick="alert('Edit role')">Edit</button></span>
                    </div>
                    <div class="setting-row">
                        <span>Payment Auditor</span>
                        <span><button class="btn-sm" onclick="alert('Edit role')">Edit</button></span>
                    </div>
                </div>

                <div class="settings-group">
                    <h4><i class="fas fa-database"></i> Backup & Restore</h4>
                    <div class="setting-row">
                        <span>Last Backup:</span>
                        <span>02 Mar 2026, 03:30 AM</span>
                    </div>
                    <div style="display:flex; gap:10px; margin-top:15px;">
                        <button class="btn-sm btn-gold" onclick="alert('Backup initiated (simulated)')">
                            <i class="fas fa-download"></i> Backup Now
                        </button>
                        <button class="btn-sm" onclick="alert('Restore initiated (simulated)')">
                            <i class="fas fa-upload"></i> Restore
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('contentArea').innerHTML = html;
    }
};