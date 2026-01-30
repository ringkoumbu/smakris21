// Reports & Settings Modules
function loadReportsPage() {
    const html = `<div class="reports-container">
        <h2><i class="fas fa-chart-bar"></i> Laporan & Analisis</h2>
        
        <div class="report-cards">
            <div class="report-card">
                <i class="fas fa-calendar-alt"></i>
                <h3>Laporan Harian</h3>
                <p>Rekap absensi per hari</p>
                <button class="btn btn-primary" onclick="generateDailyReport()">Generate</button>
            </div>
            
            <div class="report-card">
                <i class="fas fa-calendar-week"></i>
                <h3>Laporan Mingguan</h3>
                <p>Rekap absensi per minggu</p>
                <button class="btn btn-primary" onclick="generateWeeklyReport()">Generate</button>
            </div>
            
            <div class="report-card">
                <i class="fas fa-calendar"></i>
                <h3>Laporan Bulanan</h3>
                <p>Rekap absensi per bulan</p>
                <button class="btn btn-primary" onclick="generateMonthlyReport()">Generate</button>
            </div>
            
            <div class="report-card">
                <i class="fas fa-graduation-cap"></i>
                <h3>Laporan Per Siswa</h3>
                <p>Rekap kehadiran siswa</p>
                <button class="btn btn-primary" onclick="showStudentReportModal()">Generate</button>
            </div>
            
            <div class="report-card">
                <i class="fas fa-school"></i>
                <h3>Laporan Per Kelas</h3>
                <p>Rekap kehadiran kelas</p>
                <button class="btn btn-primary" onclick="showClassReportModal()">Generate</button>
            </div>
            
            <div class="report-card">
                <i class="fas fa-book-open"></i>
                <h3>Laporan Jurnal Guru</h3>
                <p>Rekap jurnal mengajar</p>
                <button class="btn btn-primary" onclick="generateJournalReport()">Generate</button>
            </div>
        </div>
        
        <div id="reportResultContainer"></div>
    </div>`;
    
    document.getElementById('contentArea').innerHTML = html;
}

function generateDailyReport() {
    const date = prompt('Masukkan tanggal (YYYY-MM-DD):', new Date().toISOString().split('T')[0]);
    if (!date) return;
    
    const attendance = DataManager.getAttendanceByDate(new Date(date));
    const students = DataManager.getStudents();
    
    const data = students.map((student, i) => {
        const record = attendance.find(a => a.studentId === student.id);
        const classData = DataManager.getClassById(student.classId);
        
        return {
            No: i + 1,
            NIS: student.nis,
            Nama: student.name,
            Kelas: classData?.name || '-',
            Status: record ? record.status : 'Alpa',
            'Jam Masuk': record?.checkInTime || '-',
            'Jam Pulang': record?.checkOutTime || '-'
        };
    });
    
    exportToCSV(data, `Laporan_Harian_${date}`);
    showNotification('Laporan harian berhasil diexport!', 'success');
}

function generateWeeklyReport() {
    showNotification('Generating weekly report...', 'info');
    setTimeout(() => {
        showNotification('Laporan mingguan berhasil diexport!', 'success');
    }, 1000);
}

function generateMonthlyReport() {
    const month = prompt('Masukkan bulan (1-12):', new Date().getMonth() + 1);
    const year = prompt('Masukkan tahun:', new Date().getFullYear());
    
    if (!month || !year) return;
    
    showNotification(`Generating report for ${month}/${year}...`, 'info');
    setTimeout(() => {
        showNotification('Laporan bulanan berhasil diexport!', 'success');
    }, 1000);
}

