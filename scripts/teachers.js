// Teachers, Classes, Subjects Modules - Enhanced with Photo Upload
function loadTeachersPage() {
    const teachers = DataManager.getTeachers();
    const isAdmin = hasPermission('all');
    
    let html = `<div class="table-container animated-fade-in">
        <div class="table-header">
            <h2 class="table-title"><i class="fas fa-chalkboard-teacher"></i> Data Guru</h2>
            <div class="table-actions">
                <div class="search-box">
                    <i class="fas fa-search"></i>
                    <input type="text" id="searchTeacher" placeholder="Cari guru..." oninput="filterTable(this.value, 'teachersTable')">
                </div>
                ${isAdmin ? '<button class="btn btn-primary animated-btn" onclick="showAddTeacherModal()"><i class="fas fa-plus"></i> Tambah Guru</button>' : ''}
            </div>
        </div>
        <table id="teachersTable">
            <thead>
                <tr>
                    <th>No</th><th>Foto</th><th>NIP</th><th>Nama</th><th>Email</th><th>Mata Pelajaran</th><th>Wali Kelas</th><th>Aksi</th>
                </tr>
            </thead>
            <tbody>`;
    
    teachers.forEach((t, i) => {
        const subjects = t.subjects.map(sid => DataManager.getSubjectById(sid)?.name).filter(Boolean).join(', ');
        const waliClass = t.isWaliKelas ? DataManager.getClassById(t.classId)?.name : '-';
        html += `<tr class="animated-row">
            <td>${i + 1}</td>
            <td><img src="${t.photo}" class="table-photo"></td>
            <td>${t.nip}</td>
            <td>${t.name}</td>
            <td>${t.email}</td>
            <td>${subjects || '-'}</td>
            <td>${waliClass}</td>
            <td class="action-buttons">
                <button class="btn-sm btn-info animated-btn" onclick="viewTeacherDetail('${t.id}')"><i class="fas fa-eye"></i></button>
                ${isAdmin ? `
                    <button class="btn-sm btn-warning animated-btn" onclick="editTeacher('${t.id}')"><i class="fas fa-edit"></i></button>
                    <button class="btn-sm btn-danger animated-btn" onclick="deleteTeacher('${t.id}')"><i class="fas fa-trash"></i></button>
                ` : ''}
            </td>
        </tr>`;
    });
    html += `</tbody></table></div>`;
    document.getElementById('contentArea').innerHTML = html;
}

