// Classes.js is included in teachers.js
// Subjects.js is included in teachers.js

// Journal Module
function loadJournalPage() {
    const userInfo = getCurrentUserInfo();
    
    // Kepsek hanya bisa monitoring, tidak bisa buat jurnal
    const canCreateJournal = userInfo.role === 'guru' || userInfo.role === 'wali' || userInfo.role === 'admin';
    
    const html = `<div class="journal-container">
        <div class="table-header">
            <h2 class="table-title"><i class="fas fa-book-open"></i> ${userInfo.role === 'kepsek' ? 'Monitoring Jurnal Guru' : 'Jurnal Mengajar'}</h2>
            ${canCreateJournal ? `
                <button class="btn btn-primary" onclick="showAddJournalModal()">
                    <i class="fas fa-plus"></i> Buat Jurnal Baru
                </button>
            ` : ''}
        </div>
        <div id="journalListContainer"></div>
    </div>`;
    
    document.getElementById('contentArea').innerHTML = html;
    renderJournalList();
}

function renderJournalList() {
    const container = document.getElementById('journalListContainer');
    const userInfo = getCurrentUserInfo();
    let journal = [];
    
    // Kepsek dan admin bisa lihat semua jurnal
    if (userInfo.role === 'admin' || userInfo.role === 'kepsek') {
        journal = DataManager.getJournal();
    } else {
        journal = DataManager.getJournalByTeacher(userInfo.teacher?.id || '');
    }
    
    journal.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    if (journal.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-book-open empty-state-icon"></i><h3>Belum Ada Jurnal</h3><p>Belum ada jurnal mengajar yang tersedia</p></div>';
        return;
    }
    
    let html = '<div class="journal-list">';
    journal.forEach(j => {
        const teacher = DataManager.getTeacherById(j.teacherId);
        const classData = DataManager.getClassById(j.classId);
        const subject = DataManager.getSubjectById(j.subjectId);
        
        // Hanya guru pemilik jurnal dan admin yang bisa hapus
        const canDelete = (userInfo.role === 'admin') || 
                         (userInfo.teacher?.id === j.teacherId);
        
        html += `<div class="journal-card">
            <div class="journal-header">
                <div>
                    <h3>${subject?.name || 'N/A'} - ${classData?.name || 'N/A'}</h3>
                    <p><i class="fas fa-calendar"></i> ${formatDate(j.date)}</p>
                    <p><i class="fas fa-chalkboard-teacher"></i> ${teacher?.name || 'N/A'}</p>
                </div>
                <div class="action-buttons">
                    <button class="btn-sm btn-info" onclick="viewJournal('${j.id}')"><i class="fas fa-eye"></i></button>
                    ${canDelete ? `<button class="btn-sm btn-danger" onclick="deleteJournal('${j.id}')"><i class="fas fa-trash"></i></button>` : ''}
                </div>
            </div>
            <div class="journal-body">
                <p><strong>Materi:</strong> ${truncateText(j.material, 100)}</p>
                ${j.classActivity ? `<p><strong>Situasi Kelas:</strong> ${truncateText(j.classActivity, 80)}</p>` : ''}
                <p><strong>Hadir:</strong> ${j.presentStudents?.length || 0} siswa</p>
            </div>
        </div>`;
    });
    html += '</div>';
    
    container.innerHTML = html;
}

function showAddJournalModal() {
    const userInfo = getCurrentUserInfo();
    const classes = DataManager.getClasses();
    const subjects = DataManager.getSubjects();
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `<div class="modal-content" style="max-width: 700px;">
        <div class="modal-header">
            <h3><i class="fas fa-plus"></i> Buat Jurnal Mengajar Baru</h3>
            <button class="modal-close" onclick="this.closest('.modal').remove()"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
            <form id="journalForm">
                <div class="form-row">
                    <div class="form-group">
                        <label>Tanggal</label>
                        <input type="date" id="journalDate" value="${new Date().toISOString().split('T')[0]}" required>
                    </div>
                    <div class="form-group">
                        <label>Kelas</label>
                        <select id="journalClass" onchange="loadStudentsForJournal()" required>
                            <option value="">Pilih Kelas</option>
                            ${classes.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label>Mata Pelajaran</label>
                    <select id="journalSubject" required>
                        <option value="">Pilih Mata Pelajaran</option>
                        ${subjects.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Materi Pembelajaran</label>
                    <textarea id="journalMaterial" placeholder="Tulis materi yang diajarkan..." rows="3" required></textarea>
                </div>
                <div class="form-group">
                    <label>Proses Kegiatan Belajar Mengajar / Situasi Kelas <span class="text-danger">*</span></label>
                    <textarea id="journalClassActivity" placeholder="Deskripsikan proses pembelajaran dan situasi kelas saat pembelajaran berlangsung..." rows="3" required></textarea>
                    <small class="form-text">Contoh: Siswa aktif bertanya dan berdiskusi kelompok, suasana kelas kondusif</small>
                </div>
                <div class="form-group">
                    <label>Pencapaian / Kompetensi</label>
                    <textarea id="journalAchievement" placeholder="Pencapaian kompetensi pembelajaran..." rows="2"></textarea>
                </div>
                <div class="form-group">
                    <label>Catatan / Kendala</label>
                    <textarea id="journalNotes" placeholder="Catatan perilaku siswa atau kendala pembelajaran..." rows="2"></textarea>
                </div>
                <div class="form-group" id="studentChecklistContainer" style="display:none;">
                    <label>Kehadiran Siswa</label>
                    <div id="studentChecklist"></div>
                </div>
            </form>
        </div>
        <div class="modal-footer">
            <button class="btn btn-secondary" onclick="this.closest('.modal').remove()">Batal</button>
            <button class="btn btn-primary" onclick="saveJournal()">Simpan Jurnal</button>
        </div>
    </div>`;
    
    document.body.appendChild(modal);
}