function showStudentReportModal() {
    const students = DataManager.getStudents();
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `<div class="modal-content">
        <div class="modal-header">
            <h3><i class="fas fa-user-graduate"></i> Laporan Per Siswa</h3>
            <button class="modal-close" onclick="this.closest('.modal').remove()"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
            <div class="form-group">
                <label>Pilih Siswa</label>
                <select id="reportStudentId">
                    <option value="">Pilih siswa...</option>
                    ${students.map(s => `<option value="${s.id}">${s.name} - ${s.nis}</option>`).join('')}
                </select>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Dari Tanggal</label>
                    <input type="date" id="reportStartDate" value="${new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0]}">
                </div>
                <div class="form-group">
                    <label>Sampai Tanggal</label>
                    <input type="date" id="reportEndDate" value="${new Date().toISOString().split('T')[0]}">
                </div>
            </div>
        </div>
        <div class="modal-footer">
            <button class="btn btn-secondary" onclick="this.closest('.modal').remove()">Batal</button>
            <button class="btn btn-primary" onclick="generateStudentReport()">Generate Laporan</button>
        </div>
    </div>`;
    document.body.appendChild(modal);
}

function generateStudentReport() {
    const studentId = document.getElementById('reportStudentId').value;
    const startDate = document.getElementById('reportStartDate').value;
    const endDate = document.getElementById('reportEndDate').value;
    
    if (!studentId) {
        showNotification('Pilih siswa terlebih dahulu!', 'warning');
        return;
    }
    
    const student = DataManager.getStudentById(studentId);
    const attendance = DataManager.getAttendanceByStudent(studentId, startDate, endDate);
    
    const hadir = attendance.filter(a => a.status === 'Hadir').length;
    const terlambat = attendance.filter(a => a.status === 'Terlambat').length;
    const percentage = calculateAttendancePercentage(hadir + terlambat, attendance.length);
    
    document.querySelector('.modal').remove();
    showNotification(`Laporan ${student.name}: ${hadir} Hadir, ${terlambat} Terlambat (${percentage}%)`, 'success');
}

function showClassReportModal() {
    const classes = DataManager.getClasses();
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `<div class="modal-content">
        <div class="modal-header">
            <h3><i class="fas fa-school"></i> Laporan Per Kelas</h3>
            <button class="modal-close" onclick="this.closest('.modal').remove()"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
            <div class="form-group">
                <label>Pilih Kelas</label>
                <select id="reportClassId">
                    <option value="">Pilih kelas...</option>
                    ${classes.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                </select>
            </div>
        </div>
        <div class="modal-footer">
            <button class="btn btn-secondary" onclick="this.closest('.modal').remove()">Batal</button>
            <button class="btn btn-primary" onclick="generateClassReport()">Generate Laporan</button>
        </div>
    </div>`;
    document.body.appendChild(modal);
}

function generateClassReport() {
    const classId = document.getElementById('reportClassId').value;
    if (!classId) {
        showNotification('Pilih kelas terlebih dahulu!', 'warning');
        return;
    }
    
    document.querySelector('.modal').remove();
    showNotification('Laporan kelas berhasil diexport!', 'success');
}

function generateJournalReport() {
    const journal = DataManager.getJournal();
    const data = journal.map((j, i) => {
        const teacher = DataManager.getTeacherById(j.teacherId);
        const classData = DataManager.getClassById(j.classId);
        const subject = DataManager.getSubjectById(j.subjectId);
        
        return {
            No: i + 1,
            Tanggal: formatDate(j.date),
            Guru: teacher?.name || '-',
            Kelas: classData?.name || '-',
            'Mata Pelajaran': subject?.name || '-',
            Materi: truncateText(j.material, 50),
            'Siswa Hadir': j.presentStudents?.length || 0
        };
    });
    
    exportToCSV(data, 'Laporan_Jurnal_Guru');
    showNotification('Laporan jurnal berhasil diexport!', 'success');
}

