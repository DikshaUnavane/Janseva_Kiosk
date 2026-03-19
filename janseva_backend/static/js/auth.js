// Authentication Module - Updated to use API with full functionality
const JansevaAuth = {
    // Show authentication screen
    showAuth: function() {
        const authContainer = document.getElementById('authContainer');
        authContainer.style.display = 'block';
        authContainer.innerHTML = `
            <h2 style="color:#335765; text-align:center; margin-bottom:20px;">
                <i class="fas fa-landmark" style="margin-right:10px;"></i>JANSEVA Admin Portal
            </h2>
            <div style="display:flex; gap:10px; margin:20px 0; justify-content:center;">
                <button class="btn btn-gold" id="showLoginBtn">Login</button>
                <button class="btn" id="showRegisterBtn">Register</button>
                <button class="btn btn-outline" id="showForgotBtn">Forgot Password</button>
            </div>
            <div id="authForm"></div>
            <div id="authMessage" class="error-msg" style="text-align:center; margin-top:15px;"></div>
        `;

        document.getElementById('showLoginBtn').addEventListener('click', () => this.showLogin());
        document.getElementById('showRegisterBtn').addEventListener('click', () => this.showRegister());
        document.getElementById('showForgotBtn').addEventListener('click', () => this.showForgot());
        
        this.showLogin();
        document.getElementById('appWrapper').style.display = 'none';
    },

    // Show login form
    showLogin: function() {
        document.getElementById('authForm').innerHTML = `
            <div style="margin-top:20px;">
                <div style="margin-bottom:15px;">
                    <label class="required">Username / Email</label>
                    <input type="text" id="loginUsername" placeholder="Enter username or email" value="admin" 
                           style="width:100%; padding:12px 20px; border-radius:40px; border:1px solid #ddd; margin-top:5px;">
                </div>
                <div style="margin-bottom:15px;">
                    <label class="required">Password</label>
                    <input type="password" id="loginPass" placeholder="Enter password" value="Admin@123" 
                           style="width:100%; padding:12px 20px; border-radius:40px; border:1px solid #ddd; margin-top:5px;">
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; margin:15px 0;">
                    <label style="display:flex; align-items:center; gap:5px;">
                        <input type="checkbox" id="rememberMe"> Remember me
                    </label>
                    <a href="#" id="forgotPasswordLink" style="color:#335765; text-decoration:none;">Forgot Password?</a>
                </div>
                <div id="loginError" class="error-msg" style="color:#b13e2d; margin:10px 0;"></div>
                <button class="btn btn-gold" id="doLoginBtn" style="width:100%; padding:14px; font-size:1.1rem;">
                    <i class="fas fa-sign-in-alt"></i> Login
                </button>
            </div>
        `;
        
        document.getElementById('doLoginBtn').addEventListener('click', () => this.doLogin());
        document.getElementById('forgotPasswordLink').addEventListener('click', (e) => {
            e.preventDefault();
            this.showForgot();
        });
        
        // Add enter key support
        document.getElementById('loginPass').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.doLogin();
            }
        });
    },

    // Show register form for admin
    showRegister: function() {
        document.getElementById('authForm').innerHTML = `
            <div style="margin-top:20px; max-height:60vh; overflow-y:auto; padding-right:10px;">
                <div style="margin-bottom:15px;">
                    <label class="required">Username</label>
                    <input type="text" id="regUsername" placeholder="johndoe" 
                           style="width:100%; padding:12px 20px; border-radius:40px; border:1px solid #ddd; margin-top:5px;">
                </div>
                <div style="margin-bottom:15px;">
                    <label class="required">Email</label>
                    <input type="email" id="regEmail" placeholder="admin@domain.gov.in" 
                           style="width:100%; padding:12px 20px; border-radius:40px; border:1px solid #ddd; margin-top:5px;">
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:15px;">
                    <div>
                        <label class="required">First Name</label>
                        <input type="text" id="regFirstName" placeholder="John" 
                               style="width:100%; padding:12px 20px; border-radius:40px; border:1px solid #ddd; margin-top:5px;">
                    </div>
                    <div>
                        <label class="required">Last Name</label>
                        <input type="text" id="regLastName" placeholder="Doe" 
                               style="width:100%; padding:12px 20px; border-radius:40px; border:1px solid #ddd; margin-top:5px;">
                    </div>
                </div>
                <div style="margin-bottom:15px;">
                    <label class="required">Mobile (10 digits)</label>
                    <input type="tel" id="regMobile" placeholder="9876543210" maxlength="10" 
                           style="width:100%; padding:12px 20px; border-radius:40px; border:1px solid #ddd; margin-top:5px;">
                </div>
                <div style="margin-bottom:15px;">
                    <label class="required">Department</label>
                    <select id="regDept" style="width:100%; padding:12px 20px; border-radius:40px; border:1px solid #ddd; margin-top:5px;">
                        <option value="">Select Department</option>
                        <option value="Municipal">Municipal Corporation</option>
                        <option value="Water">Water Board</option>
                        <option value="Electricity">Electricity Board</option>
                        <option value="Gas">Gas Authority</option>
                        <option value="Revenue">Revenue Department</option>
                        <option value="Health">Health Department</option>
                    </select>
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:15px;">
                    <div>
                        <label class="required">Employee ID</label>
                        <input type="text" id="regEmpId" placeholder="EMP001" 
                               style="width:100%; padding:12px 20px; border-radius:40px; border:1px solid #ddd; margin-top:5px;">
                    </div>
                    <div>
                        <label class="required">Designation</label>
                        <input type="text" id="regDesignation" placeholder="Officer" 
                               style="width:100%; padding:12px 20px; border-radius:40px; border:1px solid #ddd; margin-top:5px;">
                    </div>
                </div>
                <div style="margin-bottom:15px;">
                    <label class="required">Password (min 8 chars, 1 uppercase, 1 number, 1 special char)</label>
                    <input type="password" id="regPass" placeholder="********" 
                           style="width:100%; padding:12px 20px; border-radius:40px; border:1px solid #ddd; margin-top:5px;">
                    <small style="color:#666;">Password must contain at least 8 characters, one uppercase, one number, and one special character</small>
                </div>
                <div style="margin-bottom:15px;">
                    <label class="required">Confirm Password</label>
                    <input type="password" id="regConfirm" placeholder="********" 
                           style="width:100%; padding:12px 20px; border-radius:40px; border:1px solid #ddd; margin-top:5px;">
                </div>
                <div style="margin-bottom:15px;">
                    <label style="display:flex; align-items:center; gap:10px;">
                        <input type="checkbox" id="agreeTerms"> 
                        <span>I agree to the <a href="#" style="color:#335765;">Terms of Service</a> and <a href="#" style="color:#335765;">Privacy Policy</a></span>
                    </label>
                </div>
                <div id="regError" class="error-msg" style="color:#b13e2d; margin:10px 0;"></div>
                <button class="btn btn-gold" id="doRegisterBtn" style="width:100%; padding:14px; font-size:1.1rem;">
                    <i class="fas fa-user-plus"></i> Register as Admin
                </button>
            </div>
        `;
        
        document.getElementById('doRegisterBtn').addEventListener('click', () => this.doRegister());
    },

    // Show forgot password form
    showForgot: function() {
        document.getElementById('authForm').innerHTML = `
            <div style="margin-top:20px;">
                <p style="margin-bottom:20px; color:#666;">Enter your registered email address to receive OTP for password reset.</p>
                <div style="margin-bottom:15px;">
                    <label class="required">Registered Email</label>
                    <input type="email" id="forgotEmail" placeholder="admin@nic.in" 
                           style="width:100%; padding:12px 20px; border-radius:40px; border:1px solid #ddd; margin-top:5px;">
                </div>
                <button class="btn" id="sendOtpBtn" style="width:100%; padding:14px; margin-bottom:15px;">
                    <i class="fas fa-paper-plane"></i> Send OTP
                </button>
                <div id="otpSection" style="display:none; margin-top:20px; border-top:1px solid #eee; padding-top:20px;">
                    <div style="margin-bottom:15px;">
                        <label class="required">Enter OTP (6 digits)</label>
                        <div style="display:flex; gap:10px;">
                            <input type="text" id="otpVal" maxlength="6" placeholder="123456" 
                                   style="flex:1; padding:12px 20px; border-radius:40px; border:1px solid #ddd;">
                            <span id="otpTimer" style="align-self:center; color:#335765; font-weight:600;">05:00</span>
                        </div>
                    </div>
                    <div style="margin-bottom:15px;">
                        <label class="required">New Password</label>
                        <input type="password" id="newPass" placeholder="********" 
                               style="width:100%; padding:12px 20px; border-radius:40px; border:1px solid #ddd; margin-top:5px;">
                    </div>
                    <div style="margin-bottom:15px;">
                        <label class="required">Confirm New Password</label>
                        <input type="password" id="newPassConfirm" placeholder="********" 
                               style="width:100%; padding:12px 20px; border-radius:40px; border:1px solid #ddd; margin-top:5px;">
                    </div>
                    <button class="btn-sm btn-gold" id="verifyOtpBtn" style="width:100%; padding:14px;">
                        <i class="fas fa-key"></i> Reset Password
                    </button>
                </div>
                <div style="text-align:center; margin-top:15px;">
                    <a href="#" id="backToLogin" style="color:#335765; text-decoration:none;">
                        <i class="fas fa-arrow-left"></i> Back to Login
                    </a>
                </div>
            </div>
        `;
        
        document.getElementById('sendOtpBtn').addEventListener('click', () => this.sendOtp());
        document.getElementById('verifyOtpBtn').addEventListener('click', () => this.verifyOtpReset());
        document.getElementById('backToLogin').addEventListener('click', (e) => {
            e.preventDefault();
            this.showLogin();
        });
        
        // OTP timer variable
        this.otpTimer = null;
    },

    
    

    // Process registration with API
    // In JansevaAuth object, update the doRegister function:

