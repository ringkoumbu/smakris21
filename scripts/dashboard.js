// =========================================
// Dashboard Module
// =========================================

function loadDashboard() {
    const userInfo = getCurrentUserInfo();
    const settings = DataManager.getSettings();
    
    let html = `
        <div class="dashboard-container">
            <div class="welcome-banner">
                <div class="welcome-content">
                    <h1>Selamat Datang, ${userInfo.name}!</h1>
                    <p>${getRoleDisplayName(userInfo.role)} - ${settings.schoolName}</p>
                    <p class="academic-info">
                        <i class="fas fa-calendar-alt"></i> ${settings.academicYear} - ${settings.semester}
                    </p>
                </div>
            </div>
    `;
    
    // Stats based on role
    if (userInfo.role === 'admin' || userInfo.role === 'kepsek') {
        html += generateAdminStats();
    } else if (userInfo.role === 'guru' || userInfo.role === 'wali') {
        html += generateTeacherStats(userInfo);
    }
    
    // Charts
    html += `
        <div class="charts-grid">
            <div class="chart-container">
                <div class="chart-header">
                    <h3 class="chart-title"><i class="fas fa-chart-line"></i> Statistik Kehadiran 7 Hari Terakhir</h3>
                </div>
                <div class="chart-wrapper">
                    <canvas id="attendanceChart"></canvas>
                </div>
            </div>
            
            <div class="chart-container">
                <div class="chart-header">
                    <h3 class="chart-title"><i class="fas fa-chart-pie"></i> Status Kehadiran Hari Ini</h3>
                </div>
                <div class="chart-wrapper">
                    <canvas id="statusChart"></canvas>
                </div>
            </div>
        </div>
    `;
    
    html += `</div>`;
    
    document.getElementById('contentArea').innerHTML = html;
    
    // Initialize charts
    initializeAttendanceChart();
    initializeStatusChart();
}

function generateAdminStats() {
    const students = DataManager.getStudents();
    const teachers = DataManager.getTeachers();
    const classes = DataManager.getClasses();
    const today = new Date().toDateString();
    const todayAttendance = DataManager.getAttendanceByDate(today);
    
    const presentToday = todayAttendance.filter(a => a.status === 'Hadir' || a.status === 'Terlambat').length;
    const absentToday = students.length - presentToday;
    const lateToday = todayAttendance.filter(a => a.status === 'Terlambat').length;
    
    return `
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-header">
                    <div class="stat-icon primary">
                        <i class="fas fa-user-graduate"></i>
                    </div>
                </div>
                <div class="stat-value">${students.length}</div>
                <div class="stat-label">Total Siswa</div>
            </div>
            
            <div class="stat-card">
                <div class="stat-header">
                    <div class="stat-icon success">
                        <i class="fas fa-chalkboard-teacher"></i>
                    </div>
                </div>
                <div class="stat-value">${teachers.length}</div>
                <div class="stat-label">Total Guru</div>
            </div>
            
            <div class="stat-card">
                <div class="stat-header">
                    <div class="stat-icon info">
                        <i class="fas fa-school"></i>
                    </div>
                </div>
                <div class="stat-value">${classes.length}</div>
                <div class="stat-label">Total Kelas</div>
            </div>
            
            <div class="stat-card">
                <div class="stat-header">
                    <div class="stat-icon success">
                        <i class="fas fa-check-circle"></i>
                    </div>
                </div>
                <div class="stat-value">${presentToday}</div>
                <div class="stat-label">Hadir Hari Ini</div>
            </div>
            
            <div class="stat-card">
                <div class="stat-header">
                    <div class="stat-icon warning">
                        <i class="fas fa-clock"></i>
                    </div>
                </div>
                <div class="stat-value">${lateToday}</div>
                <div class="stat-label">Terlambat Hari Ini</div>
            </div>
            
            <div class="stat-card">
                <div class="stat-header">
                    <div class="stat-icon danger">
                        <i class="fas fa-times-circle"></i>
                    </div>
                </div>
                <div class="stat-value">${absentToday}</div>
                <div class="stat-label">Alpa Hari Ini</div>
            </div>
        </div>
    `;
}

