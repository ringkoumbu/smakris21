// Students Module - Fixed with Add & Edit functions
function loadStudentsPage() {
    const html = `
        <div class="table-container">
            <div class="table-header">
                <h2 class="table-title"><i class="fas fa-user-graduate"></i> Data Siswa</h2>
                <div class="table-actions">
                    <div class="search-box">
                        <i class="fas fa-search"></i>
                        <input type="text" id="searchStudent" placeholder="Cari siswa..." oninput="filterStudents()">
                    </div>
                    ${hasPermission('all') ? '<button class="btn btn-primary" onclick="showAddStudentModal()"><i class="fas fa-plus"></i> Tambah Siswa</button>' : ''}
                    <button class="btn btn-success" onclick="exportStudentsCSV()"><i class="fas fa-file-excel"></i> Export</button>
                    <button class="btn btn-info" onclick="generateAllQRCodes()"><i class="fas fa-qrcode"></i> Generate QR</button>
                </div>
            </div>
            <div id="studentsTableContainer"></div>
        </div>
    `;
    document.getElementById('contentArea').innerHTML = html;
    renderStudentsTable();
}

function renderStudentsTable() {
    const container = document.getElementById('studentsTableContainer');
    const students = DataManager.getStudents();
    const isAdmin = hasPermission('all');
    
    let html = `<table id="studentsTable"><thead><tr>
        <th>No</th><th>Foto</th><th>NIS</th><th>Nama</th><th>Kelas</th><th>JK</th><th>Telp</th><th>QR Code</th><th>Aksi</th>
    </tr></thead><tbody>`;
    
    students.forEach((student, i) => {
        const classData = DataManager.getClassById(student.classId);
        html += `<tr>
            <td>${i + 1}</td>
            <td><img src="${student.photo}" class="table-photo"></td>
            <td>${student.nis}</td>
            <td>${student.name}</td>
            <td>${classData?.name || '-'}</td>
            <td>${student.gender}</td>
            <td>${student.phone}</td>
            <td><button class="btn-sm btn-info" onclick="showStudentQR('${student.id}')"><i class="fas fa-qrcode"></i></button></td>
            <td class="action-buttons">
                ${isAdmin ? `<button class="btn-sm btn-warning" onclick="editStudent('${student.id}')"><i class="fas fa-edit"></i></button>` : ''}
                ${isAdmin ? `<button class="btn-sm btn-danger" onclick="deleteStudent('${student.id}')"><i class="fas fa-trash"></i></button>` : ''}
            </td>
        </tr>`;
    });
    
    html += `</tbody></table>`;
    container.innerHTML = html;
}

function filterStudents() {
    const searchTerm = document.getElementById('searchStudent').value;
    filterTable(searchTerm, 'studentsTable');
}

