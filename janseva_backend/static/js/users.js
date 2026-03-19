// User Management Module - Updated to use API with Document Upload
const JansevaUsers = {
    show: async function() {
        // Show loading state
        document.getElementById('contentArea').innerHTML = `
            <div style="display:flex; justify-content:center; align-items:center; height:400px;">
                <div class="spinner"></div>
                <span style="margin-left:15px;">Loading users...</span>
            </div>
        `;

        try {
            // Fetch users from API
            const users = await JansevaData.loadUsers();
            this.renderUsers(users);
        } catch (error) {
            console.error('Failed to load users:', error);
            // Fallback to default data
            this.renderUsers(JansevaData.users);
        }
    },

    renderUsers: function(users) {
        let rows = '';
        users.forEach(u => {
            let kycBadge = '';
            if (u.kyc === 'Pending' || u.kyc_status === 'pending') kycBadge = 'badge-warn';
            else if (u.kyc === 'Rejected' || u.kyc_status === 'rejected') kycBadge = 'badge-priority';
            else kycBadge = '';

            const kycStatus = u.kyc || u.kyc_status || 'Unknown';
            const isBlocked = u.blocked || u.is_blocked || false;
            const dueAmount = u.dueAmount || 0;
            const autoDefaulter = u.autoDefaulter || false;
            
            // Get display name
            const displayName = u.name || 
                (u.first_name && u.last_name ? `${u.first_name} ${u.last_name}` : 
                u.first_name || u.last_name || u.username || 'Unknown');

            rows += `
                <tr>
                    <td>${u.id ? u.id.substring(0, 8) + '...' : 'N/A'}</td>
                    <td>${displayName}</td>
                    <td>${u.aadhaar_display || 'N/A'}</td>
                    <td><span class="badge ${kycBadge}">${kycStatus}</span></td>
                    <td>
                        ${isBlocked ? 
                            '<span class="badge-priority"><i class="fas fa-ban"></i> Blocked</span>' : 
                            '<span class="badge">Active</span>'}
                        ${autoDefaulter ? '<span class="badge-red" style="margin-left:5px;">Defaulter</span>' : ''}
                        ${dueAmount > 0 ? `<br><small style="color:#7F543D;">Due: ₹${dueAmount}</small>` : ''}
                    </td>
                    <td>
                        <i class="fas fa-eye" style="cursor:pointer; margin-right:8px;" onclick="JansevaUsers.openUserModal('${u.id}')" title="View Details"></i>
                        <i class="fas fa-ban" style="color:#7F543D; cursor:pointer; margin-right:8px;" onclick="JansevaUsers.toggleBlock('${u.id}')" title="${isBlocked ? 'Unblock' : 'Block'} User"></i>
                        <i class="fas fa-history" style="cursor:pointer; margin-right:8px;" onclick="JansevaUsers.viewHistory('${u.id}')" title="View History"></i>
                        <i class="fas fa-upload" style="color:#335765; cursor:pointer; margin-right:8px;" onclick="JansevaUsers.showUploadDocumentModal('${u.id}', '${displayName}')" title="Upload Document"></i>
                        <i class="fas fa-file-alt" style="cursor:pointer;" onclick="JansevaUsers.viewDocuments('${u.id}')" title="View Documents"></i>
                    </td>
                </tr>
            `;
        });

        const totalUsers = users.length;
        const blockedUsers = users.filter(u => u.blocked || u.is_blocked).length;
        const activeUsers = totalUsers - blockedUsers;
        const defaulters = users.filter(u => u.autoDefaulter || u.dueAmount > 0).length;

        const html = `
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-info">
                        <h4>Total Users</h4>
                        <div class="stat-number">${totalUsers}</div>
                    </div>
                    <i class="fas fa-users stat-icon"></i>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h4>Active Users</h4>
                        <div class="stat-number">${activeUsers}</div>
                    </div>
                    <i class="fas fa-user-check stat-icon" style="color:green"></i>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h4>Blocked Users</h4>
                        <div class="stat-number">${blockedUsers}</div>
                    </div>
                    <i class="fas fa-user-slash stat-icon" style="color:red"></i>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h4>Defaulters</h4>
                        <div class="stat-number">${defaulters}</div>
                    </div>
                    <i class="fas fa-exclamation-triangle stat-icon" style="color:#e5a13e"></i>
                </div>
            </div>

            <div class="section-card">
                <div class="section-header">
                    <h3><i class="fas fa-users"></i> User Management</h3>
                    <div>
                        <button class="btn-sm" onclick="JansevaUsers.filterUsers('all')">All</button>
                        <button class="btn-sm" onclick="JansevaUsers.filterUsers('active')">Active</button>
                        <button class="btn-sm" onclick="JansevaUsers.filterUsers('blocked')">Blocked</button>
                        <button class="btn-sm" onclick="JansevaUsers.filterUsers('defaulter')">Defaulters</button>
                        <button class="btn-sm" onclick="JansevaUsers.filterUsers('pending_kyc')">Pending KYC</button>
                    </div>
                    <div class="search-box">
                        <i class="fas fa-search"></i>
                        <input placeholder="${JansevaData.langData[JansevaData.currentLang].search}" id="userSearch">
                    </div>
                </div>
                <div style="overflow-x: auto;">
                    <table id="userTable">
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Aadhaar</th>
                            <th>KYC</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                        ${rows}
                    </table>
                </div>
                <div style="display:flex; gap:10px; margin-top:15px; justify-content:space-between;">
                    <div>
                        <button class="btn btn-sm" onclick="JansevaUsers.bulkAction()">
                            <i class="fas fa-tasks"></i> Bulk Actions
                        </button>
                        <button class="btn btn-sm" onclick="JansevaUsers.exportUsers()">
                            <i class="fas fa-download"></i> Export CSV
                        </button>
                        <button class="btn btn-sm" onclick="JansevaUsers.bulkUploadDocuments()">
                            <i class="fas fa-layer-group"></i> Bulk Upload Docs
                        </button>
                    </div>
                    <div>
                        <button class="btn btn-sm btn-gold" onclick="JansevaUsers.addUser()">
                            <i class="fas fa-plus"></i> Add New User
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('contentArea').innerHTML = html;

        // Add search functionality
        document.getElementById('userSearch')?.addEventListener('input', function(e) {
            const val = e.target.value.toLowerCase();
            document.querySelectorAll('#userTable tr:not(:first-child)').forEach(row => {
                row.style.display = row.innerText.toLowerCase().includes(val) ? '' : 'none';
            });
        });
    },

    // New function to show document upload modal
    showUploadDocumentModal: function(userId, userName) {
        // Check if JansevaAdminDocs exists
        if (typeof JansevaAdminDocs !== 'undefined') {
            JansevaAdminDocs.showUploadModal(userId, userName);
        } else {
            alert('Document upload module not loaded. Please refresh the page.');
            console.error('JansevaAdminDocs not found');
        }
    },

    // New function for bulk upload
    bulkUploadDocuments: function() {
        if (typeof JansevaAdminDocs !== 'undefined') {
            JansevaAdminDocs.showBulkUploadModal();
        } else {
            alert('Document upload module not loaded. Please refresh the page.');
        }
    },

    openUserModal: async function(id) {
        const u = JansevaData.getUserById(id);
        if (!u) return;

        let docsHtml = '';
        if (u.documents) {
            u.documents.forEach(d => {
                docsHtml += `
                    <div class="doc-item">
                        <i class="fas fa-file-alt"></i> ${d.name || d}<br>
                        <small>Status: ${d.status || 'N/A'}</small><br>
                        <button class="btn-sm" onclick="JansevaUsers.previewDocument('${id}', '${d.name || d}')">view</button>
                    </div>
                `;
            });
        } else if (u.docs) {
            u.docs.forEach(d => {
                docsHtml += `
                    <div class="doc-item">
                        <i class="fas fa-file-alt"></i> ${d}<br>
                        <button class="btn-sm" onclick="JansevaUsers.previewDocument('${id}', '${d}')">view</button>
                    </div>
                `;
            });
        }

        const displayName = u.name || 
            (u.first_name && u.last_name ? `${u.first_name} ${u.last_name}` : 
            u.first_name || u.last_name || u.username || 'User');

        document.getElementById('modalTitle').innerText = displayName + ' - Profile';
        document.getElementById('modalBody').innerHTML = `
            <div style="display:flex; gap:20px; margin-bottom:20px;">
                <div>
                    <img src='https://via.placeholder.com/100?text=User' style='border-radius:16px;'/>
                </div>
                <div style="flex:1;">
                    <p><strong><i class="fas fa-id-card"></i> Aadhaar:</strong> ${u.aadhaar_display || 'N/A'}</p>
                    <p><strong><i class="fas fa-phone"></i> Mobile:</strong> ${u.mobile || u.phone || 'N/A'}</p>
                    <p><strong><i class="fas fa-envelope"></i> Email:</strong> ${u.email || 'N/A'}</p>
                    <p><strong><i class="fas fa-map-marker-alt"></i> Address:</strong> ${u.address || 'N/A'}</p>
                    <p><strong><i class="fas fa-rupee-sign"></i> Due Amount:</strong> ₹${u.dueAmount || 0}</p>
                    <p><strong><i class="fas fa-circle"></i> Status:</strong> ${u.blocked || u.is_blocked ? 'Blocked' : 'Active'}</p>
                    <p><strong><i class="fas fa-check-circle"></i> KYC:</strong> <span class="badge ${u.kyc === 'Pending' ? 'badge-warn' : ''}">${u.kyc || u.kyc_status}</span></p>
                </div>
            </div>
            <h4 style="margin-top:15px; border-top:1px solid #eee; padding-top:15px;">Documents:</h4>
            <div class="doc-grid">${docsHtml || 'No documents uploaded'}</div>
        `;
        
        document.getElementById('modalActions').innerHTML = `
            <button class="btn-sm" onclick="JansevaUsers.resetPin('${u.id}')">
                <i class="fas fa-key"></i> Reset PIN
            </button>
            <button class="btn-sm ${u.blocked || u.is_blocked ? 'btn-gold' : ''}" onclick="JansevaUsers.toggleBlock('${u.id}')">
                <i class="fas fa-${u.blocked || u.is_blocked ? 'unlock' : 'ban'}"></i> 
                ${u.blocked || u.is_blocked ? 'Unblock' : 'Block'} User
            </button>
            <button class="btn-sm" onclick="JansevaUsers.sendNotification('${u.id}')">
                <i class="fas fa-bell"></i> Send Notification
            </button>
            <button class="btn-sm" onclick="JansevaUsers.showUploadDocumentModal('${u.id}', '${displayName}')">
                <i class="fas fa-upload"></i> Upload Doc
            </button>
            <button class="btn-sm btn-gold" onclick="JansevaUtils.closeModal()">
                <i class="fas fa-times"></i> Close
            </button>
        `;
        
        document.getElementById('genericModal').style.display = 'flex';
    },

    // Update the toggleBlock function in JansevaUsers:

toggleBlock: async function(id) {
    const u = JansevaData.getUserById(id);
    if (!u) {
        alert('User not found');
        return;
    }

    // Confirm action
    const action = u.blocked || u.is_blocked ? 'unblock' : 'block';
    const confirmMsg = `Are you sure you want to ${action} user ${u.name || u.username}?`;
    
    if (!confirm(confirmMsg)) {
        return;
    }

    try {
        console.log(`Attempting to ${action} user:`, id);
        
        // Make API call
        const response = await JansevaAPI.post(`users/${id}/${action}/`, {});
        
        console.log('Toggle block response:', response);
        
        if (response.success || response.message) {
            // Update local data
            if (u.blocked !== undefined) {
                u.blocked = !u.blocked;
            } else if (u.is_blocked !== undefined) {
                u.is_blocked = !u.is_blocked;
            }
            
            alert(`User ${u.name || u.username} has been ${u.blocked || u.is_blocked ? 'blocked' : 'unblocked'} successfully`);
            
            // Refresh the view
            this.show();
        } else {
            alert(response.error || `Failed to ${action} user`);
        }
    } catch (error) {
        console.error('Toggle block error:', error);
        
        // Try to parse error message
        let errorMsg = `Failed to ${action} user. `;
        try {
            const errorData = JSON.parse(error.message);
            errorMsg += errorData.error || errorData.message || '';
        } catch {
            errorMsg += error.message || '';
        }
        
        alert(errorMsg);
    }
},

    resetPin: function(id) {
        document.getElementById('modalTitle').innerText = 'Reset PIN';
        document.getElementById('modalBody').innerHTML = `
            <p>Are you sure you want to reset the PIN for this user?</p>
            <p style="color:#b13e2d;">This will send a new PIN to their registered mobile number.</p>
            <div style="margin-top:15px;">
                <label>Send via:</label>
                <select id="resetMethod" style="width:100%; padding:10px; border-radius:20px;">
                    <option value="sms">SMS</option>
                    <option value="email">Email</option>
                    <option value="both">Both SMS & Email</option>
                </select>
            </div>
        `;
        document.getElementById('modalActions').innerHTML = `
            <button class="btn-sm" onclick="JansevaUtils.closeModal()">Cancel</button>
            <button class="btn-sm btn-gold" onclick="JansevaUsers.confirmResetPin('${id}')">Confirm Reset</button>
        `;
        document.getElementById('genericModal').style.display = 'flex';
    },

    confirmResetPin: async function(id) {
        const method = document.getElementById('resetMethod')?.value || 'sms';
        
        try {
            await JansevaAPI.post(`users/${id}/reset-pin/`, { method: method });
            alert('PIN reset successfully. Notification sent to user.');
            JansevaUtils.closeModal();
        } catch (error) {
            alert('Failed to reset PIN: ' + error.message);
        }
    },

    viewHistory: async function(id) {
        document.getElementById('modalTitle').innerText = 'User Activity History';
        document.getElementById('modalBody').innerHTML = `
            <div style="text-align:center;">
                <div class="spinner" style="margin:20px auto;"></div>
                <p>Loading history...</p>
            </div>
        `;
        document.getElementById('modalActions').innerHTML = `
            <button class="btn-sm btn-gold" onclick="JansevaUtils.closeModal()">Close</button>
        `;
        document.getElementById('genericModal').style.display = 'flex';

        try {
            // Fetch user activity from API
            const response = await JansevaAPI.get(`users/${id}/history/`);
            
            let historyHtml = '<div style="max-height:400px; overflow-y:auto;">';
            if (response.success && response.history) {
                response.history.forEach(item => {
                    historyHtml += `
                        <div style="padding:10px; border-bottom:1px solid #eee;">
                            <div style="display:flex; justify-content:space-between;">
                                <span><strong>${item.action}</strong></span>
                                <span style="color:#666;">${JansevaData.utils.formatDateTime(item.timestamp)}</span>
                            </div>
                            <div style="color:#666; font-size:0.9rem;">${item.details || ''}</div>
                        </div>
                    `;
                });
            } else {
                historyHtml += '<p>No history found</p>';
            }
            historyHtml += '</div>';
            
            document.getElementById('modalBody').innerHTML = historyHtml;
        } catch (error) {
            console.error('History error:', error);
            // Fallback to sample history
            document.getElementById('modalBody').innerHTML = `
                <div style="max-height:400px; overflow-y:auto;">
                    <div style="padding:10px; border-bottom:1px solid #eee;">
                        <div><strong>Login</strong> <span style="color:#666; float:right;">Today 10:30 AM</span></div>
                    </div>
                    <div style="padding:10px; border-bottom:1px solid #eee;">
                        <div><strong>Document Uploaded</strong> <span style="color:#666; float:right;">Yesterday 3:45 PM</span></div>
                        <div style="color:#666;">Uploaded Aadhaar Card</div>
                    </div>
                    <div style="padding:10px; border-bottom:1px solid #eee;">
                        <div><strong>Payment Made</strong> <span style="color:#666; float:right;">2 days ago</span></div>
                        <div style="color:#666;">₹850 for Electricity Bill</div>
                    </div>
                </div>
            `;
        }
    },

    viewDocuments: async function(id) {
        try {
            const response = await JansevaAPI.get(`documents/?user_id=${id}`);
            if (typeof JansevaDocs !== 'undefined') {
                JansevaDocs.showWithUserFilter(id, response);
            } else {
                alert('Documents module not loaded');
            }
        } catch (error) {
            alert('Failed to load documents: ' + error.message);
        }
    },

    // In JansevaUsers object, update the previewDocument function:

previewDocument: function(userId, docName) {
    // Instead of just alert, open a modal with document preview
    document.getElementById('modalTitle').innerHTML = '<i class="fas fa-file-alt"></i> Document Preview';
    
    document.getElementById('modalBody').innerHTML = `
        <div style="text-align:center; padding:20px;">
            <i class="fas fa-file-pdf" style="font-size:4rem; color:#335765;"></i>
            <h3 style="margin:15px 0;">${docName}</h3>
            <p>User ID: ${userId}</p>
            <div style="background:#f0f5fa; padding:20px; border-radius:12px; margin-top:20px;">
                <p><i class="fas fa-info-circle"></i> In production, this would display the actual document.</p>
                <p>For demo purposes, document viewing is simulated.</p>
            </div>
        </div>
    `;
    
    document.getElementById('modalActions').innerHTML = `
        <button class="btn-sm" onclick="JansevaUsers.downloadDocument('${userId}', '${docName}')">
            <i class="fas fa-download"></i> Download
        </button>
        <button class="btn-sm btn-gold" onclick="JansevaUtils.closeModal()">
            <i class="fas fa-times"></i> Close
        </button>
    `;
    
    document.getElementById('genericModal').style.display = 'flex';
},

// Add download function
downloadDocument: function(userId, docName) {
    alert(`Downloading ${docName} for user ${userId} (simulated)`);
    // In production, this would trigger actual file download
    JansevaUtils.closeModal();
},

    filterUsers: function(filter) {
        const rows = document.querySelectorAll('#userTable tr:not(:first-child)');
        rows.forEach(row => {
            const statusCell = row.cells[4].innerText;
            const kycCell = row.cells[3].innerText;
            
            if (filter === 'all') {
                row.style.display = '';
            } else if (filter === 'active' && !statusCell.includes('Blocked')) {
                row.style.display = '';
            } else if (filter === 'blocked' && statusCell.includes('Blocked')) {
                row.style.display = '';
            } else if (filter === 'defaulter' && statusCell.includes('Defaulter')) {
                row.style.display = '';
            } else if (filter === 'pending_kyc' && kycCell.includes('Pending')) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    },

    bulkAction: function() {
        document.getElementById('modalTitle').innerText = 'Bulk Actions';
        document.getElementById('modalBody').innerHTML = `
            <p>Select users and choose an action:</p>
            <div style="margin:15px 0;">
                <label style="display:block; margin-bottom:10px;">
                    <input type="checkbox" id="selectAll"> Select All
                </label>
                <div style="max-height:200px; overflow-y:auto; border:1px solid #eee; padding:10px; border-radius:8px;">
                    ${JansevaData.users.map(u => {
                        const displayName = u.name || 
                            (u.first_name && u.last_name ? `${u.first_name} ${u.last_name}` : 
                            u.first_name || u.last_name || u.username || 'Unknown');
                        return `
                            <label style="display:block; margin-bottom:5px;">
                                <input type="checkbox" class="user-checkbox" value="${u.id}"> ${displayName}
                            </label>
                        `;
                    }).join('')}
                </div>
            </div>
            <div>
                <label>Action:</label>
                <select id="bulkActionType" style="width:100%; padding:10px; border-radius:20px; margin-top:5px;">
                    <option value="block">Block Selected</option>
                    <option value="unblock">Unblock Selected</option>
                    <option value="send_notification">Send Notification</option>
                    <option value="export">Export Selected</option>
                </select>
            </div>
        `;
        document.getElementById('modalActions').innerHTML = `
            <button class="btn-sm" onclick="JansevaUtils.closeModal()">Cancel</button>
            <button class="btn-sm btn-gold" onclick="JansevaUsers.executeBulkAction()">Execute</button>
        `;
        document.getElementById('genericModal').style.display = 'flex';

        document.getElementById('selectAll').addEventListener('change', function(e) {
            document.querySelectorAll('.user-checkbox').forEach(cb => {
                cb.checked = e.target.checked;
            });
        });
    },

    executeBulkAction: async function() {
        const selected = Array.from(document.querySelectorAll('.user-checkbox:checked')).map(cb => cb.value);
        const action = document.getElementById('bulkActionType').value;

        if (selected.length === 0) {
            alert('Please select at least one user');
            return;
        }

        try {
            await JansevaAPI.post('users/bulk-action/', {
                action: action,
                user_ids: selected
            });
            
            alert(`Bulk action '${action}' completed for ${selected.length} users`);
            JansevaUtils.closeModal();
            this.show(); // Refresh
        } catch (error) {
            alert('Bulk action failed: ' + error.message);
        }
    },

    exportUsers: function() {
        const data = JansevaData.users.map(u => {
            const displayName = u.name || 
                (u.first_name && u.last_name ? `${u.first_name} ${u.last_name}` : 
                u.first_name || u.last_name || u.username || 'Unknown');
            
            return {
                ID: u.id,
                Name: displayName,
                Email: u.email || '',
                Phone: u.phone || u.mobile || '',
                Aadhaar: u.aadhaar_display || 'N/A',
                KYC: u.kyc || u.kyc_status || 'Unknown',
                Status: u.blocked || u.is_blocked ? 'Blocked' : 'Active',
                DueAmount: u.dueAmount || 0
            };
        });

        const csv = this.convertToCSV(data);
        this.downloadCSV(csv, 'users_export.csv');
    },

    convertToCSV: function(data) {
        if (data.length === 0) return '';
        const headers = Object.keys(data[0]);
        const rows = data.map(obj => headers.map(header => {
            const value = obj[header] || '';
            // Escape commas and quotes
            return `"${String(value).replace(/"/g, '""')}"`;
        }).join(','));
        return [headers.join(','), ...rows].join('\n');
    },

    downloadCSV: function(csv, filename) {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        window.URL.revokeObjectURL(url);
    },

    addUser: function() {
        document.getElementById('modalTitle').innerText = 'Add New User';
        document.getElementById('modalBody').innerHTML = `
            <div style="max-height:60vh; overflow-y:auto; padding-right:10px;">
                <div style="margin-bottom:15px;">
                    <label class="required">Username</label>
                    <input type="text" id="newUsername" placeholder="Enter username" style="width:100%; padding:10px; border-radius:20px;">
                </div>
                <div style="margin-bottom:15px;">
                    <label class="required">Full Name</label>
                    <input type="text" id="newUserName" placeholder="Enter full name" style="width:100%; padding:10px; border-radius:20px;">
                </div>
                <div style="margin-bottom:15px;">
                    <label class="required">Email</label>
                    <input type="email" id="newUserEmail" placeholder="user@email.com" style="width:100%; padding:10px; border-radius:20px;">
                </div>
                <div style="margin-bottom:15px;">
                    <label class="required">Mobile</label>
                    <input type="tel" id="newUserMobile" placeholder="9876543210" maxlength="10" style="width:100%; padding:10px; border-radius:20px;">
                </div>
                <div style="margin-bottom:15px;">
                    <label class="required">Password</label>
                    <input type="password" id="newUserPassword" placeholder="Enter password" style="width:100%; padding:10px; border-radius:20px;">
                </div>
                <div style="margin-bottom:15px;">
                    <label>Aadhaar Number</label>
                    <input type="text" id="newUserAadhaar" placeholder="123456789012" maxlength="12" style="width:100%; padding:10px; border-radius:20px;">
                </div>
                <div style="margin-bottom:15px;">
                    <label>Address</label>
                    <textarea id="newUserAddress" rows="3" placeholder="Enter address" style="width:100%; padding:10px; border-radius:20px;"></textarea>
                </div>
            </div>
        `;
        document.getElementById('modalActions').innerHTML = `
            <button class="btn-sm" onclick="JansevaUtils.closeModal()">Cancel</button>
            <button class="btn-sm btn-gold" onclick="JansevaUsers.saveNewUser()">Create User</button>
        `;
        document.getElementById('genericModal').style.display = 'flex';
    },

    saveNewUser: async function() {
    const username = document.getElementById('newUsername')?.value.trim();
    const fullName = document.getElementById('newUserName')?.value.trim();
    const email = document.getElementById('newUserEmail')?.value.trim();
    const mobile = document.getElementById('newUserMobile')?.value.trim();
    const password = document.getElementById('newUserPassword')?.value;
    const aadhaar = document.getElementById('newUserAadhaar')?.value.trim();
    const address = document.getElementById('newUserAddress')?.value.trim();

    // Validation
    if (!username || !fullName || !email || !mobile || !password) {
        alert('Please fill all required fields');
        return;
    }

    // Validate email format
    if (!JansevaData.utils.validateEmail(email)) {
        alert('Please enter a valid email address');
        return;
    }

    // Validate mobile (10 digits)
    if (!/^\d{10}$/.test(mobile)) {
        alert('Please enter a valid 10-digit mobile number');
        return;
    }

    // Validate password strength
    if (password.length < 8) {
        alert('Password must be at least 8 characters long');
        return;
    }

    // Split full name into first and last name
    const nameParts = fullName.split(' ');
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(' ') || '';

    // Show loading state
    const saveBtn = document.querySelector('#modalActions button.btn-gold');
    const originalText = saveBtn.innerHTML;
    saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating...';
    saveBtn.disabled = true;

    try {
        console.log('Creating new user with data:', {
            username, email, firstName, lastName, mobile, aadhaar, address
        });

        const response = await JansevaAPI.post('auth/register/', {
            username: username,
            email: email,
            password: password,
            password2: password,
            first_name: firstName,
            last_name: lastName,
            phone: mobile,
            aadhaar_number: aadhaar || '',
            address: address || ''
        });
        
        console.log('User creation response:', response);
        
        if (response && response.success !== false) {
            alert('✅ User created successfully!');
            JansevaUtils.closeModal();
            this.show(); // Refresh the user list
        } else {
            alert('Failed to create user: ' + (response.error || 'Unknown error'));
        }
    } catch (error) {
        console.error('Failed to create user:', error);
        
        // Parse and display user-friendly error message
        let errorMessage = 'Failed to create user. ';
        
        if (error.message) {
            try {
                const errorData = JSON.parse(error.message);
                if (errorData.errors) {
                    const errors = [];
                    for (const [field, messages] of Object.entries(errorData.errors)) {
                        // Map field names to user-friendly labels
                        const fieldLabels = {
                            'username': 'Username',
                            'email': 'Email',
                            'phone': 'Mobile number',
                            'aadhaar_number': 'Aadhaar number',
                            'password': 'Password'
                        };
                        const fieldLabel = fieldLabels[field] || field;
                        errors.push(`${fieldLabel}: ${messages.join(', ')}`);
                    }
                    errorMessage = errors.join('\n');
                } else if (errorData.error) {
                    errorMessage = errorData.error;
                } else {
                    errorMessage = error.message;
                }
            } catch {
                errorMessage = error.message;
            }
        }
        
        alert('❌ ' + errorMessage);
    } finally {
        saveBtn.innerHTML = originalText;
        saveBtn.disabled = false;
    }
},

    sendNotification: function(id) {
        document.getElementById('modalTitle').innerText = 'Send Notification';
        document.getElementById('modalBody').innerHTML = `
            <div style="margin-bottom:15px;">
                <label class="required">Title</label>
                <input type="text" id="notifTitle" placeholder="Notification title" style="width:100%; padding:10px; border-radius:20px;">
            </div>
            <div style="margin-bottom:15px;">
                <label class="required">Message</label>
                <textarea id="notifMessage" rows="4" placeholder="Enter notification message" style="width:100%; padding:10px; border-radius:20px;"></textarea>
            </div>
            <div style="margin-bottom:15px;">
                <label>Type</label>
                <select id="notifType" style="width:100%; padding:10px; border-radius:20px;">
                    <option value="inapp">In-App</option>
                    <option value="email">Email</option>
                    <option value="sms">SMS</option>
                    <option value="all">All Channels</option>
                </select>
            </div>
        `;
        document.getElementById('modalActions').innerHTML = `
            <button class="btn-sm" onclick="JansevaUtils.closeModal()">Cancel</button>
            <button class="btn-sm btn-gold" onclick="JansevaUsers.sendNotificationConfirm('${id}')">Send</button>
        `;
        document.getElementById('genericModal').style.display = 'flex';
    },

    sendNotificationConfirm: async function(id) {
        const title = document.getElementById('notifTitle')?.value;
        const message = document.getElementById('notifMessage')?.value;
        const type = document.getElementById('notifType')?.value;

        if (!title || !message) {
            alert('Please enter title and message');
            return;
        }

        try {
            await JansevaAPI.post(`users/${id}/notify/`, {
                title: title,
                message: message,
                type: type
            });
            
            alert('Notification sent successfully');
            JansevaUtils.closeModal();
        } catch (error) {
            alert('Failed to send notification: ' + error.message);
        }
    }
};