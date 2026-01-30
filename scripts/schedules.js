// Schedules Management Module - Admin Only
function loadSchedulesPage() {
    if (!hasPermission('all')) {
        showNotification('Anda tidak memiliki akses ke halaman ini', 'danger');
        loadDashboard();
        return;
    }
    
    const schedules = DataManager.getSchedules();
    const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    
    let html = `<div class="schedules-container animated-fade-in">
        <div class="table-header">
            <h2 class="table-title"><i class="fas fa-calendar-alt"></i> Jadwal Mengajar</h2>
            <div class="table-actions">
                <div class="search-box">
                    <i class="fas fa-search"></i>
                    <input type="text" id="searchSchedule" placeholder="Cari jadwal..." oninput="filterScheduleTable()">
                </div>
                <select id="filterDay" class="form-control" onchange="filterScheduleByDay()" style="width: auto; display: inline-block;">
                    <option value="">Semua Hari</option>
                    ${days.map(d => `<option value="${d}">${d}</option>`).join('')}
                </select>
                <button class="btn btn-primary animated-btn" onclick="showAddScheduleModal()">
                    <i class="fas fa-plus"></i> Tambah Jadwal
                </button>
            </div>
        </div>
        
        <div class="schedule-tabs">
            ${days.map(day => `
                <button class="schedule-tab animated-btn ${day === 'Senin' ? 'active' : ''}" 
                    onclick="switchScheduleDay('${day}')" data-day="${day}">
                    ${day}
                </button>
            `).join('')}
        </div>
        
        <div id="scheduleContent"></div>
    </div>`;
    
    document.getElementById('contentArea').innerHTML = html;
    renderScheduleForDay('Senin');
}

function switchScheduleDay(day) {
    // Update active tab
    document.querySelectorAll('.schedule-tab').forEach(tab => {
        tab.classList.remove('active');
        if (tab.dataset.day === day) {
            tab.classList.add('active');
        }
    });
    
    renderScheduleForDay(day);
}

function renderScheduleForDay(day) {
    const schedules = DataManager.getSchedulesByDay(day);
    const container = document.getElementById('scheduleContent');
    
    if (schedules.length === 0) {
        container.innerHTML = `
            <div class="empty-state animated-fade-in">
                <i class="fas fa-calendar-times fa-3x"></i>
                <p>Belum ada jadwal untuk hari ${day}</p>
                <button class="btn btn-primary animated-btn" onclick="showAddScheduleModal('${day}')">
                    <i class="fas fa-plus"></i> Tambah Jadwal
                </button>
            </div>
        `;
        return;
    }
    
    // Sort by period
    schedules.sort((a, b) => a.period - b.period);
    
    let html = `<div class="table-container animated-fade-in">
        <table id="scheduleTable">
            <thead>
                <tr>
                    <th>Jam Ke</th>
                    <th>Waktu</th>
                    <th>Guru</th>
                    <th>Mata Pelajaran</th>
                    <th>Kelas</th>
                    <th>Aksi</th>
                </tr>
            </thead>
            <tbody>`;
    
    schedules.forEach(sch => {
        const teacher = DataManager.getTeacherById(sch.teacherId);
        const subject = DataManager.getSubjectById(sch.subjectId);
        const classData = DataManager.getClassById(sch.classId);
        
        html += `<tr class="animated-row">
            <td><strong>${sch.period}</strong></td>
            <td>${sch.startTime} - ${sch.endTime}</td>
            <td>${teacher?.name || '-'}</td>
            <td>${subject?.name || '-'}</td>
            <td>${classData?.name || '-'}</td>
            <td class="action-buttons">
                <button class="btn-sm btn-warning animated-btn" onclick="editSchedule('${sch.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-sm btn-danger animated-btn" onclick="deleteSchedule('${sch.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>`;
    });
    
    html += `</tbody></table></div>`;
    container.innerHTML = html;
}

