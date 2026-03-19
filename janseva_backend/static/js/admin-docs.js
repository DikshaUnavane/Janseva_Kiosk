// Admin Document Upload Module
const JansevaAdminDocs = {
    documentTypes: [],
    
    // Initialize document types
    async init() {
        await this.loadDocumentTypes();
    },
    
    // Load document types from API
    async loadDocumentTypes() {
        try {
            const response = await JansevaAPI.get('documents/document-types/');
            if (response.success) {
                this.documentTypes = response.document_types;
            } else {
                // Fallback document types
                this.setDefaultDocumentTypes();
            }
        } catch (error) {
            console.error('Failed to load document types:', error);
            this.setDefaultDocumentTypes();
        }
    },
    
    // Set default document types (fallback)
    setDefaultDocumentTypes() {
        this.documentTypes = [
            { value: 'aadhaar', label: 'Aadhaar Card' },
            { value: 'pan', label: 'PAN Card' },
            { value: 'voter', label: 'Voter ID' },
            { value: 'driving', label: 'Driving License' },
            { value: 'passport', label: 'Passport' },
            { value: 'ration', label: 'Ration Card' },
            { value: 'income', label: 'Income Certificate' },
            { value: 'property', label: 'Property Document' },
            { value: 'electricity', label: 'Electricity Bill' },
            { value: 'water', label: 'Water Bill' },
            { value: 'gas', label: 'Gas Bill' },
            { value: 'birth', label: 'Birth Certificate' },
            { value: 'death', label: 'Death Certificate' },
            { value: 'marriage', label: 'Marriage Certificate' },
            { value: 'caste', label: 'Caste Certificate' },
            { value: 'other', label: 'Other' }
        ];
    },
    
    // Show document upload modal for a user
    showUploadModal: function(userId, userName) {
        // Make sure document types are loaded
        if (this.documentTypes.length === 0) {
            this.setDefaultDocumentTypes();
        }
        
        document.getElementById('modalTitle').innerHTML = `
            <i class="fas fa-upload"></i> Upload Document for ${userName}
        `;
        
        // Create document type options
        let typeOptions = '<option value="">Select Document Type</option>';
        this.documentTypes.forEach(type => {
            typeOptions += `<option value="${type.value}">${type.label}</option>`;
        });
        
        document.getElementById('modalBody').innerHTML = `
            <div style="margin-bottom:20px; padding:10px; background:#f0f5fa; border-radius:12px;">
                <p><strong>User ID:</strong> ${userId}</p>
                <p><strong>User Name:</strong> ${userName}</p>
            </div>
            
            <div style="margin-bottom:15px;">
                <label class="required">Document Type</label>
                <select id="uploadDocType" style="width:100%; padding:12px; border-radius:20px; border:1px solid #ddd; margin-top:5px;">
                    ${typeOptions}
                </select>
            </div>
            
            <div style="margin-bottom:15px;">
                <label>Document Number (Optional)</label>
                <input type="text" id="uploadDocNumber" placeholder="Enter document number" 
                       style="width:100%; padding:12px; border-radius:20px; border:1px solid #ddd; margin-top:5px;">
            </div>
            
            <div style="margin-bottom:15px;">
                <label class="required">Select File</label>
                <div style="border:2px dashed #B6D9E9; border-radius:20px; padding:30px; text-align:center; margin-top:5px; background:#f9fcff;">
                    <i class="fas fa-cloud-upload-alt" style="font-size:3rem; color:#335765;"></i>
                    <p style="margin:10px 0; color:#666;">Drag & drop file here or click to browse</p>
                    <input type="file" id="uploadFile" accept=".jpg,.jpeg,.png,.pdf" style="display:none;">
                    <button class="btn-sm" onclick="document.getElementById('uploadFile').click()" style="background:#335765; color:white;">
                        <i class="fas fa-folder-open"></i> Browse Files
                    </button>
                    <div id="selectedFileName" style="margin-top:10px; color:#335765; font-weight:500;"></div>
                </div>
                <small style="color:#666; display:block; margin-top:5px;">Allowed: JPG, PNG, PDF (Max: 10MB)</small>
            </div>
            
            <div id="uploadError" class="error-msg" style="color:#b13e2d; margin-top:10px; text-align:center;"></div>
        `;
        
        // Add file input change handler
        document.getElementById('uploadFile').addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const fileSize = (file.size / 1024 / 1024).toFixed(2);
                document.getElementById('selectedFileName').innerHTML = `
                    <i class="fas fa-check-circle" style="color:green;"></i> Selected: ${file.name} (${fileSize} MB)
                `;
            } else {
                document.getElementById('selectedFileName').innerHTML = '';
            }
        });
        
        document.getElementById('modalActions').innerHTML = `
            <button class="btn-sm" onclick="JansevaUtils.closeModal()">
                <i class="fas fa-times"></i> Cancel
            </button>
            <button class="btn-sm btn-gold" onclick="JansevaAdminDocs.uploadDocument('${userId}')">
                <i class="fas fa-upload"></i> Upload Document
            </button>
        `;
        
        document.getElementById('genericModal').style.display = 'flex';
    },
    
    // Upload single document
    uploadDocument: async function(userId) {
        const docType = document.getElementById('uploadDocType')?.value;
        const docNumber = document.getElementById('uploadDocNumber')?.value;
        const fileInput = document.getElementById('uploadFile');
        const errorDiv = document.getElementById('uploadError');
        const uploadBtn = document.querySelector('#modalActions button.btn-gold');
        
        // Validate
        if (!docType) {
            errorDiv.innerText = 'Please select document type';
            return;
        }
        
        if (!fileInput.files || fileInput.files.length === 0) {
            errorDiv.innerText = 'Please select a file';
            return;
        }
        
        const file = fileInput.files[0];
        
        // Validate file size (10MB)
        if (file.size > 10 * 1024 * 1024) {
            errorDiv.innerText = 'File size exceeds 10MB limit';
            return;
        }
        
        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
        if (!allowedTypes.includes(file.type)) {
            errorDiv.innerText = 'Only JPG, PNG, and PDF files are allowed';
            return;
        }
        
        // Show loading
        const originalText = uploadBtn.innerHTML;
        uploadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Uploading...';
        uploadBtn.disabled = true;
        errorDiv.innerText = '';
        
        try {
            const formData = new FormData();
            formData.append('user_id', userId);
            formData.append('document_type', docType);
            formData.append('document_number', docNumber || '');
            formData.append('file', file);
            
            console.log('Uploading document for user:', userId);
            
            const response = await JansevaAPI.uploadFile('documents/upload-admin/', formData);
            
            if (response.success) {
                alert('✅ Document uploaded successfully!');
                JansevaUtils.closeModal();
                
                // Refresh the current view
                if (typeof JansevaUsers !== 'undefined') {
                    JansevaUsers.show();
                } else if (typeof JansevaDocs !== 'undefined') {
                    JansevaDocs.show();
                }
            } else {
                errorDiv.innerText = response.error || 'Upload failed';
                uploadBtn.innerHTML = originalText;
                uploadBtn.disabled = false;
            }
        } catch (error) {
            console.error('Upload error:', error);
            errorDiv.innerText = error.message || 'Upload failed. Please try again.';
            uploadBtn.innerHTML = originalText;
            uploadBtn.disabled = false;
        }
    },
    
    // Show bulk upload modal
    showBulkUploadModal: async function() {
        document.getElementById('modalTitle').innerHTML = `
            <i class="fas fa-layer-group"></i> Bulk Upload Documents
        `;
        
        document.getElementById('modalBody').innerHTML = `
            <div style="text-align:center; padding:20px;">
                <div class="spinner" style="margin:20px auto;"></div>
                <p>Loading users...</p>
            </div>
        `;
        
        document.getElementById('modalActions').innerHTML = `
            <button class="btn-sm" onclick="JansevaUtils.closeModal()">Cancel</button>
        `;
        
        document.getElementById('genericModal').style.display = 'flex';
        
        // Load users for selection
        await this.loadUsersForBulkUpload();
    },
    
    // Load users for bulk upload
    loadUsersForBulkUpload: async function() {
        try {
            // Make sure document types are loaded
            if (this.documentTypes.length === 0) {
                this.setDefaultDocumentTypes();
            }
            
            // Get users
            let users = [];
            if (typeof JansevaData !== 'undefined' && JansevaData.users) {
                users = JansevaData.users;
            } else {
                try {
                    const response = await JansevaAPI.get('users/');
                    users = response || [];
                } catch (error) {
                    console.error('Failed to load users:', error);
                }
            }
            
            let userOptions = '<option value="">Select User</option>';
            users.forEach(user => {
                const displayName = user.name || 
                    (user.first_name && user.last_name ? `${user.first_name} ${user.last_name}` : 
                    user.first_name || user.last_name || user.username || 'Unknown');
                userOptions += `<option value="${user.id}">${displayName} (${user.email || 'No email'})</option>`;
            });
            
            // Create document type options
            let typeOptions = '<option value="">Select Type</option>';
            this.documentTypes.forEach(type => {
                typeOptions += `<option value="${type.value}">${type.label}</option>`;
            });
            
            document.getElementById('modalBody').innerHTML = `
                <div style="margin-bottom:20px;">
                    <label class="required">Select User</label>
                    <select id="bulkUserId" style="width:100%; padding:12px; border-radius:20px; border:1px solid #ddd; margin-top:5px;">
                        ${userOptions}
                    </select>
                </div>
                
                <div style="margin-bottom:20px;">
                    <h4><i class="fas fa-files"></i> Upload Multiple Files</h4>
                    <p style="color:#666; margin-bottom:10px;">Select multiple files to upload. You can specify document types for each file.</p>
                    
                    <div style="border:2px dashed #B6D9E9; border-radius:20px; padding:20px; text-align:center; background:#f9fcff;">
                        <input type="file" id="bulkFiles" multiple accept=".jpg,.jpeg,.png,.pdf" style="display:none;">
                        <button class="btn" onclick="document.getElementById('bulkFiles').click()" style="background:#335765; color:white;">
                            <i class="fas fa-folder-open"></i> Choose Files
                        </button>
                        <div id="selectedFilesList" style="margin-top:15px; max-height:200px; overflow-y:auto;"></div>
                    </div>
                    <small style="color:#666;">Allowed: JPG, PNG, PDF (Max: 10MB each)</small>
                </div>
                
                <div id="bulkUploadError" class="error-msg" style="color:#b13e2d;"></div>
            `;
            
            // Add file input change handler
            document.getElementById('bulkFiles').addEventListener('change', function(e) {
                const files = e.target.files;
                let html = '<h5 style="margin-bottom:10px;">Selected Files:</h5>';
                
                if (files.length === 0) {
                    html = '<p>No files selected</p>';
                } else {
                    for (let i = 0; i < files.length; i++) {
                        const fileSize = (files[i].size / 1024 / 1024).toFixed(2);
                        html += `
                            <div style="display:flex; align-items:center; margin:8px 0; padding:8px; background:#f5f5f5; border-radius:8px;">
                                <i class="fas fa-file-alt" style="margin-right:10px; color:#335765; font-size:1.2rem;"></i>
                                <div style="flex:1;">
                                    <div><strong>${files[i].name}</strong></div>
                                    <div><small>${fileSize} MB</small></div>
                                </div>
                                <select class="file-type-select" data-index="${i}" style="padding:8px; border-radius:20px; border:1px solid #ddd; width:150px;">
                                    ${typeOptions}
                                </select>
                            </div>
                        `;
                    }
                }
                
                document.getElementById('selectedFilesList').innerHTML = html;
            });
            
            document.getElementById('modalActions').innerHTML = `
                <button class="btn-sm" onclick="JansevaUtils.closeModal()">Cancel</button>
                <button class="btn-sm btn-gold" onclick="JansevaAdminDocs.bulkUpload()">Upload All</button>
            `;
            
        } catch (error) {
            console.error('Error loading users:', error);
            document.getElementById('modalBody').innerHTML = `
                <div class="error-msg" style="color:#b13e2d; padding:20px; text-align:center;">
                    <i class="fas fa-exclamation-triangle"></i> Failed to load users: ${error.message}
                </div>
            `;
        }
    },
    
    // Bulk upload documents
    bulkUpload: async function() {
        const userId = document.getElementById('bulkUserId')?.value;
        const filesInput = document.getElementById('bulkFiles');
        const errorDiv = document.getElementById('bulkUploadError');
        const uploadBtn = document.querySelector('#modalActions button.btn-gold');
        
        // Validate
        if (!userId) {
            errorDiv.innerText = 'Please select a user';
            return;
        }
        
        if (!filesInput.files || filesInput.files.length === 0) {
            errorDiv.innerText = 'Please select files to upload';
            return;
        }
        
        // Get document types for each file
        const fileTypeSelects = document.querySelectorAll('.file-type-select');
        const documentTypes = [];
        
        fileTypeSelects.forEach(select => {
            if (!select.value) {
                errorDiv.innerText = 'Please select document type for all files';
                return;
            }
            documentTypes.push(select.value);
        });
        
        if (documentTypes.length !== filesInput.files.length) {
            return;
        }
        
        // Validate file sizes
        for (let i = 0; i < filesInput.files.length; i++) {
            if (filesInput.files[i].size > 10 * 1024 * 1024) {
                errorDiv.innerText = `File "${filesInput.files[i].name}" exceeds 10MB limit`;
                return;
            }
        }
        
        // Show loading
        const originalText = uploadBtn.innerHTML;
        uploadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Uploading...';
        uploadBtn.disabled = true;
        errorDiv.innerText = '';
        
        try {
            const formData = new FormData();
            formData.append('user_id', userId);
            
            for (let i = 0; i < filesInput.files.length; i++) {
                formData.append('files', filesInput.files[i]);
            }
            
            documentTypes.forEach(type => {
                formData.append('document_types', type);
            });
            
            console.log('Bulk uploading', filesInput.files.length, 'files for user:', userId);
            
            const response = await JansevaAPI.uploadFile('documents/bulk-upload/', formData);
            
            if (response.success) {
                let message = response.message;
                if (response.errors && response.errors.length > 0) {
                    message += '\n\nErrors:\n' + response.errors.join('\n');
                }
                alert(message);
                
                JansevaUtils.closeModal();
                
                // Refresh the current view
                if (typeof JansevaUsers !== 'undefined') {
                    JansevaUsers.show();
                } else if (typeof JansevaDocs !== 'undefined') {
                    JansevaDocs.show();
                }
            } else {
                errorDiv.innerText = response.error || 'Upload failed';
                uploadBtn.innerHTML = originalText;
                uploadBtn.disabled = false;
            }
        } catch (error) {
            console.error('Bulk upload error:', error);
            errorDiv.innerText = error.message || 'Upload failed. Please try again.';
            uploadBtn.innerHTML = originalText;
            uploadBtn.disabled = false;
        }
    }
};