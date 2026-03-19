// API Configuration
const JansevaConfig = {
    API_BASE_URL: '',  // Empty for same origin
    API_TIMEOUT: 30000,
    
    getApiUrl: function(endpoint) {
        // Remove leading slash if present
        endpoint = endpoint.startsWith('/') ? endpoint.substring(1) : endpoint;
        return this.API_BASE_URL + '/api/' + endpoint;
    }
};

// API Service
const JansevaAPI = {
    // Helper for making API calls
    // In config.js, replace the request method (around line 20)
async request(endpoint, options = {}) {
    const url = JansevaConfig.getApiUrl(endpoint);
    
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': this.getCookie('csrftoken')
        },
        credentials: 'include'
    };
    
    const fetchOptions = { ...defaultOptions, ...options };
    
    try {
        console.log(`Making ${options.method || 'GET'} request to:`, url);
        if (options.body) {
            console.log('Request data:', options.body);
        }
        
        const response = await fetch(url, fetchOptions);
        
        let data;
        const contentType = response.headers.get('content-type');
        
        // Try to parse response
        try {
            data = await response.json();
        } catch {
            const text = await response.text();
            try {
                data = JSON.parse(text);
            } catch {
                data = { message: text, detail: text };
            }
        }
        
        console.log('Response:', response.status, data);
        
        if (!response.ok) {
            // Create a meaningful error
            const error = new Error();
            error.response = data;
            
            if (data.errors) {
                error.message = JSON.stringify(data);
            } else if (data.error) {
                error.message = data.error;
            } else if (data.detail) {
                error.message = data.detail;
            } else if (data.message) {
                error.message = data.message;
            } else if (typeof data === 'object' && Object.keys(data).length) {
                // Extract first error message
                const firstKey = Object.keys(data)[0];
                if (Array.isArray(data[firstKey])) {
                    error.message = data[firstKey][0];
                } else {
                    error.message = data[firstKey] || JSON.stringify(data);
                }
            } else {
                error.message = 'API request failed';
            }
            
            throw error;
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
},
    
    // Get CSRF token from cookies
    getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.substring(0, name.length + 1) === (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    },
    
    // GET request
    get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    },
    
    // POST request
    post(endpoint, data) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },
    
    // PUT request
    put(endpoint, data) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },
    
    // PATCH request
    patch(endpoint, data) {
        return this.request(endpoint, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    },
    
    // DELETE request
    delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    },
    
    // File upload (special handling for FormData)
    async uploadFile(endpoint, formData) {
        const url = JansevaConfig.getApiUrl(endpoint);
        
        console.log('Uploading file to:', url);
        
        const response = await fetch(url, {
            method: 'POST',
            body: formData,
            credentials: 'include',
            headers: {
                'X-CSRFToken': this.getCookie('csrftoken')
                // Don't set Content-Type - browser will set it with boundary
            }
        });
        
        let data;
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            data = await response.json();
        } else {
            const text = await response.text();
            try {
                data = JSON.parse(text);
            } catch {
                data = { error: text };
            }
        }
        
        console.log('Upload response:', response.status, data);
        
        if (!response.ok) {
            if (data.errors) {
                throw new Error(JSON.stringify(data));
            } else if (data.error) {
                throw new Error(data.error);
            } else {
                throw new Error(data.detail || 'Upload failed');
            }
        }
        
        return data;
    }
};