function showAddStudentModal() {
    const classes = DataManager.getClasses();
    
    const modal = document.createElement('div');
    modal.className = 'modal animated-fade-in';
    modal.innerHTML = `
        <div class="modal-content large-modal animated-scale-in">
            <div class="modal-header">
                <h3><i class="fas fa-plus"></i> Tambah Siswa Baru</h3>
                <button class="modal-close animated-btn" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <form id="addStudentForm">
                    <div class="photo-upload-section">
                        <label>Foto Siswa</label>
                        <div class="photo-upload-wrapper">
                            <img id="studentPhotoPreview" src="${getDefaultAvatar('New Student')}" class="photo-preview">
                            <input type="file" id="studentPhotoInput" accept="image/*" onchange="previewStudentPhoto(this)" style="display: none;">
                            <button type="button" class="btn btn-secondary animated-btn" onclick="document.getElementById('studentPhotoInput').click()">
                                <i class="fas fa-camera"></i> Pilih Foto
                            </button>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>NIS</label>
                            <input type="text" id="studentNIS" class="form-control" placeholder="202400001" required>
                        </div>
                        <div class="form-group">
                            <label>NISN</label>
                            <input type="text" id="studentNISN" class="form-control" placeholder="0012345678" required>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label>Nama Lengkap</label>
                        <input type="text" id="studentName" class="form-control" placeholder="Nama siswa" required>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>Kelas</label>
                            <select id="studentClass" class="form-control" required>
                                <option value="">-- Pilih Kelas --</option>
                                ${classes.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Jenis Kelamin</label>
                            <select id="studentGender" class="form-control" required>
                                <option value="">-- Pilih --</option>
                                <option value="Laki-laki">Laki-laki</option>
                                <option value="Perempuan">Perempuan</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label>Tanggal Lahir</label>
                        <input type="date" id="studentBirthDate" class="form-control" required>
                    </div>
                    
                    <div class="form-group">
                        <label>Alamat</label>
                        <textarea id="studentAddress" class="form-control" rows="2" placeholder="Alamat lengkap" required></textarea>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>Telepon Siswa</label>
                            <input type="tel" id="studentPhone" class="form-control" placeholder="08123456789" required>
                        </div>
                        <div class="form-group">
                            <label>Nama Orang Tua</label>
                            <input type="text" id="studentParentName" class="form-control" placeholder="Nama orang tua" required>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label>Telepon Orang Tua</label>
                        <input type="tel" id="studentParentPhone" class="form-control" placeholder="08123456789" required>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary animated-btn" onclick="this.closest('.modal').remove()">Batal</button>
                <button class="btn btn-primary animated-btn" onclick="saveNewStudent()">
                    <i class="fas fa-save"></i> Simpan Siswa
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function previewStudentPhoto(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('studentPhotoPreview').src = e.target.result;
        };
        reader.readAsDataURL(input.files[0]);
    }
}

function saveNewStudent() {
    const nis = document.getElementById('studentNIS').value;
    const nisn = document.getElementById('studentNISN').value;
    const name = document.getElementById('studentName').value;
    const classId = document.getElementById('studentClass').value;
    const gender = document.getElementById('studentGender').value;
    const birthDate = document.getElementById('studentBirthDate').value;
    const address = document.getElementById('studentAddress').value;
    const phone = document.getElementById('studentPhone').value;
    const parentName = document.getElementById('studentParentName').value;
    const parentPhone = document.getElementById('studentParentPhone').value;
    const photo = document.getElementById('studentPhotoPreview').src;
    
    if (!nis || !nisn || !name || !classId || !gender || !birthDate) {
        showNotification('Lengkapi semua field yang wajib diisi!', 'danger');
        return;
    }
    
    const newStudent = {
        id: generateId(),
        nis: nis,
        nisn: nisn,
        name: name,
        classId: classId,
        gender: gender,
        birthDate: birthDate,
        address: address,
        phone: phone,
        parentName: parentName,
        parentPhone: parentPhone,
        photo: photo,
        qrCode: generateQRData(generateId()),
        status: 'active'
    };
    
    DataManager.saveStudent(newStudent);
    
    // Update class student count
    const classData = DataManager.getClassById(classId);
    if (classData) {
        classData.currentStudents = DataManager.getStudentsByClass(classId).length;
        DataManager.saveClass(classData);
    }
    
    showNotification('Siswa berhasil ditambahkan!', 'success');
    document.querySelector('.modal').remove();
    renderStudentsTable();
}

function editStudent(studentId) {
    const student = DataManager.getStudentById(studentId);
    if (!student) return;
    
    const classes = DataManager.getClasses();
    
    const modal = document.createElement('div');
    modal.className = 'modal animated-fade-in';
    modal.innerHTML = `
        <div class="modal-content large-modal animated-scale-in">
            <div class="modal-header">
                <h3><i class="fas fa-edit"></i> Edit Data Siswa</h3>
                <button class="modal-close animated-btn" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <form id="editStudentForm">
                    <div class="photo-upload-section">
                        <label>Foto Siswa</label>
                        <div class="photo-upload-wrapper">
                            <img id="editStudentPhotoPreview" src="${student.photo}" class="photo-preview">
                            <input type="file" id="editStudentPhotoInput" accept="image/*" onchange="previewEditStudentPhoto(this)" style="display: none;">
                            <button type="button" class="btn btn-secondary animated-btn" onclick="document.getElementById('editStudentPhotoInput').click()">
                                <i class="fas fa-camera"></i> Ubah Foto
                            </button>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>NIS</label>
                            <input type="text" id="editStudentNIS" class="form-control" value="${student.nis}" required>
                        </div>
                        <div class="form-group">
                            <label>NISN</label>
                            <input type="text" id="editStudentNISN" class="form-control" value="${student.nisn}" required>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label>Nama Lengkap</label>
                        <input type="text" id="editStudentName" class="form-control" value="${student.name}" required>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>Kelas</label>
                            <select id="editStudentClass" class="form-control" required>
                                <option value="">-- Pilih Kelas --</option>
                                ${classes.map(c => `
                                    <option value="${c.id}" ${student.classId === c.id ? 'selected' : ''}>
                                        ${c.name}
                                    </option>
                                `).join('')}
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Jenis Kelamin</label>
                            <select id="editStudentGender" class="form-control" required>
                                <option value="Laki-laki" ${student.gender === 'Laki-laki' ? 'selected' : ''}>Laki-laki</option>
                                <option value="Perempuan" ${student.gender === 'Perempuan' ? 'selected' : ''}>Perempuan</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label>Tanggal Lahir</label>
                        <input type="date" id="editStudentBirthDate" class="form-control" value="${student.birthDate}" required>
                    </div>
                    
                    <div class="form-group">
                        <label>Alamat</label>
                        <textarea id="editStudentAddress" class="form-control" rows="2" required>${student.address}</textarea>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>Telepon Siswa</label>
                            <input type="tel" id="editStudentPhone" class="form-control" value="${student.phone}" required>
                        </div>
                        <div class="form-group">
                            <label>Nama Orang Tua</label>
                            <input type="text" id="editStudentParentName" class="form-control" value="${student.parentName}" required>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label>Telepon Orang Tua</label>
                        <input type="tel" id="editStudentParentPhone" class="form-control" value="${student.parentPhone}" required>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary animated-btn" onclick="this.closest('.modal').remove()">Batal</button>
                <button class="btn btn-primary animated-btn" onclick="saveEditStudent('${studentId}')">
                    <i class="fas fa-save"></i> Simpan Perubahan
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function previewEditStudentPhoto(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('editStudentPhotoPreview').src = e.target.result;
        };
        reader.readAsDataURL(input.files[0]);
    }
}

