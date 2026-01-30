// =========================================
// Authentication & Authorization
// =========================================

let currentUser = null;

// Initialize auth
function initAuth() {
    currentUser = DataManager.getCurrentUser();
    
    if (currentUser) {
        showApp();
    } else {
        showLogin();
    }
}

// Show login page
function showLogin() {
    document.getElementById('loadingScreen').classList.add('hidden');
    document.getElementById('loginPage').classList.remove('hidden');
    document.getElementById('appContainer').classList.add('hidden');
    
    // Set school logo in login
    const settings = DataManager.getSettings();
    document.getElementById('loginSchoolLogo').src = settings.schoolLogo;
}

// Show app
function showApp() {
    document.getElementById('loadingScreen').classList.add('hidden');
    document.getElementById('loginPage').classList.add('hidden');
    document.getElementById('appContainer').classList.remove('hidden');
    
    initializeApp();
}

// Login handler
document.getElementById('loginForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    
    const user = DataManager.getUserByUsername(username);
    
    if (!user) {
        showNotification('Username tidak ditemukan!', 'danger');
        return;
    }
    
    if (user.password !== password) {
        showNotification('Password salah!', 'danger');
        return;
    }
    
    if (user.role !== role) {
        showNotification('Role tidak sesuai!', 'danger');
        return;
    }
    
    // Successful login
    currentUser = user;
    DataManager.setCurrentUser(user);
    
    showNotification(`Selamat datang, ${user.name}!`, 'success');
    
    setTimeout(() => {
        showApp();
    }, 1000);
});

// Logout handler
function logout() {
    if (confirmDialog('Apakah Anda yakin ingin logout?')) {
        DataManager.clearCurrentUser();
        currentUser = null;
        
        // Reload page
        window.location.reload();
    }
}

// Check if user has permission
function hasPermission(permission) {
    if (!currentUser) return false;
    
    const permissions = {
        admin: ['all'],
        kepsek: ['view_all', 'view_reports', 'view_attendance', 'view_journal'],
        guru: ['view_attendance', 'create_journal', 'view_journal', 'scan_attendance'],
        wali: ['view_class', 'view_attendance', 'create_journal', 'view_journal', 'scan_attendance']
    };
    
    const userPermissions = permissions[currentUser.role] || [];
    
    return userPermissions.includes('all') || userPermissions.includes(permission);
}

// Get menu items based on role
function getMenuItems() {
    const role = currentUser?.role;
    
    const menus = {
        admin: [
            { icon: 'fas fa-home', text: 'Dashboard', page: 'dashboard' },
            { icon: 'fas fa-qrcode', text: 'Scan Absensi', page: 'scan' },
            { icon: 'fas fa-user-graduate', text: 'Data Siswa', page: 'students' },
            { icon: 'fas fa-chalkboard-teacher', text: 'Data Guru', page: 'teachers' },
            { icon: 'fas fa-school', text: 'Data Kelas', page: 'classes' },
            { icon: 'fas fa-book', text: 'Mata Pelajaran', page: 'subjects' },
            { icon: 'fas fa-calendar-alt', text: 'Jadwal Mengajar', page: 'schedules' },
            { icon: 'fas fa-calendar-check', text: 'Absensi', page: 'attendance' },
            { icon: 'fas fa-book-open', text: 'Jurnal Guru', page: 'journal' },
            { icon: 'fas fa-chart-bar', text: 'Laporan', page: 'reports' },
            { icon: 'fas fa-users-cog', text: 'Kelola User', page: 'users' },
            { icon: 'fas fa-cog', text: 'Pengaturan', page: 'settings' }
        ],
        kepsek: [
            { icon: 'fas fa-home', text: 'Dashboard', page: 'dashboard' },
            { icon: 'fas fa-user-graduate', text: 'Data Siswa', page: 'students' },
            { icon: 'fas fa-chalkboard-teacher', text: 'Data Guru', page: 'teachers' },
            { icon: 'fas fa-school', text: 'Data Kelas', page: 'classes' },
            { icon: 'fas fa-calendar-check', text: 'Absensi', page: 'attendance' },
            { icon: 'fas fa-book-open', text: 'Jurnal Guru', page: 'journal' },
            { icon: 'fas fa-chart-bar', text: 'Laporan', page: 'reports' }
        ],
        guru: [
            { icon: 'fas fa-home', text: 'Dashboard', page: 'dashboard' },
            { icon: 'fas fa-qrcode', text: 'Scan Absensi', page: 'scan' },
            { icon: 'fas fa-book-open', text: 'Jurnal Mengajar', page: 'journal' },
            { icon: 'fas fa-calendar-check', text: 'Absensi Kelas', page: 'attendance' },
            { icon: 'fas fa-chart-bar', text: 'Laporan', page: 'reports' }
        ],
        wali: [
            { icon: 'fas fa-home', text: 'Dashboard', page: 'dashboard' },
            { icon: 'fas fa-qrcode', text: 'Scan Absensi', page: 'scan' },
            { icon: 'fas fa-users', text: 'Siswa Kelas', page: 'students' },
            { icon: 'fas fa-book-open', text: 'Jurnal Mengajar', page: 'journal' },
            { icon: 'fas fa-calendar-check', text: 'Absensi Kelas', page: 'attendance' },
            { icon: 'fas fa-chart-bar', text: 'Laporan', page: 'reports' }
        ]
    };
    
    return menus[role] || [];
}

// Get current user info
function getCurrentUserInfo() {
    if (!currentUser) return null;
    
    let info = {
        id: currentUser.id,
        username: currentUser.username,
        role: currentUser.role,
        name: currentUser.name,
        email: currentUser.email,
        photo: currentUser.photo
    };
    
    // If user is a teacher, get additional info
    if (currentUser.teacherId) {
        const teacher = DataManager.getTeacherById(currentUser.teacherId);
        if (teacher) {
            info.teacher = teacher;
            if (teacher.isWaliKelas && teacher.classId) {
                info.class = DataManager.getClassById(teacher.classId);
            }
        }
    }
    
    return info;
}

// Get role display name
function getRoleDisplayName(role) {
    const roleNames = {
        admin: 'Administrator',
        kepsek: 'Kepala Sekolah',
        guru: 'Guru',
        wali: 'Wali Kelas'
    };
    return roleNames[role] || role;
}
