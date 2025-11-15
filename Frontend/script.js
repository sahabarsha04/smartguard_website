    // API Configuration
    //const API_BASE = 'http://localhost:5000';

    const API_BASE = 'http://localhost:5000/api';
    
    // Global Variables
    let currentUser = null;
    let datasets = [];
    let selectedDatasetId = '';
    let selectedFiles = [];

    // DOM Elements
    const headerLoginBtn = document.getElementById('headerLoginBtn');
    const headerRegisterBtn = document.getElementById('headerRegisterBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const authTabs = document.querySelectorAll('.auth-tab');
    const authForms = document.querySelectorAll('.auth-form');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const forgotForm = document.getElementById('forgotForm');
    const forgotPassword = document.getElementById('forgotPassword');
    const backToLogin = document.getElementById('backToLogin');
    const authSection = document.getElementById('auth');
    const dashboard = document.getElementById('dashboard');
    const heroSection = document.querySelector('.hero');
    const aboutSection = document.querySelector('.about');
    const updateProfileBtn = document.getElementById('updateProfileBtn');
    const createDatasetBtn = document.getElementById('createDatasetBtn');
    const uploadImagesBtn = document.getElementById('uploadImagesBtn');
    const navLinks = document.querySelectorAll('.nav-link');
    const footerLinks = document.querySelectorAll('.footer-link');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const uploadArea = document.getElementById('uploadArea');
    const imageUpload = document.getElementById('imageUpload');
    const datasetSelect = document.getElementById('datasetSelect');
    const datasetsList = document.getElementById('datasetsList');
    const unauthorizedImages = document.getElementById('unauthorizedImages');
    const unauthorizedCount = document.getElementById('unauthorizedCount');
    const profileName = document.getElementById('profileName');
    const profileEmail = document.getElementById('profileEmail');
    const profileImage = document.getElementById('profileImage');
    const userName = document.getElementById('userName');
    const updateName = document.getElementById('updateName');
    const updateEmail = document.getElementById('updateEmail');
    const datasetName = document.getElementById('datasetName');
    const datasetDesc = document.getElementById('datasetDesc');

    // API Functions
    async function apiRequest(url, options = {}) {
        const token = localStorage.getItem('token');
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        try {
            const response = await fetch(`${API_BASE}${url}`, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'API request failed');
            }

            return data;
        } catch (error) {
            throw error;
        }
    }

    // Auth Functions
    async function registerUser(userData) {
        return await apiRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    }

    async function loginUser(credentials) {
        return await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials)
        });
    }

    async function getCurrentUser() {
        try {
            return await apiRequest('/auth/me');
        } catch (error) {
            localStorage.removeItem('token');
            return null;
        }
    }

    // User Functions
    async function updateUserProfile(profileData) {
        return await apiRequest('/users/profile', {
            method: 'PUT',
            body: JSON.stringify(profileData)
        });
    }

    // Dataset Functions
    async function createDataset(datasetData) {
        return await apiRequest('/datasets', {
            method: 'POST',
            body: JSON.stringify(datasetData)
        });
    }

    async function getDatasets() {
        return await apiRequest('/datasets');
    }

    async function uploadDatasetImages(datasetId, formData) {
        const token = localStorage.getItem('token');
        
        const response = await fetch(`${API_BASE}/datasets/${datasetId}/images`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Upload failed');
        }

        return data;
    }

    async function getUnauthorizedImages() {
        return await apiRequest('/datasets/unauthorized/images');
    }

    async function deleteUnauthorizedImage(filename) {
        return await apiRequest(`/datasets/unauthorized/images/${filename}`, {
            method: 'DELETE'
        });
    }

    // UI Functions
    function showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;

        // Add styles if not already added
        if (!document.querySelector('#notification-styles')) {
            const styles = document.createElement('style');
            styles.id = 'notification-styles';
            styles.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: white;
                    padding: 15px 20px;
                    border-radius: 8px;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                    border-left: 4px solid #1a73e8;
                    z-index: 1000;
                    max-width: 400px;
                    animation: slideInRight 0.3s ease;
                }
                .notification-success { border-left-color: #34a853; }
                .notification-error { border-left-color: #ea4335; }
                .notification-warning { border-left-color: #f9ab00; }
                .notification-content {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                .notification-close {
                    background: none;
                    border: none;
                    cursor: pointer;
                    padding: 5px;
                    margin-left: 10px;
                }
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(styles);
        }

        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    function showAuthForm(formType) {
        authSection.style.display = 'block';
        heroSection.style.display = 'none';
        aboutSection.style.display = 'none';
        dashboard.style.display = 'none';
        
        authTabs.forEach(tab => {
            tab.classList.remove('active');
            if (tab.getAttribute('data-tab') === formType) {
                tab.classList.add('active');
            }
        });
        
        authForms.forEach(form => {
            form.classList.remove('active');
            if (form.id === `${formType}Form`) {
                form.classList.add('active');
            }
        });
        
        window.scrollTo({
            top: authSection.offsetTop - 80,
            behavior: 'smooth'
        });
    }

    function showMainSection(sectionId) {
        authSection.style.display = 'none';
        dashboard.style.display = 'none';
        heroSection.style.display = 'block';
        aboutSection.style.display = 'block';
        
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            window.scrollTo({
                top: targetSection.offsetTop - 80,
                behavior: 'smooth'
            });
        }
    }

    async function showDashboard() {
        authSection.style.display = 'none';
        heroSection.style.display = 'none';
        aboutSection.style.display = 'none';
        dashboard.style.display = 'block';
        
        await loadUserProfile();
        await loadDatasets();
        await loadUnauthorizedImages();
        
        window.scrollTo(0, 0);
    }

    async function loadUserProfile() {
        try {
            const result = await getCurrentUser();
            if (result && result.success) {
                currentUser = result.user;
                profileName.textContent = result.user.name;
                profileEmail.textContent = result.user.email;
                userName.textContent = result.user.name;
                updateName.value = result.user.name;
                updateEmail.value = result.user.email;
                
                if (result.user.profileImage) {
                    profileImage.src = `http://localhost:5000/${result.user.profileImage}`;
                }
            }
        } catch (error) {
            console.error('Error loading user profile:', error);
        }
    }

    async function loadDatasets() {
        try {
            const result = await getDatasets();
            if (result.success) {
                datasets = result.datasets;
                renderDatasets();
                updateDatasetSelect();
            }
        } catch (error) {
            showNotification('Error loading datasets', 'error');
        }
    }

    function renderDatasets() {
        datasetsList.innerHTML = '';
        
        if (!datasets || datasets.length === 0) {
            datasetsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-folder-open"></i>
                    <h4>No datasets created yet</h4>
                    <p>Create your first dataset to get started with person recognition</p>
                </div>
            `;
            return;
        }

        datasets.forEach(dataset => {
            const datasetCard = document.createElement('div');
            datasetCard.className = 'dataset-card';
            datasetCard.innerHTML = `
                <h4>${dataset.name}</h4>
                <p>${dataset.description || 'No description'}</p>
                <p><small>Created: ${new Date(dataset.createdAt).toLocaleDateString()}</small></p>
                <p><small>Images: ${dataset.images ? dataset.images.length : 0}</small></p>
                <div class="dataset-images">
                    ${dataset.images && dataset.images.slice(0, 4).map(img => 
                        `<img src="http://localhost:5000/${img.path}" alt="${dataset.name}" class="dataset-image">`
                    ).join('')}
                    ${dataset.images && dataset.images.length > 4 ? 
                        `<span>+${dataset.images.length - 4} more</span>` : ''}
                </div>
            `;
            datasetsList.appendChild(datasetCard);
        });
    }

    function updateDatasetSelect() {
        datasetSelect.innerHTML = '<option value="">Select a dataset</option>';
        datasets.forEach(dataset => {
            const option = document.createElement('option');
            option.value = dataset._id;
            option.textContent = dataset.name;
            datasetSelect.appendChild(option);
        });
    }

    async function loadUnauthorizedImages() {
        try {
            const result = await getUnauthorizedImages();
            if (result.success) {
                renderUnauthorizedImages(result.images);
            }
        } catch (error) {
            showNotification('Error loading unauthorized images', 'error');
        }
    }

    function renderUnauthorizedImages(images) {
        unauthorizedImages.innerHTML = '';
        unauthorizedCount.textContent = `${images ? images.length : 0} detections`;

        if (!images || images.length === 0) {
            unauthorizedImages.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-shield-check"></i>
                    <h4>No unauthorized access detected</h4>
                    <p>All clear! No suspicious activity has been detected.</p>
                </div>
            `;
            return;
        }

        images.forEach(img => {
            const imageCard = document.createElement('div');
            imageCard.className = 'image-card';
            imageCard.innerHTML = `
                <img src="http://localhost:5000/${img.path}" alt="Unauthorized access">
                <div class="image-info">
                    <h4>Unauthorized Access</h4>
                    <p><span class="status-badge status-unauthorized">Alert</span></p>
                    <p>${new Date(img.uploadedAt).toLocaleString()}</p>
                    <button class="btn btn-sm btn-outline" onclick="deleteImage('${img.filename}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            `;
            unauthorizedImages.appendChild(imageCard);
        });
    }

    async function deleteImage(filename) {
        if (confirm('Are you sure you want to delete this image?')) {
            try {
                await deleteUnauthorizedImage(filename);
                showNotification('Image deleted successfully', 'success');
                await loadUnauthorizedImages();
            } catch (error) {
                showNotification('Error deleting image', 'error');
            }
        }
    }

    // Event Listeners
    headerLoginBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showAuthForm('login');
    });

    headerRegisterBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showAuthForm('register');
    });

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            showMainSection(targetId);
        });
    });

    footerLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            showMainSection(targetId);
        });
    });

    authTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.getAttribute('data-tab');
            authTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            authForms.forEach(form => {
                form.classList.remove('active');
                if (form.id === `${tabName}Form`) {
                    form.classList.add('active');
                }
            });
        });
    });

    forgotPassword.addEventListener('click', (e) => {
        e.preventDefault();
        authForms.forEach(form => form.classList.remove('active'));
        forgotForm.classList.add('active');
        authTabs.forEach(tab => tab.classList.remove('active'));
    });

    backToLogin.addEventListener('click', (e) => {
        e.preventDefault();
        authForms.forEach(form => form.classList.remove('active'));
        loginForm.classList.add('active');
        authTabs.forEach(tab => {
            tab.classList.remove('active');
            if (tab.getAttribute('data-tab') === 'login') {
                tab.classList.add('active');
            }
        });
    });

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        try {
            const result = await loginUser({ email, password });
            if (result.success) {
                localStorage.setItem('token', result.token);
                showNotification('Login successful!', 'success');
                await showDashboard();
            }
        } catch (error) {
            showNotification('Login failed: ' + error.message, 'error');
        }
    });

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('registerConfirmPassword').value;
        
        if (password !== confirmPassword) {
            showNotification('Passwords do not match', 'error');
            return;
        }

        try {
            const result = await registerUser({ name, email, password });
            if (result.success) {
                showNotification('Registration successful! Please login.', 'success');
                showAuthForm('login');
            }
        } catch (error) {
            showNotification('Registration failed: ' + error.message, 'error');
        }
    });

    forgotForm.addEventListener('submit', (e) => {
        e.preventDefault();
        showNotification('Password reset feature coming soon!', 'info');
        setTimeout(() => backToLogin.click(), 2000);
    });

    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('token');
        currentUser = null;
        showNotification('Logged out successfully', 'info');
        showMainSection('home');
    });

    updateProfileBtn.addEventListener('click', async () => {
        const name = updateName.value.trim();
        const email = updateEmail.value.trim();

        if (!name || !email) {
            showNotification('Please fill in all fields', 'error');
            return;
        }

        try {
            const result = await updateUserProfile({ name, email });
            if (result.success) {
                showNotification('Profile updated successfully!', 'success');
                await loadUserProfile();
            }
        } catch (error) {
            showNotification('Error updating profile: ' + error.message, 'error');
        }
    });

    createDatasetBtn.addEventListener('click', async () => {
        const name = datasetName.value.trim();
        const description = datasetDesc.value.trim();

        if (!name) {
            showNotification('Please enter a dataset name', 'error');
            return;
        }

        try {
            const result = await createDataset({ name, description });
            if (result.success) {
                showNotification('Dataset created successfully!', 'success');
                datasetName.value = '';
                datasetDesc.value = '';
                await loadDatasets();
            }
        } catch (error) {
            showNotification('Error creating dataset: ' + error.message, 'error');
        }
    });

    uploadArea.addEventListener('click', () => {
        imageUpload.click();
    });

    imageUpload.addEventListener('change', (e) => {
        selectedFiles = Array.from(e.target.files);
        if (selectedFiles.length > 0) {
            if (!selectedDatasetId) {
                showNotification('Please select a dataset first', 'warning');
                return;
            }

            uploadImagesBtn.disabled = false;
            uploadArea.innerHTML = `
                <i class="fas fa-check-circle" style="color: var(--success);"></i>
                <h4>${selectedFiles.length} image(s) selected</h4>
                <p>Click "Upload Images" to add them to the dataset</p>
            `;
        }
    });

    datasetSelect.addEventListener('change', (e) => {
        selectedDatasetId = e.target.value;
        if (selectedFiles.length > 0 && selectedDatasetId) {
            uploadImagesBtn.disabled = false;
        } else {
            uploadImagesBtn.disabled = true;
        }
    });

    uploadImagesBtn.addEventListener('click', async () => {
        if (!selectedDatasetId || selectedFiles.length === 0) {
            showNotification('Please select a dataset and images to upload', 'error');
            return;
        }

        try {
            const formData = new FormData();
            selectedFiles.forEach(file => {
                formData.append('images', file);
            });

            const result = await uploadDatasetImages(selectedDatasetId, formData);
            if (result.success) {
                showNotification('Images uploaded successfully!', 'success');
                selectedFiles = [];
                imageUpload.value = '';
                uploadImagesBtn.disabled = true;
                uploadArea.innerHTML = `
                    <i class="fas fa-cloud-upload-alt"></i>
                    <h4>Drop images here or click to browse</h4>
                    <p>Supported formats: JPG, PNG, GIF (Max 5MB each)</p>
                `;
                await loadDatasets();
            }
        } catch (error) {
            showNotification('Error uploading images: ' + error.message, 'error');
        }
    });

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            tabContents.forEach(content => content.classList.remove('active'));
            document.getElementById(`${tabId}-tab`).classList.add('active');
            
            if (tabId === 'unauthorized') {
                loadUnauthorizedImages();
            } else if (tabId === 'datasets') {
                loadDatasets();
            }
        });
    });

    // Initialize app
    window.addEventListener('DOMContentLoaded', async () => {
        try {
            const result = await getCurrentUser();
            if (result && result.success) {
                await showDashboard();
            } else {
                showMainSection('home');
            }
        } catch (error) {
            showMainSection('home');
        }
    });

    // Global functions for HTML onclick
    window.deleteImage = deleteImage;