function showAddTeacherModal() {
    const subjects = DataManager.getSubjects();
    const classes = DataManager.getClasses();
    
    const modal = document.createElement('div');
    modal.className = 'modal animated-fade-in';
    modal.innerHTML = `
        <div class="modal-content large-modal animated-scale-in">
            <div class="modal-header">
                <h3><i class="fas fa-plus"></i> Tambah Guru Baru</h3>
                <button class="modal-close animated-btn" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <form id="addTeacherForm">
                    <div class="photo-upload-section">
                        <label>Foto Guru</label>
                        <div class="photo-upload-wrapper">
                            <img id="teacherPhotoPreview" src="${getDefaultAvatar('New Teacher')}" class="photo-preview">
                            <input type="file" id="teacherPhotoInput" accept="image/*" onchange="previewTeacherPhoto(this)" style="display: none;">
                            <button type="button" class="btn btn-secondary animated-btn" onclick="document.getElementById('teacherPhotoInput').click()">
                                <i class="fas fa-camera"></i> Pilih Foto
                            </button>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>NIP</label>
                            <input type="text" id="teacherNIP" class="form-control" placeholder="196501011990031001" required>
                        </div>
                        <div class="form-group">
                            <label>Nama Lengkap</label>
                            <input type="text" id="teacherName" class="form-control" placeholder="Dr. Maria, S.Pd, M.Pd" required>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>Email</label>
                            <input type="email" id="teacherEmail" class="form-control" placeholder="guru@smawaibakul.sch.id" required>
                        </div>
                        <div class="form-group">
                            <label>Telepon</label>
                            <input type="tel" id="teacherPhone" class="form-control" placeholder="081234567890" required>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>Jenis Kelamin</label>
                            <select id="teacherGender" class="form-control" required>
                                <option value="">-- Pilih --</option>
                                <option value="Laki-laki">Laki-laki</option>
                                <option value="Perempuan">Perempuan</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Role</label>
                            <select id="teacherRole" class="form-control" required>
                                <option value="Guru">Guru</option>
                                <option value="Kepala Sekolah">Kepala Sekolah</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label>Alamat</label>
                        <textarea id="teacherAddress" class="form-control" rows="2" placeholder="Alamat lengkap" required></textarea>
                    </div>
                    
                    <div class="form-group">
                        <label>Mata Pelajaran (Ctrl+Click untuk pilih banyak)</label>
                        <select id="teacherSubjects" class="form-control" multiple size="5">
                            ${subjects.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label>
                            <input type="checkbox" id="teacherIsWali" onchange="toggleWaliKelasField()">
                            Wali Kelas
                        </label>
                    </div>
                    
                    <div class="form-group" id="waliKelasField" style="display: none;">
                        <label>Kelas</label>
                        <select id="teacherClass" class="form-control">
                            <option value="">-- Pilih Kelas --</option>
                            ${classes.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                        </select>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary animated-btn" onclick="this.closest('.modal').remove()">Batal</button>
                <button class="btn btn-primary animated-btn" onclick="saveNewTeacher()">
                    <i class="fas fa-save"></i> Simpan Guru
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function toggleWaliKelasField() {
    const isWali = document.getElementById('teacherIsWali').checked;
    const field = document.getElementById('waliKelasField');
    if (isWali) {
        field.style.display = 'block';
    } else {
        field.style.display = 'none';
        document.getElementById('teacherClass').value = '';
    }
}

function previewTeacherPhoto(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('teacherPhotoPreview').src = e.target.result;
        };
        reader.readAsDataURL(input.files[0]);
    }
}

function saveNewTeacher() {
    const nip = document.getElementById('teacherNIP').value;
    const name = document.getElementById('teacherName').value;
    const email = document.getElementById('teacherEmail').value;
    const phone = document.getElementById('teacherPhone').value;
    const gender = document.getElementById('teacherGender').value;
    const role = document.getElementById('teacherRole').value;
    const address = document.getElementById('teacherAddress').value;
    const isWali = document.getElementById('teacherIsWali').checked;
    const classId = document.getElementById('teacherClass').value;
    
    const subjectSelect = document.getElementById('teacherSubjects');
    const selectedSubjects = Array.from(subjectSelect.selectedOptions).map(opt => opt.value);
    
    // Get photo
    const photoPreview = document.getElementById('teacherPhotoPreview').src;
    
    if (!nip || !name || !email || !phone || !gender) {
        showNotification('Lengkapi semua field yang wajib!', 'danger');
        return;
    }
    
    const newTeacher = {
        id: generateId(),
        nip: nip,
        name: name,
        email: email,
        phone: phone,
        gender: gender,
        address: address,
        subjects: selectedSubjects,
        photo: photoPreview,
        role: role,
        isWaliKelas: isWali,
        classId: isWali ? classId : null
    };
    
    DataManager.saveTeacher(newTeacher);
    
    // Update class wali kelas
    if (isWali && classId) {
        const classData = DataManager.getClassById(classId);
        if (classData) {
            classData.waliKelas = newTeacher.id;
            DataManager.saveClass(classData);
        }
    }
    
    showNotification('Guru berhasil ditambahkan!', 'success');
    document.querySelector('.modal').remove();
    loadTeachersPage();
}

function viewTeacherDetail(teacherId) {
    const teacher = DataManager.getTeacherById(teacherId);
    if (!teacher) return;
    
    const subjects = teacher.subjects.map(sid => DataManager.getSubjectById(sid)?.name).filter(Boolean);
    const classData = teacher.isWaliKelas ? DataManager.getClassById(teacher.classId) : null;
    
    const modal = document.createElement('div');
    modal.className = 'modal animated-fade-in';
    modal.innerHTML = `
        <div class="modal-content animated-scale-in">
            <div class="modal-header">
                <h3><i class="fas fa-user-tie"></i> Detail Guru</h3>
                <button class="modal-close animated-btn" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="detail-view">
                    <img src="${teacher.photo}" class="detail-photo" alt="${teacher.name}">
                    <h3>${teacher.name}</h3>
                    <p class="detail-label">NIP: <strong>${teacher.nip}</strong></p>
                    <p class="detail-label">Email: <strong>${teacher.email}</strong></p>
                    <p class="detail-label">Telp: <strong>${teacher.phone}</strong></p>
                    <p class="detail-label">Jenis Kelamin: <strong>${teacher.gender}</strong></p>
                    <p class="detail-label">Alamat: <strong>${teacher.address}</strong></p>
                    <p class="detail-label">Mata Pelajaran: <strong>${subjects.join(', ') || '-'}</strong></p>
                    <p class="detail-label">Wali Kelas: <strong>${classData ? classData.name : 'Tidak'}</strong></p>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary animated-btn" onclick="this.closest('.modal').remove()">Tutup</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function editTeacher(teacherId) {
    const teacher = DataManager.getTeacherById(teacherId);
    if (!teacher) return;
    
    const allSubjects = DataManager.getSubjects();
    const allClasses = DataManager.getClasses();
    
    const modal = document.createElement('div');
    modal.className = 'modal animated-fade-in';
    modal.innerHTML = `
        <div class="modal-content large-modal animated-scale-in">
            <div class="modal-header">
                <h3><i class="fas fa-edit"></i> Edit Data Guru</h3>
                <button class="modal-close animated-btn" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <form id="editTeacherForm">
                    <div class="photo-upload-section">
                        <label>Foto Guru</label>
                        <div class="photo-upload-wrapper">
                            <img id="editTeacherPhotoPreview" src="${teacher.photo}" class="photo-preview">
                            <input type="file" id="editTeacherPhotoInput" accept="image/*" onchange="previewEditTeacherPhoto(this)" style="display: none;">
                            <button type="button" class="btn btn-secondary animated-btn" onclick="document.getElementById('editTeacherPhotoInput').click()">
                                <i class="fas fa-camera"></i> Ubah Foto
                            </button>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>NIP</label>
                            <input type="text" id="editNIP" class="form-control" value="${teacher.nip}" required>
                        </div>
                        <div class="form-group">
                            <label>Nama Lengkap</label>
                            <input type="text" id="editName" class="form-control" value="${teacher.name}" required>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>Email</label>
                            <input type="email" id="editEmail" class="form-control" value="${teacher.email}" required>
                        </div>
                        <div class="form-group">
                            <label>Telepon</label>
                            <input type="tel" id="editPhone" class="form-control" value="${teacher.phone}" required>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label>Jenis Kelamin</label>
                        <select id="editGender" class="form-control" required>
                            <option value="Laki-laki" ${teacher.gender === 'Laki-laki' ? 'selected' : ''}>Laki-laki</option>
                            <option value="Perempuan" ${teacher.gender === 'Perempuan' ? 'selected' : ''}>Perempuan</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label>Alamat</label>
                        <textarea id="editAddress" class="form-control" rows="2" required>${teacher.address}</textarea>
                    </div>
                    
                    <div class="form-group">
                        <label>Mata Pelajaran (Ctrl+Click untuk pilih banyak)</label>
                        <select id="editSubjects" class="form-control" multiple size="5">
                            ${allSubjects.map(sub => `
                                <option value="${sub.id}" ${teacher.subjects.includes(sub.id) ? 'selected' : ''}>
                                    ${sub.name}
                                </option>
                            `).join('')}
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label>
                            <input type="checkbox" id="editIsWali" ${teacher.isWaliKelas ? 'checked' : ''}
                                onchange="toggleEditWaliKelasField()">
                            Wali Kelas
                        </label>
                    </div>
                    
                    <div class="form-group" id="editWaliKelasField" style="display: ${teacher.isWaliKelas ? 'block' : 'none'};">
                        <label>Kelas (jika Wali Kelas)</label>
                        <select id="editClassSelect" class="form-control">
                            <option value="">-- Pilih Kelas --</option>
                            ${allClasses.map(cls => `
                                <option value="${cls.id}" ${teacher.classId === cls.id ? 'selected' : ''}>
                                    ${cls.name}
                                </option>
                            `).join('')}
                        </select>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary animated-btn" onclick="this.closest('.modal').remove()">Batal</button>
                <button class="btn btn-primary animated-btn" onclick="saveEditTeacher('${teacherId}')">
                    <i class="fas fa-save"></i> Simpan Perubahan
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function toggleEditWaliKelasField() {
    const isWali = document.getElementById('editIsWali').checked;
    const field = document.getElementById('editWaliKelasField');
    if (isWali) {
        field.style.display = 'block';
    } else {
        field.style.display = 'none';
        document.getElementById('editClassSelect').value = '';
    }
}

function previewEditTeacherPhoto(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('editTeacherPhotoPreview').src = e.target.result;
        };
        reader.readAsDataURL(input.files[0]);
    }
}

function saveEditTeacher(teacherId) {
    const nip = document.getElementById('editNIP').value;
    const name = document.getElementById('editName').value;
    const email = document.getElementById('editEmail').value;
    const phone = document.getElementById('editPhone').value;
    const gender = document.getElementById('editGender').value;
    const address = document.getElementById('editAddress').value;
    const isWali = document.getElementById('editIsWali').checked;
    const classId = document.getElementById('editClassSelect').value;
    const photo = document.getElementById('editTeacherPhotoPreview').src;
    
    const subjectSelect = document.getElementById('editSubjects');
    const selectedSubjects = Array.from(subjectSelect.selectedOptions).map(opt => opt.value);
    
    const teacher = DataManager.getTeacherById(teacherId);
    if (teacher) {
        teacher.nip = nip;
        teacher.name = name;
        teacher.email = email;
        teacher.phone = phone;
        teacher.gender = gender;
        teacher.address = address;
        teacher.subjects = selectedSubjects;
        teacher.photo = photo;
        teacher.isWaliKelas = isWali;
        teacher.classId = isWali ? classId : null;
        
        DataManager.saveTeacher(teacher);
        
        // Update class if wali kelas changed
        if (isWali && classId) {
            const classData = DataManager.getClassById(classId);
            if (classData) {
                classData.waliKelas = teacherId;
                DataManager.saveClass(classData);
            }
        }
        
        showNotification('Data guru berhasil diperbarui', 'success');
        document.querySelector('.modal').remove();
        loadTeachersPage();
    }
}

function deleteTeacher(teacherId) {
    if (confirmDialog('Hapus data guru ini? Tindakan tidak dapat dibatalkan.')) {
        DataManager.deleteTeacher(teacherId);
        showNotification('Data guru berhasil dihapus', 'success');
        loadTeachersPage();
    }
}

// CLASSES MODULE - Enhanced with Search
function loadClassesPage() {
    const classes = DataManager.getClasses();
    const isAdmin = hasPermission('all');
    
    let html = `<div class="table-container animated-fade-in">
        <div class="table-header">
            <h2 class="table-title"><i class="fas fa-school"></i> Data Kelas</h2>
            <div class="table-actions">
                <div class="search-box">
                    <i class="fas fa-search"></i>
                    <input type="text" id="searchClass" placeholder="Cari kelas..." oninput="filterTable(this.value, 'classesTable')">
                </div>
                ${isAdmin ? '<button class="btn btn-primary animated-btn" onclick="showAddClassModal()"><i class="fas fa-plus"></i> Tambah Kelas</button>' : ''}
            </div>
        </div>
        <table id="classesTable">
            <thead>
                <tr>
                    <th>No</th><th>Kelas</th><th>Tingkat</th><th>Wali Kelas</th><th>Jumlah Siswa</th><th>Kapasitas</th><th>Aksi</th>
                </tr>
            </thead>
            <tbody>`;
    
    classes.forEach((c, i) => {
        const wali = c.waliKelas ? DataManager.getTeacherById(c.waliKelas)?.name : '-';
        html += `<tr class="animated-row">
            <td>${i + 1}</td>
            <td><strong>${c.name}</strong></td>
            <td>${c.grade}</td>
            <td>${wali}</td>
            <td>${c.currentStudents}</td>
            <td>${c.capacity}</td>
            <td class="action-buttons">
                <button class="btn-sm btn-info animated-btn" onclick="viewClassDetail('${c.id}')"><i class="fas fa-eye"></i></button>
                ${isAdmin ? `
                    <button class="btn-sm btn-warning animated-btn" onclick="editClass('${c.id}')"><i class="fas fa-edit"></i></button>
                    <button class="btn-sm btn-danger animated-btn" onclick="deleteClass('${c.id}')"><i class="fas fa-trash"></i></button>
                ` : ''}
            </td>
        </tr>`;
    });
    html += `</tbody></table></div>`;
    document.getElementById('contentArea').innerHTML = html;
}

function showAddClassModal() {
    const modal = document.createElement('div');
    modal.className = 'modal animated-fade-in';
    modal.innerHTML = `<div class="modal-content animated-scale-in">
        <div class="modal-header">
            <h3><i class="fas fa-plus"></i> Tambah Kelas Baru</h3>
            <button class="modal-close animated-btn" onclick="this.closest('.modal').remove()"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
            <form id="addClassForm">
                <div class="form-group">
                    <label>Tingkat</label>
                    <select id="classGrade" class="form-control" required>
                        <option value="X">X</option>
                        <option value="XI">XI</option>
                        <option value="XII">XII</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Section</label>
                    <input type="text" id="classSection" class="form-control" placeholder="A, B, C..." required>
                </div>
                <div class="form-group">
                    <label>Kapasitas</label>
                    <input type="number" id="classCapacity" class="form-control" value="36" required>
                </div>
            </form>
        </div>
        <div class="modal-footer">
            <button class="btn btn-secondary animated-btn" onclick="this.closest('.modal').remove()">Batal</button>
            <button class="btn btn-primary animated-btn" onclick="saveNewClass()">Simpan</button>
        </div>
    </div>`;
    document.body.appendChild(modal);
}

function saveNewClass() {
    const grade = document.getElementById('classGrade').value;
    const section = document.getElementById('classSection').value.toUpperCase();
    const capacity = parseInt(document.getElementById('classCapacity').value);
    
    const newClass = {
        id: generateId(),
        name: `${grade} ${section}`,
        grade: grade,
        section: section,
        capacity: capacity,
        currentStudents: 0,
        waliKelas: null
    };
    
    DataManager.saveClass(newClass);
    showNotification('Kelas berhasil ditambahkan!', 'success');
    document.querySelector('.modal').remove();
    loadClassesPage();
}

function editClass(classId) {
    const classData = DataManager.getClassById(classId);
    if (!classData) return;
    
    const modal = document.createElement('div');
    modal.className = 'modal animated-fade-in';
    modal.innerHTML = `
        <div class="modal-content animated-scale-in">
            <div class="modal-header">
                <h3><i class="fas fa-edit"></i> Edit Kelas</h3>
                <button class="modal-close animated-btn" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <form id="editClassForm">
                    <div class="form-group">
                        <label>Tingkat</label>
                        <select id="editClassGrade" class="form-control" required>
                            <option value="X" ${classData.grade === 'X' ? 'selected' : ''}>X</option>
                            <option value="XI" ${classData.grade === 'XI' ? 'selected' : ''}>XI</option>
                            <option value="XII" ${classData.grade === 'XII' ? 'selected' : ''}>XII</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Section</label>
                        <input type="text" id="editClassSection" class="form-control" value="${classData.section}" required>
                    </div>
                    <div class="form-group">
                        <label>Kapasitas</label>
                        <input type="number" id="editClassCapacity" class="form-control" value="${classData.capacity}" required>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary animated-btn" onclick="this.closest('.modal').remove()">Batal</button>
                <button class="btn btn-primary animated-btn" onclick="saveEditClass('${classId}')">
                    <i class="fas fa-save"></i> Simpan Perubahan
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function saveEditClass(classId) {
    const grade = document.getElementById('editClassGrade').value;
    const section = document.getElementById('editClassSection').value.toUpperCase();
    const capacity = parseInt(document.getElementById('editClassCapacity').value);
    
    const classData = DataManager.getClassById(classId);
    if (classData) {
        classData.grade = grade;
        classData.section = section;
        classData.name = `${grade} ${section}`;
        classData.capacity = capacity;
        
        DataManager.saveClass(classData);
        showNotification('Data kelas berhasil diperbarui', 'success');
        document.querySelector('.modal').remove();
        loadClassesPage();
    }
}

function deleteClass(id) {
    if (confirmDialog('Hapus kelas ini? Siswa di kelas ini akan kehilangan kelas.')) {
        DataManager.deleteClass(id);
        showNotification('Kelas berhasil dihapus', 'success');
        loadClassesPage();
    }
}

function viewClassDetail(classId) {
    const classData = DataManager.getClassById(classId);
    const students = DataManager.getStudentsByClass(classId);
    const wali = classData.waliKelas ? DataManager.getTeacherById(classData.waliKelas) : null;
    
    let html = `<div class="class-detail-container animated-fade-in">
        <button class="btn btn-secondary mb-20 animated-btn" onclick="loadClassesPage()"><i class="fas fa-arrow-left"></i> Kembali</button>
        <div class="class-detail-header">
            <h2><i class="fas fa-school"></i> ${classData.name}</h2>
            <p>Wali Kelas: <strong>${wali?.name || 'Belum ditentukan'}</strong></p>
            <p>Jumlah Siswa: <strong>${students.length}/${classData.capacity}</strong></p>
        </div>
        <div class="table-container">
            <h3>Daftar Siswa</h3>
            <table><thead><tr>
                <th>No</th><th>Foto</th><th>NIS</th><th>Nama</th><th>JK</th><th>Telp</th>
            </tr></thead><tbody>`;
    
    students.forEach((s, i) => {
        html += `<tr class="animated-row">
            <td>${i + 1}</td>
            <td><img src="${s.photo}" class="table-photo"></td>
            <td>${s.nis}</td>
            <td>${s.name}</td>
            <td>${s.gender}</td>
            <td>${s.phone}</td>
        </tr>`;
    });
    
    html += `</tbody></table></div></div>`;
    document.getElementById('contentArea').innerHTML = html;
}

// SUBJECTS MODULE
function loadSubjectsPage() {
    const subjects = DataManager.getSubjects();
    const isAdmin = hasPermission('all');
    
    let html = `<div class="table-container animated-fade-in"><div class="table-header">
        <h2 class="table-title"><i class="fas fa-book"></i> Mata Pelajaran</h2>
        ${isAdmin ? '<button class="btn btn-primary animated-btn" onclick="showAddSubjectModal()"><i class="fas fa-plus"></i> Tambah Mapel</button>' : ''}
    </div><table><thead><tr>
        <th>No</th><th>Kode</th><th>Mata Pelajaran</th><th>Aksi</th>
    </tr></thead><tbody>`;
    
    subjects.forEach((s, i) => {
        html += `<tr class="animated-row">
            <td>${i + 1}</td>
            <td><strong>${s.code}</strong></td>
            <td>${s.name}</td>
            <td class="action-buttons">
                ${isAdmin ? `
                    <button class="btn-sm btn-warning animated-btn" onclick="editSubject('${s.id}')"><i class="fas fa-edit"></i></button>
                    <button class="btn-sm btn-danger animated-btn" onclick="deleteSubject('${s.id}')"><i class="fas fa-trash"></i></button>
                ` : '<button class="btn-sm btn-info animated-btn"><i class="fas fa-eye"></i></button>'}
            </td>
        </tr>`;
    });
    
    html += `</tbody></table></div>`;
    document.getElementById('contentArea').innerHTML = html;
}

function showAddSubjectModal() {
    const modal = document.createElement('div');
    modal.className = 'modal animated-fade-in';
    modal.innerHTML = `
        <div class="modal-content animated-scale-in">
            <div class="modal-header">
                <h3><i class="fas fa-plus"></i> Tambah Mata Pelajaran</h3>
                <button class="modal-close animated-btn" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <form id="addSubjectForm">
                    <div class="form-group">
                        <label>Kode Mata Pelajaran</label>
                        <input type="text" id="subjectCode" class="form-control" placeholder="MAT, BIO, FIS..." required>
                    </div>
                    <div class="form-group">
                        <label>Nama Mata Pelajaran</label>
                        <input type="text" id="subjectName" class="form-control" placeholder="Matematika" required>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary animated-btn" onclick="this.closest('.modal').remove()">Batal</button>
                <button class="btn btn-primary animated-btn" onclick="saveNewSubject()">
                    <i class="fas fa-save"></i> Simpan
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function saveNewSubject() {
    const code = document.getElementById('subjectCode').value.toUpperCase();
    const name = document.getElementById('subjectName').value;
    
    const newSubject = {
        id: generateId(),
        code: code,
        name: name
    };
    
    DataManager.saveSubject(newSubject);
    showNotification('Mata pelajaran berhasil ditambahkan', 'success');
    document.querySelector('.modal').remove();
    loadSubjectsPage();
}

function editSubject(subjectId) {
    const subject = DataManager.getSubjectById(subjectId);
    if (!subject) return;
    
    const modal = document.createElement('div');
    modal.className = 'modal animated-fade-in';
    modal.innerHTML = `
        <div class="modal-content animated-scale-in">
            <div class="modal-header">
                <h3><i class="fas fa-edit"></i> Edit Mata Pelajaran</h3>
                <button class="modal-close animated-btn" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <form id="editSubjectForm">
                    <div class="form-group">
                        <label>Kode Mata Pelajaran</label>
                        <input type="text" id="editSubjectCode" class="form-control" value="${subject.code}" required>
                    </div>
                    <div class="form-group">
                        <label>Nama Mata Pelajaran</label>
                        <input type="text" id="editSubjectName" class="form-control" value="${subject.name}" required>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary animated-btn" onclick="this.closest('.modal').remove()">Batal</button>
                <button class="btn btn-primary animated-btn" onclick="saveEditSubject('${subjectId}')">
                    <i class="fas fa-save"></i> Simpan Perubahan
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function saveEditSubject(subjectId) {
    const code = document.getElementById('editSubjectCode').value.toUpperCase();
    const name = document.getElementById('editSubjectName').value;
    
    const subject = DataManager.getSubjectById(subjectId);
    if (subject) {
        subject.code = code;
        subject.name = name;
        
        DataManager.saveSubject(subject);
        showNotification('Mata pelajaran berhasil diperbarui', 'success');
        document.querySelector('.modal').remove();
        loadSubjectsPage();
    }
}

function deleteSubject(subjectId) {
    if (confirmDialog('Hapus mata pelajaran ini?')) {
        DataManager.deleteSubject(subjectId);
        showNotification('Mata pelajaran berhasil dihapus', 'success');
        loadSubjectsPage();
    }
}