// In auth.js, update the doLogin function:

// In auth.js, replace the doLogin function with this corrected version:

// Process login with API - REPLACE the existing function at line ~280
// Process login with API
doLogin: async function() {
    const usernameOrEmail = document.getElementById('loginUsername')?.value.trim();
    const password = document.getElementById('loginPass')?.value;
    const rememberMe = document.getElementById('rememberMe')?.checked;
    const err = document.getElementById('loginError');
    const loginBtn = document.getElementById('doLoginBtn');

    if (!usernameOrEmail || !password) {
        err.innerText = 'Both username/email and password are required';
        return;
    }

    // Show loading state
    const originalText = loginBtn.innerHTML;
    loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';
    loginBtn.disabled = true;
    err.innerText = '';

    try {
        console.log('Attempting login with:', usernameOrEmail);
        
        const response = await JansevaAPI.post('auth/login/', {
            username: usernameOrEmail,
            password: password
        });
        
        console.log('Login response:', response);
        
        // Check if login was successful
        if (response && response.success === true) {
            
            // Store user data
            JansevaData.currentUser = response.user;
            JansevaData.loggedIn = true;
            
            // Store in localStorage if remember me is checked
            if (rememberMe) {
                localStorage.setItem('janseva_remember', 'true');
                localStorage.setItem('janseva_username', usernameOrEmail);
            }
            
            // Update UI
            const displayName = response.user.first_name || response.user.username || usernameOrEmail;
            document.getElementById('adminNameDisplay').innerText = displayName;
            
            // Show success message
            this.showAuthMessage('Login successful! Redirecting...', 'success');
            
            // Hide auth container and show app
            setTimeout(() => {
                document.getElementById('authContainer').style.display = 'none';
                document.getElementById('appWrapper').style.display = 'flex';
                
                // Load navigation and dashboard
                JansevaApp.loadNav();
                JansevaDashboard.show();
            }, 1000);
            
        } else {
            // Handle error response
            let errorMsg = 'Invalid credentials';
            
            if (response.errors) {
                if (response.errors.non_field_errors) {
                    errorMsg = response.errors.non_field_errors[0];
                } else if (response.errors.username) {
                    errorMsg = response.errors.username[0];
                } else if (response.errors.password) {
                    errorMsg = response.errors.password[0];
                } else {
                    errorMsg = Object.values(response.errors).flat()[0] || 'Invalid credentials';
                }
            } else if (response.error) {
                errorMsg = response.error;
            } else if (response.message) {
                errorMsg = response.message;
            }
            
            err.innerText = errorMsg;
            loginBtn.innerHTML = originalText;
            loginBtn.disabled = false;
        }
        
    } catch (error) {
        console.error('Login error:', error);
        
        // Try to extract error message
        let errorMsg = 'Login failed. Please try again.';
        
        if (error.message) {
            try {
                const errorData = JSON.parse(error.message);
                if (errorData.errors) {
                    if (errorData.errors.non_field_errors) {
                        errorMsg = errorData.errors.non_field_errors[0];
                    } else {
                        errorMsg = Object.values(errorData.errors).flat()[0] || errorMsg;
                    }
                } else if (errorData.error) {
                    errorMsg = errorData.error;
                } else if (errorData.message) {
                    errorMsg = errorData.message;
                } else {
                    errorMsg = error.message;
                }
            } catch {
                errorMsg = error.message;
            }
        }
        
        err.innerText = errorMsg;
        loginBtn.innerHTML = originalText;
        loginBtn.disabled = false;
    }
},
    // Send OTP for password reset
    sendOtp: async function() {
        const email = document.getElementById('forgotEmail')?.value.trim();
        const sendBtn = document.getElementById('sendOtpBtn');
        
        if (!email) {
            alert('Please enter your email address');
            return;
        }

        if (!JansevaData.utils.validateEmail(email)) {
            alert('Invalid email format');
            return;
        }

        // Show loading state
        const originalText = sendBtn.innerHTML;
        sendBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        sendBtn.disabled = true;

        try {
            // In a real implementation, you would call your API
            // await JansevaAPI.post('auth/forgot-password/', { email: email });
            
            // For demo, simulate API call
            setTimeout(() => {
                document.getElementById('otpSection').style.display = 'block';
                sendBtn.innerHTML = originalText;
                sendBtn.disabled = false;
                
                this.startOtpTimer(300); // 5 minutes timer
                
                // Show message
                this.showAuthMessage('OTP sent to your registered email and mobile', 'info');
                
                // Auto-fill OTP for demo
                document.getElementById('otpVal').value = '123456';
            }, 1500);
            
        } catch (error) {
            alert(error.message || 'Failed to send OTP');
            sendBtn.innerHTML = originalText;
            sendBtn.disabled = false;
        }
    },

    // Verify OTP and reset password
    verifyOtpReset: async function() {
        const otp = document.getElementById('otpVal')?.value;
        const newPass = document.getElementById('newPass')?.value;
        const newPassConfirm = document.getElementById('newPassConfirm')?.value;
        const email = document.getElementById('forgotEmail')?.value.trim();
        const verifyBtn = document.getElementById('verifyOtpBtn');

        if (!otp || otp.length !== 6) {
            alert('Please enter valid 6-digit OTP');
            return;
        }

        if (!newPass || !newPassConfirm) {
            alert('Please enter new password');
            return;
        }

        if (newPass !== newPassConfirm) {
            alert('Passwords do not match');
            return;
        }

        if (!JansevaData.utils.validatePassword(newPass)) {
            alert('Password must be 8+ chars, with 1 uppercase, 1 number, and 1 special character');
            return;
        }

        // Show loading state
        const originalText = verifyBtn.innerHTML;
        verifyBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Resetting...';
        verifyBtn.disabled = true;

        try {
            // In a real implementation, you would call your API
            // await JansevaAPI.post('auth/reset-password/', {
            //     email: email,
            //     otp: otp,
            //     new_password: newPass
            // });
            
            // For demo, simulate API call
            setTimeout(() => {
                this.showAuthMessage('Password reset successful! Please login with your new password.', 'success');
                
                // Clear timer
                if (this.otpTimer) {
                    clearInterval(this.otpTimer);
                }
                
                // Show login after 2 seconds
                setTimeout(() => {
                    this.showLogin();
                }, 2000);
                
            }, 1500);
            
        } catch (error) {
            alert(error.message || 'Failed to reset password');
            verifyBtn.innerHTML = originalText;
            verifyBtn.disabled = false;
        }
    },

    // Start OTP timer
    startOtpTimer: function(duration) {
        const timerDisplay = document.getElementById('otpTimer');
        let timer = duration;
        
        if (this.otpTimer) {
            clearInterval(this.otpTimer);
        }
        
        this.otpTimer = setInterval(() => {
            const minutes = parseInt(timer / 60, 10);
            const seconds = parseInt(timer % 60, 10);
            
            timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            
            if (--timer < 0) {
                clearInterval(this.otpTimer);
                timerDisplay.textContent = 'Expired';
                document.getElementById('verifyOtpBtn').disabled = true;
            }
        }, 1000);
    },

    // Show auth message
    showAuthMessage: function(message, type = 'info') {
        const msgDiv = document.getElementById('authMessage');
        if (msgDiv) {
            msgDiv.innerHTML = message;
            msgDiv.style.color = type === 'success' ? '#2a6230' : (type === 'error' ? '#b13e2d' : '#335765');
            msgDiv.style.backgroundColor = type === 'success' ? '#eaf3e8' : (type === 'error' ? '#fde6e0' : '#e6f0f7');
            msgDiv.style.padding = '10px';
            msgDiv.style.borderRadius = '8px';
        }
    },

    // Logout
    logout: async function() {
        try {
            await JansevaAPI.post('auth/logout/', {});
            
            // Clear user data
            JansevaData.currentUser = null;
            JansevaData.loggedIn = false;
            JansevaData.cachedUsers = [];
            JansevaData.cachedComplaints = [];
            JansevaData.cachedPayments = [];
            JansevaData.cachedDocuments = [];
            
            // Clear remember me
            localStorage.removeItem('janseva_remember');
            
            // Show auth screen
            document.getElementById('appWrapper').style.display = 'none';
            this.showAuth();
            
        } catch (error) {
            console.error('Logout error:', error);
            // Still clear data even if API fails
            JansevaData.currentUser = null;
            JansevaData.loggedIn = false;
            document.getElementById('appWrapper').style.display = 'none';
            this.showAuth();
        }
    },

    // Show admin profile modal
    showAdminProfileModal: function() {
        if (!JansevaData.currentUser) return;
        
        const user = JansevaData.currentUser;
        
        document.getElementById('modalTitle').innerHTML = '<i class="fas fa-user-cog"></i> Admin Profile';
        
        let profileHtml = `
            <div style="display:flex; gap:20px; margin-bottom:20px;">
                <div style="text-align:center;">
                    <div style="width:100px; height:100px; background:#B6D9E9; border-radius:50%; display:flex; align-items:center; justify-content:center;">
                        <i class="fas fa-user-tie" style="font-size:3rem; color:#335765;"></i>
                    </div>
                </div>
                <div style="flex:1;">
                    <h3 style="margin-bottom:5px;">${user.first_name} ${user.last_name}</h3>
                    <p style="color:#666; margin-bottom:10px;"><i class="fas fa-envelope"></i> ${user.email}</p>
                    <p style="color:#666; margin-bottom:10px;"><i class="fas fa-phone"></i> ${user.phone}</p>
                    <p><span class="badge" style="background:#335765; color:white;">Administrator</span></p>
                </div>
            </div>
        `;
        
        // Add admin profile details if available
        if (user.admin_profile) {
            profileHtml += `
                <div style="border-top:1px solid #eee; padding-top:15px;">
                    <h4 style="margin-bottom:10px;">Department Information</h4>
                    <table style="width:100%;">
                        <tr>
                            <td style="padding:8px 0;"><strong>Department:</strong></td>
                            <td>${user.admin_profile.department}</td>
                        </tr>
                        <tr>
                            <td style="padding:8px 0;"><strong>Designation:</strong></td>
                            <td>${user.admin_profile.designation}</td>
                        </tr>
                        <tr>
                            <td style="padding:8px 0;"><strong>Employee ID:</strong></td>
                            <td>${user.admin_profile.employee_id}</td>
                        </tr>
                        <tr>
                            <td style="padding:8px 0;"><strong>2FA Status:</strong></td>
                            <td>
                                ${user.admin_profile.two_factor_enabled ? 
                                    '<span class="badge" style="background:#2a6230; color:white;">Enabled</span>' : 
                                    '<span class="badge-warn">Disabled</span>'}
                            </td>
                        </tr>
                    </table>
                </div>
            `;
        }
        
        profileHtml += `
            <div style="border-top:1px solid #eee; padding-top:15px; margin-top:15px;">
                <h4 style="margin-bottom:10px;">Account Information</h4>
                <table style="width:100%;">
                    <tr>
                        <td style="padding:5px 0;"><strong>Username:</strong></td>
                        <td>${user.username}</td>
                    </tr>
                    <tr>
                        <td style="padding:5px 0;"><strong>Member Since:</strong></td>
                        <td>${JansevaData.utils.formatDate(user.date_joined)}</td>
                    </tr>
                    <tr>
                        <td style="padding:5px 0;"><strong>Last Login:</strong></td>
                        <td>${user.last_login ? JansevaData.utils.formatDateTime(user.last_login) : 'N/A'}</td>
                    </tr>
                </table>
            </div>
        `;
        
        document.getElementById('modalBody').innerHTML = profileHtml;
        
        document.getElementById('modalActions').innerHTML = `
            <button class="btn-sm" onclick="JansevaAuth.showChangePasswordModal()">
                <i class="fas fa-key"></i> Change Password
            </button>
            <button class="btn-sm" onclick="JansevaAuth.toggle2FA()">
                <i class="fas fa-shield-alt"></i> ${user.admin_profile?.two_factor_enabled ? 'Disable' : 'Enable'} 2FA
            </button>
            <button class="btn-sm btn-gold" onclick="JansevaUtils.closeModal()">
                <i class="fas fa-times"></i> Close
            </button>
        `;
        
        document.getElementById('genericModal').style.display = 'flex';
    },

    // Show change password modal
    showChangePasswordModal: function() {
        document.getElementById('modalTitle').innerHTML = '<i class="fas fa-key"></i> Change Password';
        
        document.getElementById('modalBody').innerHTML = `
            <div style="margin-top:10px;">
                <div style="margin-bottom:15px;">
                    <label class="required">Current Password</label>
                    <input type="password" id="currentPass" placeholder="Enter current password" 
                           style="width:100%; padding:12px 20px; border-radius:40px; border:1px solid #ddd; margin-top:5px;">
                </div>
                <div style="margin-bottom:15px;">
                    <label class="required">New Password</label>
                    <input type="password" id="newPassword" placeholder="Enter new password" 
                           style="width:100%; padding:12px 20px; border-radius:40px; border:1px solid #ddd; margin-top:5px;">
                    <small style="color:#666;">Password must be 8+ chars with uppercase, number, and special character</small>
                </div>
                <div style="margin-bottom:15px;">
                    <label class="required">Confirm New Password</label>
                    <input type="password" id="confirmNewPassword" placeholder="Confirm new password" 
                           style="width:100%; padding:12px 20px; border-radius:40px; border:1px solid #ddd; margin-top:5px;">
                </div>
                <div id="passwordError" class="error-msg" style="color:#b13e2d;"></div>
            </div>
        `;
        
        document.getElementById('modalActions').innerHTML = `
            <button class="btn-sm" onclick="JansevaUtils.closeModal()">Cancel</button>
            <button class="btn-sm btn-gold" onclick="JansevaAuth.changePassword()">Update Password</button>
        `;
    },

    // Change password
    changePassword: async function() {
        const currentPass = document.getElementById('currentPass')?.value;
        const newPass = document.getElementById('newPassword')?.value;
        const confirmPass = document.getElementById('confirmNewPassword')?.value;
        const errorDiv = document.getElementById('passwordError');

        if (!currentPass || !newPass || !confirmPass) {
            errorDiv.innerText = 'All fields are required';
            return;
        }

        if (newPass !== confirmPass) {
            errorDiv.innerText = 'New passwords do not match';
            return;
        }

        if (!JansevaData.utils.validatePassword(newPass)) {
            errorDiv.innerText = 'Password must be 8+ chars with uppercase, number, and special character';
            return;
        }

        try {
            await JansevaAPI.post('auth/change-password/', {
                current_password: currentPass,
                new_password: newPass
            });
            
            alert('Password changed successfully');
            JansevaUtils.closeModal();
            
        } catch (error) {
            errorDiv.innerText = error.message || 'Failed to change password';
        }
    },

    // Toggle 2FA
    toggle2FA: async function() {
        if (!JansevaData.currentUser?.admin_profile) return;
        
        const currentStatus = JansevaData.currentUser.admin_profile.two_factor_enabled;
        
        try {
            await JansevaAPI.post('auth/toggle-2fa/', {
                enable: !currentStatus
            });
            
            JansevaData.currentUser.admin_profile.two_factor_enabled = !currentStatus;
            alert(`2FA ${!currentStatus ? 'enabled' : 'disabled'} successfully`);
            
            // Refresh profile modal
            this.showAdminProfileModal();
            
        } catch (error) {
            alert(error.message || `Failed to ${!currentStatus ? 'enable' : 'disable'} 2FA`);
        }
    },

    // Check session on page load
    checkSession: async function() {
        const initialized = await JansevaData.initialize();
        
        if (initialized) {
            document.getElementById('authContainer').style.display = 'none';
            document.getElementById('appWrapper').style.display = 'flex';
            document.getElementById('adminNameDisplay').innerText = 
                JansevaData.currentUser.first_name || JansevaData.currentUser.username;
            JansevaApp.loadNav();
            JansevaDashboard.show();
        } else {
            // Check if remember me was set
            const remember = localStorage.getItem('janseva_remember');
            if (remember) {
                // Try to auto-login? For security, better to show login form
                this.showAuth();
            } else {
                this.showAuth();
            }
        }
    }
};

// Initialize session check when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Small delay to ensure all scripts are loaded
    setTimeout(() => {
        JansevaAuth.checkSession();
    }, 100);
});


