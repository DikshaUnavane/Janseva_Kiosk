// Data Module - Updated to use API with full data structure
const JansevaData = {
    // Language translations
    langData: {
        en: { 
            dashboard: "Dashboard", 
            users: "User Management", 
            kyc: "KYC Verification", 
            complaints: "Complaints", 
            payments: "Payments", 
            slots: "Slot Booking", 
            certificates: "Certificates", 
            docs: "Document Verify", 
            analytics: "Analytics", 
            system: "System Settings", 
            search: "Search..." 
        },
        hi: { 
            dashboard: "डैशबोर्ड", 
            users: "उपयोगकर्ता प्रबंधन", 
            kyc: "KYC सत्यापन", 
            complaints: "शिकायतें", 
            payments: "भुगतान", 
            slots: "स्लॉट बुकिंग", 
            certificates: "प्रमाण पत्र", 
            docs: "दस्तावेज़ सत्यापन", 
            analytics: "एनालिटिक्स", 
            system: "सिस्टम सेटिंग", 
            search: "खोजें..." 
        },
        mr: { 
            dashboard: "डॅशबोर्ड", 
            users: "वापरकर्ता व्यवस्थापन", 
            kyc: "KYC पडताळणी", 
            complaints: "तक्रारी", 
            payments: "देयके", 
            slots: "स्लॉट बुकिंग", 
            certificates: "प्रमाणपत्रे", 
            docs: "दस्तऐवज पडताळणी", 
            analytics: "विश्लेषण", 
            system: "प्रणाली सेटिंग", 
            search: "शोधा..." 
        },
        gu: { 
            dashboard: "ડેશબોર્ડ", 
            users: "વપરાશકર્તા વ્યવસ્થાપન", 
            kyc: "KYC ચકાસણી", 
            complaints: "ફરિયાદો", 
            payments: "ચૂકવણી", 
            slots: "સ્લોટ બુકિંગ", 
            certificates: "પ્રમાણપત્રો", 
            docs: "દસ્તાવેજ ચકાસણી", 
            analytics: "એનાલિટિક્સ", 
            system: "સિસ્ટમ સેટિંગ", 
            search: "શોધો..." 
        },
        te: { 
            dashboard: "డాష్‌బోర్డ్", 
            users: "వినియోగదారుల నిర్వహణ", 
            kyc: "KYC ధృవీకరణ", 
            complaints: "ఫిర్యాదులు", 
            payments: "చెల్లింపులు", 
            slots: "స్లాట్ బుకింగ్", 
            certificates: "సర్టిఫికెట్లు", 
            docs: "పత్రాల ధృవీకరణ", 
            analytics: "విశ్లేషణ", 
            system: "సిస్టమ్ సెట్టింగ్", 
            search: "వెతకండి..." 
        }
    },

    // Current language
    currentLang: 'en',

    // State
    currentUser: null,
    loggedIn: false,
    
    // Cache for data
    cachedUsers: [],
    cachedComplaints: [],
    cachedPayments: [],
    cachedDocuments: [],
    cachedStats: null,
    
    // Initialize from API
    async initialize() {
        try {
            const userData = await JansevaAPI.get('auth/me/');
            this.currentUser = userData;
            this.loggedIn = true;
            
            // Load initial data
            await this.refreshDashboardData();
            return true;
        } catch (error) {
            console.log('Not authenticated:', error);
            this.currentUser = null;
            this.loggedIn = false;
            return false;
        }
    },
    
    // Refresh dashboard data
    async refreshDashboardData() {
        try {
            this.cachedStats = await JansevaAPI.get('dashboard/stats/');
        } catch (error) {
            console.error('Failed to load dashboard stats:', error);
        }
    },
    
    // Load users from API
    async loadUsers(params = {}) {
        try {
            const queryString = new URLSearchParams(params).toString();
            const url = queryString ? `users/?${queryString}` : 'users/';
            this.cachedUsers = await JansevaAPI.get(url);
            return this.cachedUsers;
        } catch (error) {
            console.error('Failed to load users:', error);
            return [];
        }
    },
    
    // Load complaints from API
    async loadComplaints(params = {}) {
        try {
            const queryString = new URLSearchParams(params).toString();
            const url = queryString ? `complaints/?${queryString}` : 'complaints/';
            this.cachedComplaints = await JansevaAPI.get(url);
            return this.cachedComplaints;
        } catch (error) {
            console.error('Failed to load complaints:', error);
            return [];
        }
    },
    
    // Load payments from API
    async loadPayments(params = {}) {
        try {
            const queryString = new URLSearchParams(params).toString();
            const url = queryString ? `payments/?${queryString}` : 'payments/';
            this.cachedPayments = await JansevaAPI.get(url);
            return this.cachedPayments;
        } catch (error) {
            console.error('Failed to load payments:', error);
            return [];
        }
    },
    
    // Load documents from API
    async loadDocuments(params = {}) {
        try {
            const queryString = new URLSearchParams(params).toString();
            const url = queryString ? `documents/?${queryString}` : 'documents/';
            this.cachedDocuments = await JansevaAPI.get(url);
            return this.cachedDocuments;
        } catch (error) {
            console.error('Failed to load documents:', error);
            return [];
        }
    },
    
    // Get chart data
    async getChartData() {
        try {
            return await JansevaAPI.get('dashboard/charts/');
        } catch (error) {
            console.error('Failed to load chart data:', error);
            return null;
        }
    },

    // Sample/Default data for fallback (when API is not available)
    defaultUsers: [
        { 
            id: 'C001', 
            name: 'Ramesh Kumar', 
            aadhaar: '1234-5678-1212', 
            kyc: 'Verified', 
            mobile: '9876543210', 
            email: 'ramesh@nic.in', 
            address: 'Sector 17, Noida', 
            docs: ['aadhaar.png', 'pan.png', 'voter.jpg', 'property.jpg', 'noc.jpg', 'electricity.jpg', 'water.jpg', 'gas.jpg', 'passport.jpg', 'face.jpg', 'address.jpg'], 
            face: 'face1.jpg', 
            bills: { electricity: 3, water: 2, gas: 1 }, 
            blocked: false, 
            dueAmount: 0,
            documents: [
                { name: 'Aadhaar Card', file: 'aadhaar_c001.pdf', status: 'Verified', uploadedDate: '2026-01-15' },
                { name: 'PAN Card', file: 'pan_c001.pdf', status: 'Verified', uploadedDate: '2026-01-15' },
                { name: 'Voter ID', file: 'voter_c001.pdf', status: 'Verified', uploadedDate: '2026-01-16' },
                { name: 'Property Tax', file: 'property_c001.pdf', status: 'Verified', uploadedDate: '2026-01-20' }
            ]
        },
        { 
            id: 'C002', 
            name: 'Sunita Devi', 
            aadhaar: '2345-6789-3412', 
            kyc: 'Pending', 
            mobile: '9876543222', 
            email: 'sunita@kiosk.com', 
            address: 'Gandhi Nagar, Delhi', 
            docs: ['aadhaar.png', 'electricity.jpg', 'pan.jpg', 'voter.jpg', 'property.jpg', 'noc.jpg', 'water.jpg', 'gas.jpg', 'passport.jpg', 'face.jpg'], 
            face: 'face2.jpg', 
            bills: { electricity: 4, water: 4, gas: 4 }, 
            blocked: false, 
            dueAmount: 1250,
            documents: [
                { name: 'Aadhaar Card', file: 'aadhaar_c002.pdf', status: 'Pending', uploadedDate: '2026-02-10' },
                { name: 'PAN Card', file: 'pan_c002.pdf', status: 'Pending', uploadedDate: '2026-02-10' },
                { name: 'Income Certificate', file: 'income_c002.pdf', status: 'Pending', uploadedDate: '2026-02-11' }
            ]
        },
        { 
            id: 'C003', 
            name: 'Amit Singh', 
            aadhaar: '3456-7890-5612', 
            kyc: 'Rejected', 
            mobile: '9876543233', 
            email: 'amit@test.com', 
            address: 'Indira Colony, Ghaziabad', 
            docs: ['aadhaar.png', 'light.jpg', 'income.jpg', 'pan.jpg', 'voter.jpg', 'property.jpg', 'noc.jpg', 'electricity.jpg', 'water.jpg', 'gas.jpg', 'passport.jpg', 'face.jpg', 'address.jpg'], 
            face: 'face3.jpg', 
            bills: { electricity: 5, water: 6, gas: 5 }, 
            blocked: true,
            dueAmount: 3200,
            documents: [
                { name: 'Aadhaar Card', file: 'aadhaar_c003.pdf', status: 'Rejected', uploadedDate: '2026-01-05', remarks: 'Document unclear' },
                { name: 'PAN Card', file: 'pan_c003.pdf', status: 'Rejected', uploadedDate: '2026-01-05', remarks: 'Name mismatch' }
            ]
        },
        { 
            id: 'C004', 
            name: 'Priya Mehta', 
            aadhaar: '4567-8901-9012', 
            kyc: 'Pending', 
            mobile: '9876549888', 
            email: 'priya@kiosk.com', 
            address: 'Lake View, Mumbai', 
            docs: ['aadhaar.png', 'driving.jpg', 'property.jpg', 'noc.jpg', 'electricity.jpg', 'water.jpg', 'gas.jpg', 'passport.jpg', 'face.jpg', 'address.jpg', 'voter.jpg'], 
            face: 'face4.jpg', 
            bills: { electricity: 1, water: 1, gas: 1 }, 
            blocked: false, 
            dueAmount: 0,
            documents: [
                { name: 'Aadhaar Card', file: 'aadhaar_c004.pdf', status: 'Verified', uploadedDate: '2026-02-20' },
                { name: 'Driving License', file: 'driving_c004.pdf', status: 'Verified', uploadedDate: '2026-02-20' },
                { name: 'Property Papers', file: 'property_c004.pdf', status: 'Pending', uploadedDate: '2026-02-21' }
            ]
        },
        { 
            id: 'C005', 
            name: 'Vikram Rathore', 
            aadhaar: '5678-9012-3456', 
            kyc: 'Verified', 
            mobile: '9988776655', 
            email: 'vikram@email.com', 
            address: 'Civil Lines, Jaipur', 
            docs: ['aadhaar.png', 'pan.png', 'voter.jpg'], 
            face: 'face5.jpg', 
            bills: { electricity: 0, water: 0, gas: 0 }, 
            blocked: false, 
            dueAmount: 0,
            documents: [
                { name: 'Aadhaar Card', file: 'aadhaar_c005.pdf', status: 'Verified', uploadedDate: '2026-02-01' },
                { name: 'PAN Card', file: 'pan_c005.pdf', status: 'Verified', uploadedDate: '2026-02-01' },
                { name: 'Voter ID', file: 'voter_c005.pdf', status: 'Verified', uploadedDate: '2026-02-02' }
            ]
        },
        { 
            id: 'C006', 
            name: 'Meena Kumari', 
            aadhaar: '6789-0123-4567', 
            kyc: 'Pending', 
            mobile: '9876512345', 
            email: 'meena@email.com', 
            address: 'Sadar Bazaar, Agra', 
            docs: ['aadhaar.png', 'ration.jpg', 'electricity.jpg'], 
            face: 'face6.jpg', 
            bills: { electricity: 2, water: 3, gas: 2 }, 
            blocked: false, 
            dueAmount: 450,
            documents: [
                { name: 'Aadhaar Card', file: 'aadhaar_c006.pdf', status: 'Pending', uploadedDate: '2026-02-25' },
                { name: 'Ration Card', file: 'ration_c006.pdf', status: 'Pending', uploadedDate: '2026-02-25' },
                { name: 'Electricity Bill', file: 'electricity_c006.pdf', status: 'Pending', uploadedDate: '2026-02-26' }
            ]
        },
        { 
            id: 'C007', 
            name: 'Dharmendra Yadav', 
            aadhaar: '7890-1234-5678', 
            kyc: 'Rejected', 
            mobile: '9876598765', 
            email: 'dharmendra@email.com', 
            address: 'Railway Colony, Lucknow', 
            docs: ['aadhaar.png', 'pan.png'], 
            face: 'face7.jpg', 
            bills: { electricity: 6, water: 7, gas: 6 }, 
            blocked: true,
            dueAmount: 5600,
            documents: [
                { name: 'Aadhaar Card', file: 'aadhaar_c007.pdf', status: 'Rejected', uploadedDate: '2026-01-20', remarks: 'Fake document suspected' },
                { name: 'PAN Card', file: 'pan_c007.pdf', status: 'Rejected', uploadedDate: '2026-01-20', remarks: 'Invalid details' }
            ]
        },
        { 
            id: 'C008', 
            name: 'Kavita Sharma', 
            aadhaar: '8901-2345-6789', 
            kyc: 'Verified', 
            mobile: '9988664433', 
            email: 'kavita@email.com', 
            address: 'Model Town, Ludhiana', 
            docs: ['aadhaar.png', 'pan.png', 'passport.jpg', 'voter.jpg'], 
            face: 'face8.jpg', 
            bills: { electricity: 1, water: 1, gas: 1 }, 
            blocked: false, 
            dueAmount: 0,
            documents: [
                { name: 'Aadhaar Card', file: 'aadhaar_c008.pdf', status: 'Verified', uploadedDate: '2026-01-10' },
                { name: 'PAN Card', file: 'pan_c008.pdf', status: 'Verified', uploadedDate: '2026-01-10' },
                { name: 'Passport', file: 'passport_c008.pdf', status: 'Verified', uploadedDate: '2026-01-12' },
                { name: 'Voter ID', file: 'voter_c008.pdf', status: 'Verified', uploadedDate: '2026-01-12' }
            ]
        },
        { 
            id: 'C009', 
            name: 'Suresh Raina', 
            aadhaar: '9012-3456-7890', 
            kyc: 'Pending', 
            mobile: '9876523456', 
            email: 'suresh@email.com', 
            address: 'Green Park, Kanpur', 
            docs: ['aadhaar.png', 'electricity.jpg', 'water.jpg'], 
            face: 'face9.jpg', 
            bills: { electricity: 3, water: 2, gas: 0 }, 
            blocked: true,
            dueAmount: 2100,
            documents: [
                { name: 'Aadhaar Card', file: 'aadhaar_c009.pdf', status: 'Pending', uploadedDate: '2026-02-28' },
                { name: 'Electricity Bill', file: 'electricity_c009.pdf', status: 'Pending', uploadedDate: '2026-02-28' },
                { name: 'Water Bill', file: 'water_c009.pdf', status: 'Pending', uploadedDate: '2026-02-28' }
            ]
        },
        { 
            id: 'C010', 
            name: 'Anjali Gupta', 
            aadhaar: '0123-4567-8901', 
            kyc: 'Verified', 
            mobile: '9988771122', 
            email: 'anjali@email.com', 
            address: 'Defence Colony, Indore', 
            docs: ['aadhaar.png', 'pan.png', 'driving.jpg', 'property.jpg'], 
            face: 'face10.jpg', 
            bills: { electricity: 0, water: 0, gas: 0 }, 
            blocked: false, 
            dueAmount: 0,
            documents: [
                { name: 'Aadhaar Card', file: 'aadhaar_c010.pdf', status: 'Verified', uploadedDate: '2026-01-25' },
                { name: 'PAN Card', file: 'pan_c010.pdf', status: 'Verified', uploadedDate: '2026-01-25' },
                { name: 'Driving License', file: 'driving_c010.pdf', status: 'Verified', uploadedDate: '2026-01-26' },
                { name: 'Property Papers', file: 'property_c010.pdf', status: 'Verified', uploadedDate: '2026-01-27' }
            ]
        }
    ],

    // Default complaints for fallback
    defaultComplaints: [
        { id: 'CMP001', category: 'Water Leakage', priority: 'High', area: 'Zone 4', status: 'Pending' },
        { id: 'CMP002', category: 'Electricity Fault', priority: 'Medium', area: 'Zone 2', status: 'In Progress' },
        { id: 'CMP003', category: 'Gas Issue', priority: 'Low', area: 'Zone 1', status: 'Resolved' },
        { id: 'CMP004', category: 'Municipal Waste', priority: 'High', area: 'Zone 3', status: 'Pending' },
        { id: 'CMP005', category: 'Road Damage', priority: 'High', area: 'Zone 5', status: 'Pending' },
        { id: 'CMP006', category: 'Sewage Problem', priority: 'Medium', area: 'Zone 2', status: 'In Progress' }
    ],

    // Default payments for fallback
    defaultPayments: [
        { billId: 'B001', consumer: 'C001', name: 'Ramesh Kumar', mode: 'UPI', amount: '₹850', status: 'Success' },
        { billId: 'B002', consumer: 'C002', name: 'Sunita Devi', mode: 'Card', amount: '₹1250', status: 'Failed' },
        { billId: 'B003', consumer: 'C003', name: 'Amit Singh', mode: 'Net Banking', amount: '₹980', status: 'Success' },
        { billId: 'B004', consumer: 'C004', name: 'Priya Mehta', mode: 'Cash', amount: '₹450', status: 'Pending' },
        { billId: 'B005', consumer: 'C005', name: 'Vikram Rathore', mode: 'UPI', amount: '₹2200', status: 'Success' },
        { billId: 'B006', consumer: 'C006', name: 'Meena Kumari', mode: 'Card', amount: '₹780', status: 'Success' },
        { billId: 'B007', consumer: 'C007', name: 'Dharmendra Yadav', mode: 'Cash', amount: '₹5600', status: 'Failed' },
        { billId: 'B008', consumer: 'C008', name: 'Kavita Sharma', mode: 'Net Banking', amount: '₹1250', status: 'Success' },
        { billId: 'B009', consumer: 'C009', name: 'Suresh Raina', mode: 'UPI', amount: '₹2100', status: 'Pending' },
        { billId: 'B010', consumer: 'C010', name: 'Anjali Gupta', mode: 'Card', amount: '₹3400', status: 'Success' }
    ],

    // Get users (with API fallback to default)
    get users() {
        return this.cachedUsers.length ? this.cachedUsers : this.defaultUsers;
    },

    // Get complaints (with API fallback to default)
    get complaints() {
        return this.cachedComplaints.length ? this.cachedComplaints : this.defaultComplaints;
    },

    // Get payments (with API fallback to default)
    get payments() {
        return this.cachedPayments.length ? this.cachedPayments : this.defaultPayments;
    },

    // Validation utilities
    utils: {
        validateEmail: function(email) {
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        },
        validateMobile: function(mob) {
            return /^\d{10}$/.test(mob);
        },
        validatePassword: function(pass) {
            return pass.length >= 8 && /[A-Z]/.test(pass) && /[0-9]/.test(pass);
        },
        validateAadhaar: function(aadhaar) {
            return /^\d{12}$/.test(aadhaar);
        },
        validatePincode: function(pincode) {
            return /^\d{6}$/.test(pincode);
        },
        formatCurrency: function(amount) {
            return '₹' + parseFloat(amount).toLocaleString('en-IN');
        },
        formatDate: function(dateString) {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-IN');
        },
        formatDateTime: function(dateString) {
            const date = new Date(dateString);
            return date.toLocaleString('en-IN');
        }
    },

    // Helper methods
    // Make sure getUserById works correctly
getUserById: function(id) {
    // Search in cached users
    let user = this.cachedUsers.find(u => u.id === id);
    
    // If not found, search in default users
    if (!user) {
        user = this.defaultUsers.find(u => u.id === id);
    }
    
    // If still not found, try to match by string comparison
    if (!user) {
        user = this.cachedUsers.find(u => String(u.id) === String(id)) ||
               this.defaultUsers.find(u => String(u.id) === String(id));
    }
    
    return user;
},

    getUserByAadhaar: function(aadhaar) {
        return this.users.find(u => u.aadhaar === aadhaar);
    },

    getComplaintById: function(id) {
        return this.complaints.find(c => c.id === id);
    },

    getPaymentById: function(id) {
        return this.payments.find(p => p.billId === id);
    },

    getPendingKYC: function() {
        return this.users.filter(u => u.kyc === 'Pending');
    },

    getBlockedUsers: function() {
        return this.users.filter(u => u.blocked);
    },

    getDefaulters: function() {
        return this.users.filter(u => u.dueAmount > 0);
    },

    // Statistics methods
    getStats: function() {
        if (this.cachedStats) {
            return this.cachedStats;
        }
        
        // Calculate from default data
        const users = this.defaultUsers;
        const complaints = this.defaultComplaints;
        const payments = this.defaultPayments;
        
        return {
            users: {
                total: users.length,
                active: users.filter(u => !u.blocked).length,
                blocked: users.filter(u => u.blocked).length,
            },
            kyc: {
                pending: users.filter(u => u.kyc === 'Pending').length,
                verified: users.filter(u => u.kyc === 'Verified').length,
                rejected: users.filter(u => u.kyc === 'Rejected').length,
            },
            complaints: {
                total: complaints.length,
                pending: complaints.filter(c => c.status === 'Pending').length,
                in_progress: complaints.filter(c => c.status === 'In Progress').length,
                resolved: complaints.filter(c => c.status === 'Resolved').length,
                high_priority: complaints.filter(c => c.priority === 'High').length,
            },
            payments: {
                today: 124000, // Sample value
                today_count: 12, // Sample value
                total: 1830000, // Sample value
            },
            documents: {
                total: 35, // Sample value
                pending: 12, // Sample value
                verified: 18, // Sample value
                rejected: 5, // Sample value
            }
        };
    },

    // Chart data methods
    getChartData: function() {
        return {
            daily_transactions: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
                data: [65, 78, 92, 108, 135, 120]
            },
            service_usage: {
                labels: ['Water', 'Electricity', 'Gas', 'Certificate'],
                data: [45, 30, 15, 10]
            },
            complaint_categories: {
                labels: ['Water', 'Electricity', 'Municipal'],
                data: [22, 17, 8]
            }
        };
    },

    // Update user KYC status
    updateUserKYC: function(userId, status) {
        const user = this.getUserById(userId);
        if (user) {
            user.kyc = status;
            return true;
        }
        return false;
    },

    // Toggle user block status
    toggleUserBlock: function(userId) {
        const user = this.getUserById(userId);
        if (user) {
            user.blocked = !user.blocked;
            return user.blocked;
        }
        return null;
    },

    // Add new complaint
    addComplaint: function(complaint) {
        const newId = 'CMP' + String(this.complaints.length + 1).padStart(3, '0');
        const newComplaint = {
            id: newId,
            ...complaint,
            status: 'Pending'
        };
        this.defaultComplaints.push(newComplaint);
        return newComplaint;
    },

    // Update complaint status
    updateComplaintStatus: function(complaintId, status) {
        const complaint = this.getComplaintById(complaintId);
        if (complaint) {
            complaint.status = status;
            return true;
        }
        return false;
    },

    // Add payment
    addPayment: function(payment) {
        const newId = 'B' + String(this.payments.length + 1).padStart(3, '0');
        const newPayment = {
            billId: newId,
            ...payment
        };
        this.defaultPayments.push(newPayment);
        return newPayment;
    },

    // Update payment status
    updatePaymentStatus: function(billId, status) {
        const payment = this.getPaymentById(billId);
        if (payment) {
            payment.status = status;
            return true;
        }
        return false;
    }
};

// Calculate auto defaulter status for users with unpaid bills > 3 months
JansevaData.defaultUsers = JansevaData.defaultUsers.map(u => {
    const unpaid = Object.values(u.bills).filter(v => v >= 3).length;
    u.autoDefaulter = unpaid > 0;
    return u;
});

// Also update cachedUsers if empty
if (JansevaData.cachedUsers.length === 0) {
    JansevaData.cachedUsers = JansevaData.defaultUsers;
}