function generateTeacherStats(userInfo) {
    let students = [];
    let classInfo = null;
    
    if (userInfo.class) {
        students = DataManager.getStudentsByClass(userInfo.class.id);
        classInfo = userInfo.class;
    }
    
    const today = new Date().toDateString();
    const todayAttendance = DataManager.getAttendanceByDate(today);
    
    const classAttendance = todayAttendance.filter(a => {
        const student = DataManager.getStudentById(a.studentId);
        return student && student.classId === classInfo?.id;
    });
    
    const presentToday = classAttendance.filter(a => a.status === 'Hadir' || a.status === 'Terlambat').length;
    const lateToday = classAttendance.filter(a => a.status === 'Terlambat').length;
    
    const myJournal = DataManager.getJournalByTeacher(userInfo.teacher?.id || '');
    const thisWeekJournal = myJournal.filter(j => {
        const journalDate = new Date(j.date);
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return journalDate >= weekAgo;
    });
    
    return `
        <div class="stats-grid">
            ${classInfo ? `
                <div class="stat-card">
                    <div class="stat-header">
                        <div class="stat-icon primary">
                            <i class="fas fa-school"></i>
                        </div>
                    </div>
                    <div class="stat-value">${classInfo.name}</div>
                    <div class="stat-label">Kelas Wali</div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-header">
                        <div class="stat-icon info">
                            <i class="fas fa-users"></i>
                        </div>
                    </div>
                    <div class="stat-value">${students.length}</div>
                    <div class="stat-label">Jumlah Siswa</div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-header">
                        <div class="stat-icon success">
                            <i class="fas fa-check-circle"></i>
                        </div>
                    </div>
                    <div class="stat-value">${presentToday}</div>
                    <div class="stat-label">Hadir Hari Ini</div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-header">
                        <div class="stat-icon warning">
                            <i class="fas fa-clock"></i>
                        </div>
                    </div>
                    <div class="stat-value">${lateToday}</div>
                    <div class="stat-label">Terlambat Hari Ini</div>
                </div>
            ` : ''}
            
            <div class="stat-card">
                <div class="stat-header">
                    <div class="stat-icon primary">
                        <i class="fas fa-book-open"></i>
                    </div>
                </div>
                <div class="stat-value">${thisWeekJournal.length}</div>
                <div class="stat-label">Jurnal Minggu Ini</div>
            </div>
            
            <div class="stat-card">
                <div class="stat-header">
                    <div class="stat-icon info">
                        <i class="fas fa-calendar-check"></i>
                    </div>
                </div>
                <div class="stat-value">${myJournal.length}</div>
                <div class="stat-label">Total Jurnal</div>
            </div>
        </div>
    `;
}

function initializeAttendanceChart() {
    const ctx = document.getElementById('attendanceChart');
    if (!ctx) return;
    
    // Get last 7 days data
    const labels = [];
    const hadirData = [];
    const terlambatData = [];
    const alpaData = [];
    
    const students = DataManager.getStudents();
    const totalStudents = students.length;
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        labels.push(formatDate(date).split(',')[0]);
        
        const attendance = DataManager.getAttendanceByDate(date);
        const hadir = attendance.filter(a => a.status === 'Hadir').length;
        const terlambat = attendance.filter(a => a.status === 'Terlambat').length;
        const alpa = totalStudents - hadir - terlambat;
        
        hadirData.push(hadir);
        terlambatData.push(terlambat);
        alpaData.push(alpa);
    }
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Hadir',
                    data: hadirData,
                    borderColor: '#10B981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.4
                },
                {
                    label: 'Terlambat',
                    data: terlambatData,
                    borderColor: '#F59E0B',
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    tension: 0.4
                },
                {
                    label: 'Alpa',
                    data: alpaData,
                    borderColor: '#EF4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            aspectRatio: 2.5,
            plugins: {
                legend: {
                    position: 'top',
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 10
                    }
                }
            }
        }
    });
}

function initializeStatusChart() {
    const ctx = document.getElementById('statusChart');
    if (!ctx) return;
    
    const today = new Date().toDateString();
    const todayAttendance = DataManager.getAttendanceByDate(today);
    const students = DataManager.getStudents();
    
    const hadir = todayAttendance.filter(a => a.status === 'Hadir').length;
    const terlambat = todayAttendance.filter(a => a.status === 'Terlambat').length;
    const alpa = students.length - hadir - terlambat;
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Hadir', 'Terlambat', 'Alpa'],
            datasets: [{
                data: [hadir, terlambat, alpa],
                backgroundColor: [
                    '#10B981',
                    '#F59E0B',
                    '#EF4444'
                ],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            aspectRatio: 1.5,
            plugins: {
                legend: {
                    position: 'bottom',
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}
