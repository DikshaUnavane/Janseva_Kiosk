// Document Verification Module
const JansevaDocs = {

    // ── Called from User Management "View Docs" button ──────────────────────
    showWithUserFilter: function(userId) {
        // Load docs page filtered to a specific user
        this.currentUserFilter = userId;
        this.show();
    },

    currentUserFilter: null,

    // ── Main show function ───────────────────────────────────────────────────
    show: function() {
        this.loadFromAPI();
    },

    loadFromAPI: async function() {
        try {
            let url = 'documents/';
            if (this.currentUserFilter) {
                url += `?user_id=${this.currentUserFilter}`;
            }
            const response = await JansevaAPI.get(url);
            const docs = response.results || response || [];
            this.renderDocs(docs);
        } catch (error) {
            console.error('Failed to load documents:', error);
            this.renderDocs([]);
        }
    },

    renderDocs: function(docs) {
        let rows = '';

        if (docs.length > 0) {
            docs.forEach((doc, index) => {
                let statusIcon = '';
                let statusClass = '';

                if (doc.status === 'verified') {
                    statusIcon = '<i class="fas fa-check-circle" style="color:green"></i>';
                    statusClass = 'badge';
                } else if (doc.status === 'pending') {
                    statusIcon = '<i class="fas fa-clock" style="color:orange"></i>';
                    statusClass = 'badge-warn';
                } else if (doc.status === 'rejected') {
                    statusIcon = '<i class="fas fa-times-circle" style="color:red"></i>';
                    statusClass = 'badge-priority';
                } else if (doc.status === 'flagged') {
                    statusIcon = '<i class="fas fa-flag" style="color:purple"></i>';
                    statusClass = 'badge-priority';
                }

                rows += `
                    <tr>
                        <td>${doc.user_name || doc.user}</td>
                        <td>
                            <strong>${doc.document_type_display || doc.document_type}</strong><br>
                            <small>Uploaded: ${doc.uploaded_at ? doc.uploaded_at.substring(0,10) : 'N/A'}</small>
                        </td>
                        <td>
                            <span class="${statusClass}">${statusIcon} ${doc.status}</span>
                            ${doc.remarks ? `<br><small style="color:#7F543D;">Note: ${doc.remarks}</small>` : ''}
                        </td>
                        <td>
                            <input type="text" id="remark_${doc.id}" placeholder="Add remark"
                                   style="padding:5px; border-radius:20px; border:1px solid #ddd; width:100%;"
                                   value="${doc.remarks || ''}">
                        </td>
                        <td>
                            <button class="btn-sm" onclick="JansevaDocs.viewDocument('${doc.id}', '${doc.file}', '${doc.document_type_display || doc.document_type}')">
                                <i class="fas fa-eye"></i> View
                            </button>
                            <button class="btn-sm" onclick="JansevaDocs.downloadFile('${doc.file}', '${doc.document_type_display || doc.document_type}')">
                                <i class="fas fa-download"></i>
                            </button>
                            <button class="btn-sm ${doc.status === 'verified' ? 'btn-gold' : ''}"
                                    onclick="JansevaDocs.updateStatus('${doc.id}', 'verified')">
                                Approve
                            </button>
                            <button class="btn-sm" onclick="JansevaDocs.updateStatus('${doc.id}', 'rejected')">
                                Reject
                            </button>
                            <button class="btn-sm btn-outline" onclick="JansevaDocs.flagDoc('${doc.id}')">
                                <i class="fas fa-flag"></i> Flag
                            </button>
                        </td>
                    </tr>
                `;
            });
        } else {
            rows = `
                <tr>
                    <td colspan="5" style="text-align:center; padding:30px; color:#999;">
                        <i class="fas fa-folder-open" style="font-size:2rem;"></i>
                        <p>No documents found.</p>
                    </td>
                </tr>
            `;
        }

        const totalDocs    = docs.length;
        const verifiedDocs = docs.filter(d => d.status === 'verified').length;
        const pendingDocs  = docs.filter(d => d.status === 'pending').length;
        const rejectedDocs = docs.filter(d => d.status === 'rejected').length;

        const html = `
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-info">
                        <h4>Total Documents</h4>
                        <div class="stat-number">${totalDocs}</div>
                    </div>
                    <i class="fas fa-file-alt stat-icon"></i>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h4>Verified</h4>
                        <div class="stat-number">${verifiedDocs}</div>
                    </div>
                    <i class="fas fa-check-circle stat-icon" style="color:green"></i>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h4>Pending</h4>
                        <div class="stat-number">${pendingDocs}</div>
                    </div>
                    <i class="fas fa-clock stat-icon" style="color:orange"></i>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h4>Rejected</h4>
                        <div class="stat-number">${rejectedDocs}</div>
                    </div>
                    <i class="fas fa-times-circle stat-icon" style="color:red"></i>
                </div>
            </div>

            <div class="section-card">
                <div class="section-header">
                    <h3><i class="fas fa-file-alt"></i> Document Verification</h3>
                    <div>
                        <button class="btn-sm" onclick="JansevaDocs.filterDocs('all')">All</button>
                        <button class="btn-sm" onclick="JansevaDocs.filterDocs('verified')">Verified</button>
                        <button class="btn-sm" onclick="JansevaDocs.filterDocs('pending')">Pending</button>
                        <button class="btn-sm" onclick="JansevaDocs.filterDocs('rejected')">Rejected</button>
                        <button class="btn-sm" onclick="JansevaDocs.filterDocs('flagged')">Flagged</button>
                    </div>
                    <div class="search-box">
                        <i class="fas fa-search"></i>
                        <input placeholder="Search by user or document..." id="docSearch">
                    </div>
                </div>

                <div style="overflow-x: auto;">
                    <table id="docsTable">
                        <tr>
                            <th>User</th>
                            <th>Document</th>
                            <th>Status</th>
                            <th>Remarks</th>
                            <th>Actions</th>
                        </tr>
                        ${rows}
                    </table>
                </div>

                <div style="display:flex; gap:10px; margin-top:20px;">
                    <button class="btn btn-sm btn-gold" onclick="JansevaDocs.bulkApprove()">
                        <i class="fas fa-check-double"></i> Bulk Approve Selected
                    </button>
                    <button class="btn btn-sm" onclick="JansevaUtils.exportCSV()">
                        <i class="fas fa-download"></i> Export Report
                    </button>
                </div>
            </div>
        `;

        document.getElementById('contentArea').innerHTML = html;

        document.getElementById('docSearch')?.addEventListener('input', function(e) {
            const val = e.target.value.toLowerCase();
            document.querySelectorAll('#docsTable tr:not(:first-child)').forEach(row => {
                row.style.display = row.innerText.toLowerCase().includes(val) ? '' : 'none';
            });
        });
    },

    // ── View document in modal ───────────────────────────────────────────────
    viewDocument: function(docId, fileUrl, docName) {
        if (!fileUrl || fileUrl === 'null' || fileUrl === 'undefined') {
            this.showSimulatedPreview(docId, docName);
            return;
        }

        const fullUrl = fileUrl.startsWith('http') ? fileUrl : `http://127.0.0.1:8000${fileUrl}`;
        const fileType = fileUrl.split('.').pop().toLowerCase();

        document.getElementById('modalTitle').innerHTML = `<i class="fas fa-file-alt"></i> ${docName}`;

        let previewContent = '';
        if (fileType === 'pdf') {
            previewContent = `<iframe src="${fullUrl}" style="width:100%; height:500px; border:none; border-radius:12px;"></iframe>`;
        } else if (['jpg', 'jpeg', 'png'].includes(fileType)) {
            previewContent = `<img src="${fullUrl}" style="max-width:100%; max-height:500px; border-radius:12px; display:block; margin:auto;">`;
        } else {
            previewContent = `
                <div style="text-align:center; padding:40px;">
                    <i class="fas fa-file" style="font-size:4rem; color:#335765;"></i>
                    <p style="margin-top:20px;">${docName}</p>
                </div>`;
        }

        document.getElementById('modalBody').innerHTML = previewContent;
        document.getElementById('modalActions').innerHTML = `
            <button class="btn-sm" onclick="window.open('${fullUrl}', '_blank')">
                <i class="fas fa-external-link-alt"></i> Open in New Tab
            </button>
            <button class="btn-sm" onclick="JansevaDocs.downloadFile('${fileUrl}', '${docName}')">
                <i class="fas fa-download"></i> Download
            </button>
            <button class="btn-sm btn-gold" onclick="JansevaUtils.closeModal()">
                <i class="fas fa-times"></i> Close
            </button>
        `;
        document.getElementById('genericModal').style.display = 'flex';
    },

    showSimulatedPreview: function(docId, docName) {
        document.getElementById('modalTitle').innerHTML = '<i class="fas fa-file-alt"></i> Document Preview';
        document.getElementById('modalBody').innerHTML = `
            <div style="text-align:center; padding:20px;">
                <i class="fas fa-file-pdf" style="font-size:4rem; color:#335765;"></i>
                <h3 style="margin:15px 0;">${docName}</h3>
                <div style="background:#f0f5fa; padding:20px; border-radius:12px; margin-top:20px;">
                    <p><i class="fas fa-info-circle"></i> No file attached to this document record.</p>
                </div>
            </div>
        `;
        document.getElementById('modalActions').innerHTML = `
            <button class="btn-sm btn-gold" onclick="JansevaUtils.closeModal()">
                <i class="fas fa-times"></i> Close
            </button>
        `;
        document.getElementById('genericModal').style.display = 'flex';
    },

    // ── Download file ────────────────────────────────────────────────────────
    downloadFile: function(fileUrl, docName) {
        if (!fileUrl || fileUrl === 'null') {
            alert('No file available to download.');
            return;
        }
        const fullUrl = fileUrl.startsWith('http') ? fileUrl : `http://127.0.0.1:8000${fileUrl}`;
        const a = document.createElement('a');
        a.href = fullUrl;
        a.download = docName || 'document';
        a.click();
    },

    // ── Update document status via API ───────────────────────────────────────
    updateStatus: async function(docId, newStatus) {
        try {
            const remarkInput = document.getElementById(`remark_${docId}`);
            const remark = remarkInput ? remarkInput.value : '';
            const endpoint = newStatus === 'verified' ? `documents/${docId}/verify/` : `documents/${docId}/reject/`;
            await JansevaAPI.post(endpoint, { remarks: remark });
            alert(`Document ${newStatus} successfully.`);
            this.loadFromAPI();
        } catch (error) {
            alert(`Failed to update status: ${error.message || error}`);
        }
    },

    // ── Flag document via API ────────────────────────────────────────────────
    flagDoc: async function(docId) {
        try {
            await JansevaAPI.post(`documents/${docId}/flag/`, { remarks: 'Flagged for review' });
            alert('Document flagged for review.');
            this.loadFromAPI();
        } catch (error) {
            alert(`Failed to flag document: ${error.message || error}`);
        }
    },

    // ── Filter table rows ────────────────────────────────────────────────────
    filterDocs: function(filter) {
        document.querySelectorAll('#docsTable tr:not(:first-child)').forEach(row => {
            const statusCell = row.cells[2]?.innerText.toLowerCase() || '';
            if (filter === 'all') {
                row.style.display = '';
            } else {
                row.style.display = statusCell.includes(filter) ? '' : 'none';
            }
        });
    },

    bulkApprove: function() {
        alert('Bulk approve functionality (simulated)');
    }
};