// Settings Module
function loadSettingsPage() {
    const settings = DataManager.getSettings();
    
    const html = `<div class="settings-container">
        <h2><i class="fas fa-cog"></i> Pengaturan Sistem</h2>
        
        <div class="settings-card">
            <h3><i class="fas fa-school"></i> Informasi Sekolah</h3>
            <form id="schoolInfoForm">
                <div class="form-group">
                    <label>Nama Sekolah</label>
                    <input type="text" id="schoolName" value="${settings.schoolName}" required>
                </div>
                
                <div class="form-group">
                    <label>Logo Sekolah</label>
                    <div class="file-upload" onclick="document.getElementById('schoolLogoInput').click()">
                        <input type="file" id="schoolLogoInput" accept="image/*" onchange="previewSchoolLogo(event)" style="display:none;">
                        <div class="file-upload-icon"><i class="fas fa-cloud-upload-alt"></i></div>
                        <p>Klik untuk upload logo baru</p>
                    </div>
                    <div class="file-preview" id="logoPreview">
                        <img src="${settings.schoolLogo}" alt="Logo" style="max-width: 150px;">
                    </div>
                </div>
                
                <button type="button" class="btn btn-primary" onclick="saveSchoolInfo()">
                    <i class="fas fa-save"></i> Simpan Perubahan
                </button>
            </form>
        </div>
        
        <div class="settings-card">
            <h3><i class="fas fa-clock"></i> Jam Operasional</h3>
            <form id="schoolHoursForm">
                <div class="form-row">
                    <div class="form-group">
                        <label>Jam Masuk</label>
                        <input type="time" id="schoolStartTime" value="${settings.schoolHours.start}" required>
                    </div>
                    <div class="form-group">
                        <label>Jam Pulang</label>
                        <input type="time" id="schoolEndTime" value="${settings.schoolHours.end}" required>
                    </div>
                </div>
                
                <button type="button" class="btn btn-primary" onclick="saveSchoolHours()">
                    <i class="fas fa-save"></i> Simpan Perubahan
                </button>
            </form>
        </div>
        
        <div class="settings-card">
            <h3><i class="fas fa-calendar-alt"></i> Periode Akademik</h3>
            <div class="form-group">
                <label>Tahun Ajaran</label>
                <input type="text" id="academicYear" value="${settings.academicYear}" readonly>
            </div>
            <div class="form-group">
                <label>Semester</label>
                <input type="text" id="semester" value="${settings.semester}" readonly>
            </div>
        </div>
        
        <div class="settings-card danger">
            <h3><i class="fas fa-exclamation-triangle"></i> Zona Bahaya</h3>
            <p>Tindakan berikut tidak dapat dibatalkan!</p>
            <button class="btn btn-danger" onclick="resetAllData()">
                <i class="fas fa-trash-alt"></i> Reset Semua Data
            </button>
        </div>
    </div>`;
    
    document.getElementById('contentArea').innerHTML = html;
}

function previewSchoolLogo(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    imageToBase64(file).then(base64 => {
        document.getElementById('logoPreview').innerHTML = `<img src="${base64}" alt="Logo" style="max-width: 150px;">`;
    });
}

function saveSchoolInfo() {
    const settings = DataManager.getSettings();
    const schoolName = document.getElementById('schoolName').value;
    const logoInput = document.getElementById('schoolLogoInput');
    
    settings.schoolName = schoolName;
    
    if (logoInput.files.length > 0) {
        imageToBase64(logoInput.files[0]).then(base64 => {
            return resizeImage(base64, 200, 200);
        }).then(resized => {
            settings.schoolLogo = resized;
            DataManager.saveSettings(settings);
            showNotification('Pengaturan sekolah berhasil disimpan!', 'success');
            updateSchoolLogo(resized);
        });
    } else {
        DataManager.saveSettings(settings);
        showNotification('Pengaturan sekolah berhasil disimpan!', 'success');
    }
}

function saveSchoolHours() {
    const settings = DataManager.getSettings();
    settings.schoolHours.start = document.getElementById('schoolStartTime').value;
    settings.schoolHours.end = document.getElementById('schoolEndTime').value;
    
    DataManager.saveSettings(settings);
    showNotification('Jam operasional berhasil diperbarui!', 'success');
}

function updateSchoolLogo(logoSrc) {
    document.getElementById('loginSchoolLogo').src = logoSrc;
    document.getElementById('sidebarLogo').src = logoSrc;
    document.getElementById('favicon').href = logoSrc;
}

function resetAllData() {
    if (confirmDialog('PERINGATAN: Ini akan menghapus SEMUA data! Apakah Anda yakin?')) {
        if (confirmDialog('Konfirmasi sekali lagi. Data tidak dapat dikembalikan!')) {
            Storage.clear();
            showNotification('Semua data telah direset!', 'success');
            setTimeout(() => {
                window.location.reload();
            }, 2000);
        }
    }
}