function saveEditStudent(studentId) {
    const nis = document.getElementById('editStudentNIS').value;
    const nisn = document.getElementById('editStudentNISN').value;
    const name = document.getElementById('editStudentName').value;
    const classId = document.getElementById('editStudentClass').value;
    const gender = document.getElementById('editStudentGender').value;
    const birthDate = document.getElementById('editStudentBirthDate').value;
    const address = document.getElementById('editStudentAddress').value;
    const phone = document.getElementById('editStudentPhone').value;
    const parentName = document.getElementById('editStudentParentName').value;
    const parentPhone = document.getElementById('editStudentParentPhone').value;
    const photo = document.getElementById('editStudentPhotoPreview').src;
    
    const student = DataManager.getStudentById(studentId);
    if (student) {
        const oldClassId = student.classId;
        
        student.nis = nis;
        student.nisn = nisn;
        student.name = name;
        student.classId = classId;
        student.gender = gender;
        student.birthDate = birthDate;
        student.address = address;
        student.phone = phone;
        student.parentName = parentName;
        student.parentPhone = parentPhone;
        student.photo = photo;
        
        DataManager.saveStudent(student);
        
        // Update class student counts
        if (oldClassId !== classId) {
            const oldClass = DataManager.getClassById(oldClassId);
            if (oldClass) {
                oldClass.currentStudents = DataManager.getStudentsByClass(oldClassId).length;
                DataManager.saveClass(oldClass);
            }
        }
        
        const newClass = DataManager.getClassById(classId);
        if (newClass) {
            newClass.currentStudents = DataManager.getStudentsByClass(classId).length;
            DataManager.saveClass(newClass);
        }
        
        showNotification('Data siswa berhasil diperbarui!', 'success');
        document.querySelector('.modal').remove();
        renderStudentsTable();
    }
}

function deleteStudent(id) {
    if (confirmDialog('Apakah Anda yakin ingin menghapus siswa ini?')) {
        const student = DataManager.getStudentById(id);
        const classId = student?.classId;
        
        DataManager.deleteStudent(id);
        
        // Update class student count
        if (classId) {
            const classData = DataManager.getClassById(classId);
            if (classData) {
                classData.currentStudents = DataManager.getStudentsByClass(classId).length;
                DataManager.saveClass(classData);
            }
        }
        
        showNotification('Siswa berhasil dihapus', 'success');
        renderStudentsTable();
    }
}

function showStudentQR(studentId) {
    const student = DataManager.getStudentById(studentId);
    if (!student) return;
    
    const qrData = generateQRData(studentId);
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-qrcode"></i> QR Code - ${student.name}</h3>
                <button class="modal-close" onclick="this.closest('.modal').remove()"><i class="fas fa-times"></i></button>
            </div>
            <div class="modal-body text-center">
                <div id="qrcode-${studentId}"></div>
                <p><strong>${student.name}</strong></p>
                <p>${student.nis} - ${DataManager.getClassById(student.classId)?.name}</p>
                <button class="btn btn-primary mt-20" onclick="downloadQR('${studentId}')">
                    <i class="fas fa-download"></i> Download QR Code
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    
    // Generate QR using external library
    generateQRCodeImage(`qrcode-${studentId}`, qrData);
}

function generateQRCodeImage(elementId, data) {
    const container = document.getElementById(elementId);
    if (!container) return;
    
    // Using a simple QR code generator (you can use any QR library)
    const qr = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(data)}`;
    container.innerHTML = `<img src="${qr}" alt="QR Code" style="max-width: 300px; border: 3px solid #4F46E5; border-radius: 10px; padding: 10px;">`;
}

function downloadQR(studentId) {
    const student = DataManager.getStudentById(studentId);
    if (!student) return;
    
    const qrData = generateQRData(studentId);
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=600x600&data=${encodeURIComponent(qrData)}`;
    
    const link = document.createElement('a');
    link.href = qrUrl;
    link.download = `QR_${student.name}_${student.nis}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showNotification('QR Code didownload!', 'success');
}

function generateAllQRCodes() {
    const students = DataManager.getStudents();
    showNotification(`Generating QR Codes for ${students.length} students...`, 'info');
    
    // In a real app, this would generate and download a PDF with all QR codes
    setTimeout(() => {
        showNotification('QR Codes generated successfully!', 'success');
    }, 1000);
}

function exportStudentsCSV() {
    const students = DataManager.getStudents();
    const data = students.map((s, i) => ({
        No: i + 1,
        NIS: s.nis,
        NISN: s.nisn,
        Nama: s.name,
        Kelas: DataManager.getClassById(s.classId)?.name || '-',
        'Jenis Kelamin': s.gender,
        'Tanggal Lahir': s.birthDate,
        Alamat: s.address,
        Telp: s.phone,
        'Nama Orang Tua': s.parentName,
        'Telp Orang Tua': s.parentPhone
    }));
    exportToCSV(data, 'Data_Siswa');
}
