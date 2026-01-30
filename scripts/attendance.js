// =========================================
// Attendance Module - Enhanced with Schedule & Manual Entry
// =========================================

let html5QrCode = null;

function loadScanPage() {
    const settings = DataManager.getSettings();
    const userInfo = getCurrentUserInfo();
    const isTeacher = userInfo && (userInfo.role === 'guru' || userInfo.role === 'wali');
    
    let scheduleHtml = '';
    if (isTeacher && userInfo.teacher) {
        const todaySchedule = DataManager.getTodayScheduleForTeacher(userInfo.teacher.id);
        if (todaySchedule.length > 0) {
            scheduleHtml = `
                <div class="today-schedule-card">
                    <h3><i class="fas fa-calendar-day"></i> Jadwal Mengajar Hari Ini</h3>
                    <div class="schedule-list">
                        ${todaySchedule.map(sch => {
                            const subject = DataManager.getSubjectById(sch.subjectId);
                            const classData = DataManager.getClassById(sch.classId);
                            return `
                                <div class="schedule-item" onclick="openAttendanceForSchedule('${sch.id}')">
                                    <div class="schedule-time">
                                        <i class="fas fa-clock"></i>
                                        <span>${sch.startTime} - ${sch.endTime}</span>
                                    </div>
                                    <div class="schedule-info">
                                        <strong>${subject?.name || 'N/A'}</strong>
                                        <small>${classData?.name || 'N/A'}</small>
                                    </div>
                                    <button class="btn-sm btn-primary">
                                        <i class="fas fa-check-square"></i> Absensi
                                    </button>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            `;
        }
    }
    
    const html = `
        <div class="scan-container">
            <div class="scan-header">
                <h2><i class="fas fa-qrcode"></i> Scan Absensi Siswa</h2>
                <p>Arahkan kamera ke QR Code siswa untuk melakukan absensi</p>
            </div>
            
            ${scheduleHtml}
            
            <div class="scan-info-cards">
                <div class="info-card">
                    <i class="fas fa-clock"></i>
                    <div>
                        <strong>Jam Masuk</strong>
                        <p>${settings.schoolHours.start}</p>
                    </div>
                </div>
                <div class="info-card">
                    <i class="fas fa-door-open"></i>
                    <div>
                        <strong>Jam Pulang</strong>
                        <p>${settings.schoolHours.end}</p>
                    </div>
                </div>
            </div>
            
            <div class="scan-buttons">
                <button class="btn btn-primary btn-large" onclick="openScannerModal()">
                    <i class="fas fa-camera"></i> Buka Kamera Scanner
                </button>
                <button class="btn btn-secondary btn-large" onclick="openManualAttendanceModal()">
                    <i class="fas fa-edit"></i> Absensi Manual
                </button>
            </div>
            
            <div class="recent-scans">
                <h3><i class="fas fa-history"></i> Riwayat Scan Hari Ini</h3>
                <div id="recentScansList"></div>
            </div>
        </div>
    `;
    
    document.getElementById('contentArea').innerHTML = html;
    loadRecentScans();
}

function openAttendanceForSchedule(scheduleId) {
    const schedule = DataManager.getSchedules().find(s => s.id === scheduleId);
    if (!schedule) return;
    
    const subject = DataManager.getSubjectById(schedule.subjectId);
    const classData = DataManager.getClassById(schedule.classId);
    const students = DataManager.getStudentsByClass(schedule.classId);
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'scheduleAttendanceModal';
    
    modal.innerHTML = `
        <div class="modal-content large-modal">
            <div class="modal-header">
                <h3><i class="fas fa-check-square"></i> Absensi ${subject?.name} - ${classData?.name}</h3>
                <button class="modal-close" onclick="closeScheduleAttendanceModal()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="attendance-info-bar">
                    <span><i class="fas fa-users"></i> Total Siswa: ${students.length}</span>
                    <span><i class="fas fa-clock"></i> ${schedule.startTime} - ${schedule.endTime}</span>
                </div>
                
                <div class="attendance-actions">
                    <button class="btn btn-success" onclick="markAllPresent('${schedule.classId}')">
                        <i class="fas fa-check-double"></i> Tandai Semua Hadir
                    </button>
                    <button class="btn btn-primary" onclick="openScannerForClass('${schedule.classId}')">
                        <i class="fas fa-qrcode"></i> Scan QR Code
                    </button>
                </div>
                
                <div class="attendance-table-wrapper">
                    <table class="attendance-table">
                        <thead>
                            <tr>
                                <th>No</th>
                                <th>Foto</th>
                                <th>NIS</th>
                                <th>Nama Siswa</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody id="scheduleAttendanceList">
                            ${students.map((student, idx) => {
                                const hasAttended = DataManager.hasAttendedToday(student.id);
                                const todayAttendance = DataManager.getAttendanceByDate(new Date().toDateString());
                                const studentRecord = todayAttendance.find(a => a.studentId === student.id);
                                
                                return `
                                    <tr>
                                        <td>${idx + 1}</td>
                                        <td><img src="${student.photo}" class="student-photo-sm"></td>
                                        <td>${student.nis}</td>
                                        <td>${student.name}</td>
                                        <td>
                                            <select class="status-select" onchange="updateAttendanceStatus('${student.id}', this.value)" 
                                                ${hasAttended && studentRecord ? '' : ''}>
                                                <option value="Hadir" ${studentRecord?.status === 'Hadir' ? 'selected' : ''}>✅ Hadir</option>
                                                <option value="Izin" ${studentRecord?.status === 'Izin' ? 'selected' : ''}>📝 Izin</option>
                                                <option value="Sakit" ${studentRecord?.status === 'Sakit' ? 'selected' : ''}>🤒 Sakit</option>
                                                <option value="Alpa" ${!studentRecord || studentRecord?.status === 'Alpa' ? 'selected' : ''}>❌ Alpa</option>
                                            </select>
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" onclick="closeScheduleAttendanceModal()">Tutup</button>
                <button class="btn btn-primary" onclick="saveScheduleAttendance('${schedule.classId}')">
                    <i class="fas fa-save"></i> Simpan Absensi
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function closeScheduleAttendanceModal() {
    const modal = document.getElementById('scheduleAttendanceModal');
    if (modal) modal.remove();
}

function markAllPresent(classId) {
    const students = DataManager.getStudentsByClass(classId);
    students.forEach(student => {
        updateAttendanceStatus(student.id, 'Hadir');
    });
    showNotification('Semua siswa ditandai hadir', 'success');
}

function updateAttendanceStatus(studentId, status) {
    const now = new Date();
    const today = now.toDateString();
    const todayAttendance = DataManager.getAttendanceByDate(today);
    let existing = todayAttendance.find(a => a.studentId === studentId);
    
    if (existing) {
        existing.status = status;
        if (status !== 'Alpa') {
            existing.checkIn = existing.checkIn || now.toISOString();
            existing.checkInTime = existing.checkInTime || now.toTimeString().substr(0, 5);
        }
        DataManager.saveAttendance(existing);
    } else {
        const record = {
            id: generateId(),
            studentId: studentId,
            date: now.toISOString(),
            checkIn: status !== 'Alpa' ? now.toISOString() : null,
            checkInTime: status !== 'Alpa' ? now.toTimeString().substr(0, 5) : null,
            checkOut: null,
            checkOutTime: null,
            status: status
        };
        DataManager.saveAttendance(record);
    }
}

function saveScheduleAttendance(classId) {
    showNotification('Absensi berhasil disimpan!', 'success');
    closeScheduleAttendanceModal();
    loadRecentScans();
}

function openManualAttendanceModal() {
    const classes = DataManager.getClasses();
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'manualAttendanceModal';
    
    modal.innerHTML = `
        <div class="modal-content large-modal" style="max-width: 900px;">
            <div class="modal-header">
                <h3><i class="fas fa-edit"></i> Absensi Manual</h3>
                <button class="modal-close" onclick="closeManualAttendanceModal()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <form id="manualAttendanceForm">
                    <div class="form-group">
                        <label><i class="fas fa-school"></i> Pilih Kelas</label>
                        <select id="manualClassSelect" class="form-control" onchange="loadStudentsTableForManual()" required>
                            <option value="">-- Pilih Kelas --</option>
                            ${classes.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                        </select>
                    </div>
                    
                    <div id="studentTableForManual" class="hidden">
                        <div class="attendance-info-bar" style="margin-bottom: 15px;">
                            <span id="manualStudentCount"><i class="fas fa-users"></i> Total Siswa: 0</span>
                        </div>
                        
                        <div class="attendance-actions" style="margin-bottom: 15px;">
                            <button type="button" class="btn btn-success btn-sm" onclick="markAllPresentManual()">
                                <i class="fas fa-check-double"></i> Tandai Semua Hadir
                            </button>
                        </div>
                        
                        <div class="attendance-table-wrapper" style="max-height: 400px; overflow-y: auto;">
                            <table class="attendance-table">
                                <thead>
                                    <tr>
                                        <th style="width: 50px;">No</th>
                                        <th style="width: 80px;">Foto</th>
                                        <th style="width: 120px;">NIS</th>
                                        <th>Nama Siswa</th>
                                        <th style="width: 150px;">Status</th>
                                        <th style="width: 200px;">Keterangan</th>
                                    </tr>
                                </thead>
                                <tbody id="manualStudentTableBody">
                                </tbody>
                            </table>
                        </div>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" onclick="closeManualAttendanceModal()">Batal</button>
                <button class="btn btn-primary" onclick="saveAllManualAttendance()">
                    <i class="fas fa-save"></i> Simpan Semua Absensi
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function loadStudentsTableForManual() {
    const classId = document.getElementById('manualClassSelect').value;
    if (!classId) {
        document.getElementById('studentTableForManual').classList.add('hidden');
        return;
    }
    
    const students = DataManager.getStudentsByClass(classId);
    const tbody = document.getElementById('manualStudentTableBody');
    const today = new Date().toDateString();
    const todayAttendance = DataManager.getAttendanceByDate(today);
    
    document.getElementById('manualStudentCount').innerHTML = `<i class="fas fa-users"></i> Total Siswa: ${students.length}`;
    
    let html = '';
    students.forEach((student, idx) => {
        const existingRecord = todayAttendance.find(a => a.studentId === student.id);
        const currentStatus = existingRecord?.status || 'Alpa';
        const currentNotes = existingRecord?.notes || '';
        
        html += `
            <tr>
                <td>${idx + 1}</td>
                <td><img src="${student.photo}" class="student-photo-sm" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;"></td>
                <td>${student.nis}</td>
                <td><strong>${student.name}</strong></td>
                <td>
                    <select class="status-select-manual form-control" data-student-id="${student.id}" style="padding: 5px; font-size: 14px;">
                        <option value="Hadir" ${currentStatus === 'Hadir' ? 'selected' : ''}>✅ Hadir</option>
                        <option value="Izin" ${currentStatus === 'Izin' ? 'selected' : ''}>📝 Izin</option>
                        <option value="Sakit" ${currentStatus === 'Sakit' ? 'selected' : ''}>🤒 Sakit</option>
                        <option value="Alpa" ${currentStatus === 'Alpa' ? 'selected' : ''}>❌ Alpa</option>
                    </select>
                </td>
                <td>
                    <input type="text" class="notes-input-manual form-control" data-student-id="${student.id}" 
                           placeholder="Keterangan..." value="${currentNotes}" 
                           style="padding: 5px; font-size: 14px;">
                </td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
    document.getElementById('studentTableForManual').classList.remove('hidden');
}

function markAllPresentManual() {
    const selects = document.querySelectorAll('.status-select-manual');
    selects.forEach(select => {
        select.value = 'Hadir';
    });
    showNotification('Semua siswa ditandai hadir', 'success');
}

function saveAllManualAttendance() {
    const classId = document.getElementById('manualClassSelect').value;
    if (!classId) {
        showNotification('Pilih kelas terlebih dahulu!', 'warning');
        return;
    }
    
    const selects = document.querySelectorAll('.status-select-manual');
    const now = new Date();
    const today = now.toDateString();
    const todayAttendance = DataManager.getAttendanceByDate(today);
    
    let savedCount = 0;
    
    selects.forEach(select => {
        const studentId = select.getAttribute('data-student-id');
        const status = select.value;
        const notesInput = document.querySelector(`.notes-input-manual[data-student-id="${studentId}"]`);
        const notes = notesInput ? notesInput.value : '';
        
        const student = DataManager.getStudentById(studentId);
        let existing = todayAttendance.find(a => a.studentId === studentId);
        
        if (existing) {
            // Update existing record
            existing.status = status;
            existing.notes = notes;
            if (status !== 'Alpa' && !existing.checkIn) {
                existing.checkIn = now.toISOString();
                existing.checkInTime = now.toTimeString().substr(0, 5);
            }
            DataManager.saveAttendance(existing);
        } else {
            // Create new record
            const record = {
                id: generateId(),
                studentId: studentId,
                date: now.toISOString(),
                checkIn: status !== 'Alpa' ? now.toISOString() : null,
                checkInTime: status !== 'Alpa' ? now.toTimeString().substr(0, 5) : null,
                checkOut: null,
                checkOutTime: null,
                status: status,
                notes: notes,
                manualEntry: true
            };
            DataManager.saveAttendance(record);
        }
        savedCount++;
    });
    
    showNotification(`Absensi ${savedCount} siswa berhasil disimpan!`, 'success');
    closeManualAttendanceModal();
    loadRecentScans();
}

function closeManualAttendanceModal() {
    const modal = document.getElementById('manualAttendanceModal');
    if (modal) modal.remove();
}

function openScannerModal() {
    document.getElementById('scannerModal').classList.remove('hidden');
    startScanner();
}

function closeScannerModal() {
    document.getElementById('scannerModal').classList.add('hidden');
    stopScanner();
}

function startScanner() {
    const config = { fps: 10, qrbox: { width: 250, height: 250 } };
    
    html5QrCode = new Html5Qrcode("qr-reader");
    
    html5QrCode.start(
        { facingMode: "environment" },
        config,
        onScanSuccess,
        onScanError
    ).catch(err => {
        console.error('Scanner error:', err);
        showNotification('Tidak dapat mengakses kamera. Pastikan izin kamera sudah diberikan.', 'danger');
    });
}

function stopScanner() {
    if (html5QrCode) {
        html5QrCode.stop().then(() => {
            html5QrCode.clear();
        }).catch(err => {
            console.error('Stop scanner error:', err);
        });
    }
}

function onScanSuccess(decodedText) {
    const qrData = parseQRData(decodedText);
    
    if (!qrData) {
        showScanResult('❌ QR Code tidak valid!', 'error');
        return;
    }
    
    // Validate barcode uniqueness
    const student = DataManager.getStudentByBarcode(decodedText);
    
    if (!student) {
        showScanResult('❌ QR Code tidak terdaftar dalam sistem!', 'error');
        return;
    }
    
    // Check if already attended today
    if (DataManager.hasAttendedToday(student.id)) {
        const todayAttendance = DataManager.getAttendanceByDate(new Date().toDateString());
        const record = todayAttendance.find(a => a.studentId === student.id);
        
        if (record && record.checkOut) {
            showScanResult(`
                <i class="fas fa-info-circle fa-3x"></i>
                <h4>Sudah Absen Lengkap</h4>
                <p><strong>${student.name}</strong> sudah melakukan check in dan check out hari ini.</p>
                <small>Check in: ${record.checkInTime} | Check out: ${record.checkOutTime}</small>
            `, 'error');
            return;
        }
    }
    
    processAttendance(student);
}

function onScanError(error) {
    // Silent error - normal scanning behavior
}

function processAttendance(student) {
    const now = new Date();
    const today = now.toDateString();
    const currentTime = now.toTimeString().substr(0, 5);
    const settings = DataManager.getSettings();
    
    // Check if already checked in today
    const todayAttendance = DataManager.getAttendanceByDate(today);
    const existing = todayAttendance.find(a => a.studentId === student.id);
    
    if (existing && existing.checkIn && !existing.checkOut) {
        // Check out
        existing.checkOut = now.toISOString();
        existing.checkOutTime = currentTime;
        DataManager.saveAttendance(existing);
        
        showScanResult(`
            <i class="fas fa-door-open fa-3x"></i>
            <h4>Check Out Berhasil!</h4>
            <p><strong>${student.name}</strong></p>
            <p>Kelas: ${DataManager.getClassById(student.classId)?.name}</p>
            <p>Waktu Pulang: ${formatTime(now)}</p>
            <p class="text-success">Selamat beristirahat! 👋</p>
        `, 'success');
        
    } else if (!existing) {
        // Check in
        const status = getAttendanceStatus(now, settings);
        
        const record = {
            id: generateId(),
            studentId: student.id,
            date: now.toISOString(),
            checkIn: now.toISOString(),
            checkInTime: currentTime,
            checkOut: null,
            checkOutTime: null,
            status: status
        };
        
        DataManager.saveAttendance(record);
        
        const statusIcon = status === 'Hadir' ? '✅' : '⏰';
        const statusColor = status === 'Hadir' ? 'text-success' : 'text-warning';
        const message = status === 'Hadir' 
            ? 'Tepat waktu! Semangat belajar hari ini! 📚' 
            : 'Anda terlambat. Usahakan datang lebih awal ya! 🙏';
        
        showScanResult(`
            <i class="fas fa-check-circle fa-3x"></i>
            <h4>Check In Berhasil!</h4>
            <p><strong>${student.name}</strong></p>
            <p>Kelas: ${DataManager.getClassById(student.classId)?.name}</p>
            <p>Waktu Masuk: ${formatTime(now)}</p>
            <p class="badge badge-${status === 'Hadir' ? 'success' : 'warning'}">${statusIcon} ${status}</p>
            <p class="${statusColor}">${message}</p>
        `, 'success');
    }
    
    // Reload recent scans
    setTimeout(() => {
        loadRecentScans();
    }, 2000);
}

function showScanResult(message, type) {
    const resultDiv = document.getElementById('scanResult');
    resultDiv.className = `scan-result ${type}`;
    resultDiv.innerHTML = message;
    resultDiv.classList.remove('hidden');
    
    setTimeout(() => {
        resultDiv.classList.add('hidden');
    }, 5000);
}

function loadRecentScans() {
    const container = document.getElementById('recentScansList');
    if (!container) return;
    
    const today = new Date().toDateString();
    const todayAttendance = DataManager.getAttendanceByDate(today);
    
    if (todayAttendance.length === 0) {
        container.innerHTML = '<p class="empty-state">Belum ada scan hari ini</p>';
        return;
    }
    
    // Sort by most recent
    todayAttendance.sort((a, b) => new Date(b.checkIn || b.date) - new Date(a.checkIn || a.date));
    
    let html = '<div class="recent-scans-list">';
    todayAttendance.slice(0, 10).forEach(record => {
        const student = DataManager.getStudentById(record.studentId);
        if (!student) return;
        
        const classData = DataManager.getClassById(student.classId);
        
        html += `
            <div class="scan-item">
                <img src="${student.photo}" alt="${student.name}" class="scan-item-photo">
                <div class="scan-item-info">
                    <strong>${student.name}</strong>
                    <small>${classData?.name || '-'}</small>
                </div>
                <div class="scan-item-time">
                    <span class="badge badge-${record.status === 'Hadir' ? 'success' : record.status === 'Terlambat' ? 'warning' : record.status === 'Izin' ? 'info' : record.status === 'Sakit' ? 'warning' : 'danger'}">
                        ${record.status}
                    </span>
                    <small>${record.checkInTime || '-'}</small>
                </div>
            </div>
        `;
    });
    html += '</div>';
    
    container.innerHTML = html;
}

// Load attendance list page
function loadAttendancePage() {
    const isAdmin = hasPermission('all');
    
    const html = `
        <div class="table-container">
            <div class="table-header">
                <h2 class="table-title"><i class="fas fa-calendar-check"></i> Data Absensi</h2>
                <div class="table-actions">
                    <input type="date" id="attendanceDate" class="form-control" value="${new Date().toISOString().split('T')[0]}">
                    <button class="btn btn-primary" onclick="loadAttendanceData()">
                        <i class="fas fa-search"></i> Tampilkan
                    </button>
                    <button class="btn btn-success" onclick="exportAttendanceCSV()">
                        <i class="fas fa-file-excel"></i> Export CSV
                    </button>
                </div>
            </div>
            
            <div id="attendanceTableContainer"></div>
        </div>
    `;
    
    document.getElementById('contentArea').innerHTML = html;
    loadAttendanceData();
}

function loadAttendanceData() {
    const dateInput = document.getElementById('attendanceDate');
    const selectedDate = dateInput ? new Date(dateInput.value) : new Date();
    const isAdmin = hasPermission('all');
    
    const container = document.getElementById('attendanceTableContainer');
    if (!container) return;
    
    const attendance = DataManager.getAttendanceByDate(selectedDate);
    const students = DataManager.getStudents();
    
    let html = `
        <div class="attendance-summary">
            <div class="summary-item success">
                <i class="fas fa-check-circle"></i>
                <div>
                    <strong>${attendance.filter(a => a.status === 'Hadir').length}</strong>
                    <span>Hadir</span>
                </div>
            </div>
            <div class="summary-item warning">
                <i class="fas fa-clock"></i>
                <div>
                    <strong>${attendance.filter(a => a.status === 'Terlambat').length}</strong>
                    <span>Terlambat</span>
                </div>
            </div>
            <div class="summary-item info">
                <i class="fas fa-file-medical"></i>
                <div>
                    <strong>${attendance.filter(a => a.status === 'Sakit').length}</strong>
                    <span>Sakit</span>
                </div>
            </div>
            <div class="summary-item primary">
                <i class="fas fa-file-alt"></i>
                <div>
                    <strong>${attendance.filter(a => a.status === 'Izin').length}</strong>
                    <span>Izin</span>
                </div>
            </div>
            <div class="summary-item danger">
                <i class="fas fa-times-circle"></i>
                <div>
                    <strong>${students.length - attendance.filter(a => a.status !== 'Alpa').length}</strong>
                    <span>Alpa</span>
                </div>
            </div>
        </div>
        
        <table id="attendanceTable">
            <thead>
                <tr>
                    <th>No</th>
                    <th>NIS</th>
                    <th>Nama Siswa</th>
                    <th>Kelas</th>
                    <th>Check In</th>
                    <th>Check Out</th>
                    <th>Status</th>
                    ${isAdmin ? '<th>Aksi</th>' : ''}
                </tr>
            </thead>
            <tbody>
    `;
    
    attendance.forEach((record, i) => {
        const student = DataManager.getStudentById(record.studentId);
        if (!student) return;
        
        const classData = DataManager.getClassById(student.classId);
        
        html += `
            <tr>
                <td>${i + 1}</td>
                <td>${student.nis}</td>
                <td><strong>${student.name}</strong></td>
                <td>${classData?.name || '-'}</td>
                <td>${record.checkInTime || '-'}</td>
                <td>${record.checkOutTime || '-'}</td>
                <td>
                    <span class="badge badge-${record.status === 'Hadir' ? 'success' : record.status === 'Terlambat' ? 'warning' : record.status === 'Izin' ? 'info' : record.status === 'Sakit' ? 'warning' : 'danger'}">
                        ${record.status}
                    </span>
                </td>
                ${isAdmin ? `
                    <td class="action-buttons">
                        <button class="btn-sm btn-warning" onclick="editAttendance('${record.id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-sm btn-danger" onclick="deleteAttendanceRecord('${record.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                ` : ''}
            </tr>
        `;
    });
    
    html += `
            </tbody>
        </table>
    `;
    
    container.innerHTML = html;
}

function editAttendance(attendanceId) {
    const attendance = DataManager.getAttendance().find(a => a.id === attendanceId);
    if (!attendance) return;
    
    const student = DataManager.getStudentById(attendance.studentId);
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-edit"></i> Edit Absensi</h3>
                <button class="modal-close" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <p><strong>Siswa:</strong> ${student.name} (${student.nis})</p>
                <p><strong>Tanggal:</strong> ${new Date(attendance.date).toLocaleDateString('id-ID')}</p>
                
                <div class="form-group">
                    <label>Status</label>
                    <select id="editStatus" class="form-control">
                        <option value="Hadir" ${attendance.status === 'Hadir' ? 'selected' : ''}>Hadir</option>
                        <option value="Izin" ${attendance.status === 'Izin' ? 'selected' : ''}>Izin</option>
                        <option value="Sakit" ${attendance.status === 'Sakit' ? 'selected' : ''}>Sakit</option>
                        <option value="Alpa" ${attendance.status === 'Alpa' ? 'selected' : ''}>Alpa</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label>Keterangan</label>
                    <textarea id="editNotes" class="form-control" rows="3">${attendance.notes || ''}</textarea>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" onclick="this.closest('.modal').remove()">Batal</button>
                <button class="btn btn-primary" onclick="saveEditAttendance('${attendanceId}')">
                    Simpan Perubahan
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function saveEditAttendance(attendanceId) {
    const status = document.getElementById('editStatus').value;
    const notes = document.getElementById('editNotes').value;
    
    const attendance = DataManager.getAttendance().find(a => a.id === attendanceId);
    if (attendance) {
        attendance.status = status;
        attendance.notes = notes;
        DataManager.saveAttendance(attendance);
        
        showNotification('Absensi berhasil diperbarui', 'success');
        document.querySelector('.modal').remove();
        loadAttendanceData();
    }
}

function deleteAttendanceRecord(attendanceId) {
    if (confirmDialog('Hapus data absensi ini?')) {
        DataManager.deleteAttendance(attendanceId);
        showNotification('Data absensi berhasil dihapus', 'success');
        loadAttendanceData();
    }
}

function exportAttendanceCSV() {
    const dateInput = document.getElementById('attendanceDate');
    const selectedDate = dateInput ? new Date(dateInput.value) : new Date();
    const attendance = DataManager.getAttendanceByDate(selectedDate);
    
    const data = attendance.map((record, i) => {
        const student = DataManager.getStudentById(record.studentId);
        const classData = student ? DataManager.getClassById(student.classId) : null;
        
        return {
            No: i + 1,
            NIS: student?.nis || '-',
            Nama: student?.name || '-',
            Kelas: classData?.name || '-',
            'Check In': record.checkInTime || '-',
            'Check Out': record.checkOutTime || '-',
            Status: record.status,
            Keterangan: record.notes || '-'
        };
    });
    
    const dateStr = selectedDate.toISOString().split('T')[0];
    exportToCSV(data, `Absensi_${dateStr}`);
}