function loadStudentsForJournal() {
    const classId = document.getElementById('journalClass').value;
    if (!classId) return;
    
    const students = DataManager.getStudentsByClass(classId);
    const today = new Date().toDateString();
    const attendance = DataManager.getAttendanceByDate(today);
    
    const container = document.getElementById('studentChecklist');
    const containerDiv = document.getElementById('studentChecklistContainer');
    
    if (students.length === 0) {
        containerDiv.style.display = 'none';
        return;
    }
    
    containerDiv.style.display = 'block';
    
    let html = '<div class="student-checklist">';
    students.forEach(student => {
        const record = attendance.find(a => a.studentId === student.id);
        const isPresent = record && (record.status === 'Hadir' || record.status === 'Terlambat');
        
        html += `<div class="checklist-item">
            <input type="checkbox" id="student_${student.id}" value="${student.id}" ${isPresent ? 'checked' : ''}>
            <label for="student_${student.id}">
                ${student.name}
                ${isPresent ? `<span class="badge badge-${record.status === 'Hadir' ? 'success' : 'warning'}">${record.status}</span>` : '<span class="badge badge-danger">Alpa</span>'}
            </label>
        </div>`;
    });
    html += '</div>';
    
    container.innerHTML = html;
}

function saveJournal() {
    const userInfo = getCurrentUserInfo();
    const date = document.getElementById('journalDate').value;
    const classId = document.getElementById('journalClass').value;
    const subjectId = document.getElementById('journalSubject').value;
    const material = document.getElementById('journalMaterial').value;
    const classActivity = document.getElementById('journalClassActivity').value;
    const achievement = document.getElementById('journalAchievement').value;
    const notes = document.getElementById('journalNotes').value;
    
    if (!date || !classId || !subjectId || !material || !classActivity) {
        showNotification('Mohon lengkapi semua field yang wajib (*)!', 'warning');
        return;
    }
    
    // Get present students
    const checkboxes = document.querySelectorAll('#studentChecklist input[type="checkbox"]:checked');
    const presentStudents = Array.from(checkboxes).map(cb => cb.value);
    
    const journal = {
        id: generateId(),
        teacherId: userInfo.teacher?.id || userInfo.id,
        date: new Date(date).toISOString(),
        classId: classId,
        subjectId: subjectId,
        material: material,
        classActivity: classActivity,
        achievement: achievement,
        notes: notes,
        presentStudents: presentStudents,
        signature: userInfo.name,
        createdAt: new Date().toISOString()
    };
    
    DataManager.saveJournal(journal);
    showNotification('Jurnal berhasil disimpan!', 'success');
    document.querySelector('.modal').remove();
    renderJournalList();
}

function viewJournal(id) {
    const journal = DataManager.getJournal().find(j => j.id === id);
    if (!journal) return;
    
    const teacher = DataManager.getTeacherById(journal.teacherId);
    const classData = DataManager.getClassById(journal.classId);
    const subject = DataManager.getSubjectById(journal.subjectId);
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `<div class="modal-content" style="max-width: 700px;">
        <div class="modal-header">
            <h3><i class="fas fa-book-open"></i> Detail Jurnal Mengajar</h3>
            <button class="modal-close" onclick="this.closest('.modal').remove()"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
            <div class="journal-detail">
                <p><strong>Tanggal:</strong> ${formatDate(journal.date)}</p>
                <p><strong>Guru:</strong> ${teacher?.name || 'N/A'}</p>
                <p><strong>Kelas:</strong> ${classData?.name || 'N/A'}</p>
                <p><strong>Mata Pelajaran:</strong> ${subject?.name || 'N/A'}</p>
                <hr>
                <p><strong>Materi Pembelajaran:</strong></p>
                <p>${journal.material}</p>
                ${journal.classActivity ? `
                    <p><strong>Proses KBM / Situasi Kelas:</strong></p>
                    <p>${journal.classActivity}</p>
                ` : ''}
                <p><strong>Pencapaian:</strong></p>
                <p>${journal.achievement || '-'}</p>
                <p><strong>Catatan:</strong></p>
                <p>${journal.notes || '-'}</p>
                <p><strong>Siswa Hadir:</strong> ${journal.presentStudents?.length || 0} siswa</p>
                <p><strong>Tanda Tangan Digital:</strong> ${journal.signature}</p>
            </div>
        </div>
        <div class="modal-footer">
            <button class="btn btn-secondary" onclick="this.closest('.modal').remove()">Tutup</button>
            <button class="btn btn-primary" onclick="window.print()"><i class="fas fa-print"></i> Cetak</button>
        </div>
    </div>`;
    
    document.body.appendChild(modal);
}

function deleteJournal(id) {
    if (confirmDialog('Hapus jurnal ini?')) {
        DataManager.deleteJournal(id);
        showNotification('Jurnal berhasil dihapus', 'success');
        renderJournalList();
    }
}
