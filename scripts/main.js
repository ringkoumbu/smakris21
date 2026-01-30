// =========================================
// Main Application Initialization
// =========================================

// Current page tracker
let currentPage = 'dashboard';

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('Initializing Absensi Digital System...');
    
    // Initialize default data if not exists
    initializeDefaultData();
    
    // Initialize authentication
    initAuth();
    
    // Update time every second
    setInterval(updateCurrentTime, 1000);
    updateCurrentTime();
    
    // Initialize event listeners
    initializeEventListeners();
});

// Initialize event listeners
function initializeEventListeners() {
    // Logout button
    document.getElementById('logoutBtn')?.addEventListener('click', logout);
    
    // Menu toggle for mobile
    document.getElementById('menuToggle')?.addEventListener('click', toggleSidebar);
    document.getElementById('sidebarToggle')?.addEventListener('click', toggleSidebar);
    
    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', function(e) {
        const sidebar = document.getElementById('sidebar');
        const menuToggle = document.getElementById('menuToggle');
        
        if (window.innerWidth <= 1024 && 
            sidebar && 
            !sidebar.contains(e.target) && 
            e.target !== menuToggle &&
            !menuToggle?.contains(e.target)) {
            sidebar.classList.remove('active');
        }
    });
}

// Toggle sidebar
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('active');
}

// Initialize app after login
function initializeApp() {
    const userInfo = getCurrentUserInfo();
    
    if (!userInfo) {
        showLogin();
        return;
    }
    
    // Update UI with user info
    updateUserUI(userInfo);
    
    // Setup navigation
    setupNavigation();
    
    // Update greeting
    updateGreeting();
    
    // Load default page
    loadPage('dashboard');
    
    // Hide loading screen
    setTimeout(() => {
        document.getElementById('loadingScreen').classList.add('hidden');
    }, 500);
}

// Update user UI
function updateUserUI(userInfo) {
    document.getElementById('userName').textContent = userInfo.name;
    document.getElementById('userRole').textContent = getRoleDisplayName(userInfo.role);
    document.getElementById('userAvatar').src = userInfo.photo;
    
    // Update school logo
    const settings = DataManager.getSettings();
    document.getElementById('sidebarLogo').src = settings.schoolLogo;
    document.getElementById('loginSchoolLogo').src = settings.schoolLogo;
    
    // Set favicon
    const favicon = document.getElementById('favicon');
    if (favicon) {
        favicon.href = settings.schoolLogo;
    }
}

// Setup navigation based on role
function setupNavigation() {
    const menuItems = getMenuItems();
    const sidebarNav = document.getElementById('sidebarNav');
    
    if (!sidebarNav) return;
    
    let html = '';
    menuItems.forEach(item => {
        html += `
            <a href="#${item.page}" class="nav-item" data-page="${item.page}">
                <i class="${item.icon}"></i>
                <span>${item.text}</span>
            </a>
        `;
    });
    
    sidebarNav.innerHTML = html;
    
    // Add click events
    sidebarNav.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.getAttribute('data-page');
            loadPage(page);
        });
    });
}

// Update greeting message
function updateGreeting() {
    const greeting = getGreeting();
    const greetingElement = document.getElementById('greetingMessage');
    
    if (greetingElement) {
        greetingElement.querySelector('h2').textContent = greeting;
    }
}

// Load page
function loadPage(page) {
    currentPage = page;
    
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-page') === page) {
            item.classList.add('active');
        }
    });
    
    // Close sidebar on mobile
    if (window.innerWidth <= 1024) {
        document.getElementById('sidebar')?.classList.remove('active');
    }
    
    // Load page content
    switch(page) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'scan':
            loadScanPage();
            break;
        case 'students':
            loadStudentsPage();
            break;
        case 'teachers':
            loadTeachersPage();
            break;
        case 'classes':
            loadClassesPage();
            break;
        case 'subjects':
            loadSubjectsPage();
            break;
        case 'schedules':
            loadSchedulesPage();
            break;
        case 'attendance':
            loadAttendancePage();
            break;
        case 'journal':
            loadJournalPage();
            break;
        case 'reports':
            loadReportsPage();
            break;
        case 'users':
            loadUsersPage();
            break;
        case 'settings':
            loadSettingsPage();
            break;
        default:
            loadDashboard();
    }
    
    // Scroll to top
    window.scrollTo(0, 0);
}

// Handle browser back/forward
window.addEventListener('hashchange', function() {
    const hash = window.location.hash.substr(1);
    if (hash && currentPage !== hash) {
        loadPage(hash);
    }
});

// Handle window resize
window.addEventListener('resize', function() {
    if (window.innerWidth > 1024) {
        document.getElementById('sidebar')?.classList.remove('active');
    }
});

// Utility function to show/hide loading
function showLoading(show = true) {
    const loading = document.getElementById('loadingScreen');
    if (loading) {
        if (show) {
            loading.classList.remove('hidden');
        } else {
            loading.classList.add('hidden');
        }
    }
}

// Global error handler
window.addEventListener('error', function(e) {
    console.error('Global error:', e);
    showNotification('Terjadi kesalahan pada sistem. Silakan refresh halaman.', 'danger');
});

// Prevent form submission on enter (except in textareas)
document.addEventListener('keypress', function(e) {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
        if (e.target.closest('form')) {
            const form = e.target.closest('form');
            const submitButton = form.querySelector('button[type="submit"]');
            if (submitButton) {
                e.preventDefault();
                submitButton.click();
            }
        }
    }
});

// Service Worker for offline support (optional - future enhancement)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        // Register service worker when ready
        // navigator.serviceWorker.register('/sw.js');
    });
}

// Export functions for debugging (can be removed in production)
window.debugApp = {
    currentUser: () => currentUser,
    storage: DataManager,
    reloadData: () => {
        initializeDefaultData();
        showNotification('Data reloaded!', 'success');
    },
    clearData: () => {
        if (confirm('Clear all data?')) {
            Storage.clear();
            window.location.reload();
        }
    }
};

console.log('Absensi Digital System loaded successfully! ✅');
console.log('Debug commands available: window.debugApp');