function showAddScheduleModal(preselectedDay = null) {
    const teachers = DataManager.getTeachers();
    const subjects = DataManager.getSubjects();
    const classes = DataManager.getClasses();
    const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    
    const modal = document.createElement('div');
    modal.className = 'modal animated-fade-in';
    modal.innerHTML = `
        <div class="modal-content large-modal animated-scale-in">
            <div class="modal-header">
                <h3><i class="fas fa-plus"></i> Tambah Jadwal Baru</h3>
                <button class="modal-close animated-btn" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <form id="addScheduleForm">
                    <div class="form-row">
                        <div class="form-group">
                            <label>Hari</label>
                            <select id="scheduleDay" class="form-control" required>
                                ${days.map(d => `
                                    <option value="${d}" ${preselectedDay === d ? 'selected' : ''}>${d}</option>
                                `).join('')}
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Jam Ke</label>
                            <input type="number" id="schedulePeriod" class="form-control" min="1" max="10" value="1" required>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>Waktu Mulai</label>
                            <input type="time" id="scheduleStartTime" class="form-control" value="07:15" required>
                        </div>
                        <div class="form-group">
                            <label>Waktu Selesai</label>
                            <input type="time" id="scheduleEndTime" class="form-control" value="08:45" required>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label>Guru</label>
                        <select id="scheduleTeacher" class="form-control" required>
                            <option value="">-- Pilih Guru --</option>
                            ${teachers.map(t => `<option value="${t.id}">${t.name}</option>`).join('')}
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label>Mata Pelajaran</label>
                        <select id="scheduleSubject" class="form-control" required>
                            <option value="">-- Pilih Mata Pelajaran --</option>
                            ${subjects.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label>Kelas</label>
                        <select id="scheduleClass" class="form-control" required>
                            <option value="">-- Pilih Kelas --</option>
                            ${classes.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                        </select>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary animated-btn" onclick="this.closest('.modal').remove()">Batal</button>
                <button class="btn btn-primary animated-btn" onclick="saveNewSchedule()">
                    <i class="fas fa-save"></i> Simpan Jadwal
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function saveNewSchedule() {
    const day = document.getElementById('scheduleDay').value;
    const period = parseInt(document.getElementById('schedulePeriod').value);
    const startTime = document.getElementById('scheduleStartTime').value;
    const endTime = document.getElementById('scheduleEndTime').value;
    const teacherId = document.getElementById('scheduleTeacher').value;
    const subjectId = document.getElementById('scheduleSubject').value;
    const classId = document.getElementById('scheduleClass').value;
    
    if (!day || !period || !startTime || !endTime || !teacherId || !subjectId || !classId) {
        showNotification('Lengkapi semua field!', 'danger');
        return;
    }
    
    // Check for conflicts
    const schedules = DataManager.getSchedulesByDay(day);
    const conflict = schedules.find(s => 
        s.period === period && (s.teacherId === teacherId || s.classId === classId)
    );
    
    if (conflict) {
        showNotification('Bentrok! Guru atau kelas sudah memiliki jadwal di jam yang sama.', 'danger');
        return;
    }
    
    const newSchedule = {
        id: generateId(),
        day: day,
        period: period,
        startTime: startTime,
        endTime: endTime,
        teacherId: teacherId,
        subjectId: subjectId,
        classId: classId
    };
    
    DataManager.saveSchedule(newSchedule);
    showNotification('Jadwal berhasil ditambahkan!', 'success');
    document.querySelector('.modal').remove();
    loadSchedulesPage();
}

function editSchedule(scheduleId) {
    const schedule = DataManager.getSchedules().find(s => s.id === scheduleId);
    if (!schedule) return;
    
    const teachers = DataManager.getTeachers();
    const subjects = DataManager.getSubjects();
    const classes = DataManager.getClasses();
    const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    
    const modal = document.createElement('div');
    modal.className = 'modal animated-fade-in';
    modal.innerHTML = `
        <div class="modal-content large-modal animated-scale-in">
            <div class="modal-header">
                <h3><i class="fas fa-edit"></i> Edit Jadwal</h3>
                <button class="modal-close animated-btn" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <form id="editScheduleForm">
                    <div class="form-row">
                        <div class="form-group">
                            <label>Hari</label>
                            <select id="editScheduleDay" class="form-control" required>
                                ${days.map(d => `
                                    <option value="${d}" ${schedule.day === d ? 'selected' : ''}>${d}</option>
                                `).join('')}
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Jam Ke</label>
                            <input type="number" id="editSchedulePeriod" class="form-control" min="1" max="10" value="${schedule.period}" required>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>Waktu Mulai</label>
                            <input type="time" id="editScheduleStartTime" class="form-control" value="${schedule.startTime}" required>
                        </div>
                        <div class="form-group">
                            <label>Waktu Selesai</label>
                            <input type="time" id="editScheduleEndTime" class="form-control" value="${schedule.endTime}" required>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label>Guru</label>
                        <select id="editScheduleTeacher" class="form-control" required>
                            <option value="">-- Pilih Guru --</option>
                            ${teachers.map(t => `
                                <option value="${t.id}" ${schedule.teacherId === t.id ? 'selected' : ''}>${t.name}</option>
                            `).join('')}
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label>Mata Pelajaran</label>
                        <select id="editScheduleSubject" class="form-control" required>
                            <option value="">-- Pilih Mata Pelajaran --</option>
                            ${subjects.map(s => `
                                <option value="${s.id}" ${schedule.subjectId === s.id ? 'selected' : ''}>${s.name}</option>
                            `).join('')}
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label>Kelas</label>
                        <select id="editScheduleClass" class="form-control" required>
                            <option value="">-- Pilih Kelas --</option>
                            ${classes.map(c => `
                                <option value="${c.id}" ${schedule.classId === c.id ? 'selected' : ''}>${c.name}</option>
                            `).join('')}
                        </select>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary animated-btn" onclick="this.closest('.modal').remove()">Batal</button>
                <button class="btn btn-primary animated-btn" onclick="saveEditSchedule('${scheduleId}')">
                    <i class="fas fa-save"></i> Simpan Perubahan
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function saveEditSchedule(scheduleId) {
    const day = document.getElementById('editScheduleDay').value;
    const period = parseInt(document.getElementById('editSchedulePeriod').value);
    const startTime = document.getElementById('editScheduleStartTime').value;
    const endTime = document.getElementById('editScheduleEndTime').value;
    const teacherId = document.getElementById('editScheduleTeacher').value;
    const subjectId = document.getElementById('editScheduleSubject').value;
    const classId = document.getElementById('editScheduleClass').value;
    
    const schedules = DataManager.getSchedules();
    const schedule = schedules.find(s => s.id === scheduleId);
    
    if (schedule) {
        // Check for conflicts (excluding current schedule)
        const conflict = schedules.find(s => 
            s.id !== scheduleId &&
            s.day === day &&
            s.period === period && 
            (s.teacherId === teacherId || s.classId === classId)
        );
        
        if (conflict) {
            showNotification('Bentrok! Guru atau kelas sudah memiliki jadwal di jam yang sama.', 'danger');
            return;
        }
        
        schedule.day = day;
        schedule.period = period;
        schedule.startTime = startTime;
        schedule.endTime = endTime;
        schedule.teacherId = teacherId;
        schedule.subjectId = subjectId;
        schedule.classId = classId;
        
        DataManager.saveSchedule(schedule);
        showNotification('Jadwal berhasil diperbarui!', 'success');
        document.querySelector('.modal').remove();
        loadSchedulesPage();
    }
}

function deleteSchedule(scheduleId) {
    if (confirmDialog('Hapus jadwal ini?')) {
        DataManager.deleteSchedule(scheduleId);
        showNotification('Jadwal berhasil dihapus!', 'success');
        loadSchedulesPage();
    }
}

function filterScheduleByDay() {
    const day = document.getElementById('filterDay').value;
    if (day) {
        switchScheduleDay(day);
    } else {
        renderScheduleForDay('Senin');
    }
}

function filterScheduleTable() {
    const searchTerm = document.getElementById('searchSchedule').value.toLowerCase();
    const table = document.getElementById('scheduleTable');
    if (!table) return;
    
    const rows = table.getElementsByTagName('tr');
    
    for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        const text = row.textContent.toLowerCase();
        
        if (text.includes(searchTerm)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    }
}
