// Users Management Module - Admin Only
function loadUsersPage() {
    if (!hasPermission('all')) {
        showNotification('Anda tidak memiliki akses ke halaman ini', 'danger');
        loadDashboard();
        return;
    }
    
    const users = DataManager.getUsers();
    
    let html = `<div class="table-container animated-fade-in">
        <div class="table-header">
            <h2 class="table-title"><i class="fas fa-users-cog"></i> Kelola User</h2>
            <div class="table-actions">
                <div class="search-box">
                    <i class="fas fa-search"></i>
                    <input type="text" id="searchUser" placeholder="Cari user..." oninput="filterTable(this.value, 'usersTable')">
                </div>
                <button class="btn btn-primary animated-btn" onclick="showAddUserModal()">
                    <i class="fas fa-user-plus"></i> Tambah User
                </button>
            </div>
        </div>
        
        <table id="usersTable">
            <thead>
                <tr>
                    <th>No</th>
                    <th>Foto</th>
                    <th>Username</th>
                    <th>Nama</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Aksi</th>
                </tr>
            </thead>
            <tbody>`;
    
    users.forEach((user, i) => {
        const roleColor = {
            'admin': 'danger',
            'kepsek': 'primary',
            'guru': 'success',
            'wali': 'info'
        }[user.role] || 'secondary';
        
        html += `<tr class="animated-row">
            <td>${i + 1}</td>
            <td><img src="${user.photo}" class="table-photo"></td>
            <td><strong>${user.username}</strong></td>
            <td>${user.name}</td>
            <td>${user.email || '-'}</td>
            <td><span class="badge badge-${roleColor}">${getRoleDisplayName(user.role)}</span></td>
            <td><span class="badge badge-success">Aktif</span></td>
            <td class="action-buttons">
                <button class="btn-sm btn-info animated-btn" onclick="viewUserDetail('${user.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn-sm btn-warning animated-btn" onclick="editUser('${user.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-sm btn-primary animated-btn" onclick="resetUserPassword('${user.id}')">
                    <i class="fas fa-key"></i>
                </button>
                ${user.role !== 'admin' ? `
                    <button class="btn-sm btn-danger animated-btn" onclick="deleteUser('${user.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                ` : ''}
            </td>
        </tr>`;
    });
    
    html += `</tbody></table></div>`;
    document.getElementById('contentArea').innerHTML = html;
}

function showAddUserModal() {
    const teachers = DataManager.getTeachers();
    
    const modal = document.createElement('div');
    modal.className = 'modal animated-fade-in';
    modal.innerHTML = `
        <div class="modal-content large-modal animated-scale-in">
            <div class="modal-header">
                <h3><i class="fas fa-user-plus"></i> Tambah User Baru</h3>
                <button class="modal-close animated-btn" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <form id="addUserForm">
                    <div class="photo-upload-section">
                        <label>Foto Profil</label>
                        <div class="photo-upload-wrapper">
                            <img id="userPhotoPreview" src="${getDefaultAvatar('New User')}" class="photo-preview">
                            <input type="file" id="userPhotoInput" accept="image/*" onchange="previewUserPhoto(this)" style="display: none;">
                            <button type="button" class="btn btn-secondary animated-btn" onclick="document.getElementById('userPhotoInput').click()">
                                <i class="fas fa-camera"></i> Pilih Foto
                            </button>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>Username</label>
                            <input type="text" id="newUsername" class="form-control" placeholder="username" required>
                        </div>
                        <div class="form-group">
                            <label>Password</label>
                            <input type="password" id="newPassword" class="form-control" placeholder="Password" required>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label>Nama Lengkap</label>
                        <input type="text" id="newUserName" class="form-control" placeholder="Nama lengkap" required>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>Email</label>
                            <input type="email" id="newUserEmail" class="form-control" placeholder="email@example.com">
                        </div>
                        <div class="form-group">
                            <label>Role</label>
                            <select id="newUserRole" class="form-control" onchange="toggleTeacherLink()" required>
                                <option value="">-- Pilih Role --</option>
                                <option value="admin">Administrator</option>
                                <option value="kepsek">Kepala Sekolah</option>
                                <option value="guru">Guru</option>
                                <option value="wali">Wali Kelas</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="form-group" id="teacherLinkField" style="display: none;">
                        <label>Link ke Data Guru</label>
                        <select id="newUserTeacher" class="form-control">
                            <option value="">-- Pilih Guru (Opsional) --</option>
                            ${teachers.map(t => `<option value="${t.id}">${t.name}</option>`).join('')}
                        </select>
                        <small class="form-text">Link user ini ke data guru yang ada</small>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary animated-btn" onclick="this.closest('.modal').remove()">Batal</button>
                <button class="btn btn-primary animated-btn" onclick="saveNewUser()">
                    <i class="fas fa-save"></i> Simpan User
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function toggleTeacherLink() {
    const role = document.getElementById('newUserRole').value;
    const field = document.getElementById('teacherLinkField');
    if (role === 'guru' || role === 'wali' || role === 'kepsek') {
        field.style.display = 'block';
    } else {
        field.style.display = 'none';
    }
}

function previewUserPhoto(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('userPhotoPreview').src = e.target.result;
        };
        reader.readAsDataURL(input.files[0]);
    }
}

function saveNewUser() {
    const username = document.getElementById('newUsername').value;
    const password = document.getElementById('newPassword').value;
    const name = document.getElementById('newUserName').value;
    const email = document.getElementById('newUserEmail').value;
    const role = document.getElementById('newUserRole').value;
    const teacherId = document.getElementById('newUserTeacher')?.value || null;
    const photo = document.getElementById('userPhotoPreview').src;
    
    if (!username || !password || !name || !role) {
        showNotification('Lengkapi semua field yang wajib!', 'danger');
        return;
    }
    
    // Check if username exists
    const users = DataManager.getUsers();
    if (users.some(u => u.username === username)) {
        showNotification('Username sudah digunakan!', 'danger');
        return;
    }
    
    const newUser = {
        id: generateId(),
        username: username,
        password: password,
        role: role,
        name: name,
        email: email,
        photo: photo,
        teacherId: teacherId
    };
    
    users.push(newUser);
    DataManager.saveUsers(users);
    
    showNotification('User berhasil ditambahkan!', 'success');
    document.querySelector('.modal').remove();
    loadUsersPage();
}

function viewUserDetail(userId) {
    const user = DataManager.getUserById(userId);
    if (!user) return;
    
    const modal = document.createElement('div');
    modal.className = 'modal animated-fade-in';
    modal.innerHTML = `
        <div class="modal-content animated-scale-in">
            <div class="modal-header">
                <h3><i class="fas fa-user"></i> Detail User</h3>
                <button class="modal-close animated-btn" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="detail-view">
                    <img src="${user.photo}" class="detail-photo" alt="${user.name}">
                    <h3>${user.name}</h3>
                    <p class="detail-label">Username: <strong>${user.username}</strong></p>
                    <p class="detail-label">Email: <strong>${user.email || '-'}</strong></p>
                    <p class="detail-label">Role: <strong>${getRoleDisplayName(user.role)}</strong></p>
                    <p class="detail-label">Status: <strong>Aktif</strong></p>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary animated-btn" onclick="this.closest('.modal').remove()">Tutup</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function editUser(userId) {
    const user = DataManager.getUserById(userId);
    if (!user) return;
    
    const teachers = DataManager.getTeachers();
    
    const modal = document.createElement('div');
    modal.className = 'modal animated-fade-in';
    modal.innerHTML = `
        <div class="modal-content large-modal animated-scale-in">
            <div class="modal-header">
                <h3><i class="fas fa-user-edit"></i> Edit User</h3>
                <button class="modal-close animated-btn" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <form id="editUserForm">
                    <div class="photo-upload-section">
                        <label>Foto Profil</label>
                        <div class="photo-upload-wrapper">
                            <img id="editUserPhotoPreview" src="${user.photo}" class="photo-preview">
                            <input type="file" id="editUserPhotoInput" accept="image/*" onchange="previewEditUserPhoto(this)" style="display: none;">
                            <button type="button" class="btn btn-secondary animated-btn" onclick="document.getElementById('editUserPhotoInput').click()">
                                <i class="fas fa-camera"></i> Ubah Foto
                            </button>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label>Username</label>
                        <input type="text" id="editUsername" class="form-control" value="${user.username}" required>
                    </div>
                    
                    <div class="form-group">
                        <label>Nama Lengkap</label>
                        <input type="text" id="editUserName" class="form-control" value="${user.name}" required>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>Email</label>
                            <input type="email" id="editUserEmail" class="form-control" value="${user.email || ''}">
                        </div>
                        <div class="form-group">
                            <label>Role</label>
                            <select id="editUserRole" class="form-control" required>
                                <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>Administrator</option>
                                <option value="kepsek" ${user.role === 'kepsek' ? 'selected' : ''}>Kepala Sekolah</option>
                                <option value="guru" ${user.role === 'guru' ? 'selected' : ''}>Guru</option>
                                <option value="wali" ${user.role === 'wali' ? 'selected' : ''}>Wali Kelas</option>
                            </select>
                        </div>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary animated-btn" onclick="this.closest('.modal').remove()">Batal</button>
                <button class="btn btn-primary animated-btn" onclick="saveEditUser('${userId}')">
                    <i class="fas fa-save"></i> Simpan Perubahan
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function previewEditUserPhoto(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('editUserPhotoPreview').src = e.target.result;
        };
        reader.readAsDataURL(input.files[0]);
    }
}

function saveEditUser(userId) {
    const username = document.getElementById('editUsername').value;
    const name = document.getElementById('editUserName').value;
    const email = document.getElementById('editUserEmail').value;
    const role = document.getElementById('editUserRole').value;
    const photo = document.getElementById('editUserPhotoPreview').src;
    
    const users = DataManager.getUsers();
    const user = users.find(u => u.id === userId);
    
    if (user) {
        // Check username uniqueness (excluding current user)
        if (users.some(u => u.username === username && u.id !== userId)) {
            showNotification('Username sudah digunakan!', 'danger');
            return;
        }
        
        user.username = username;
        user.name = name;
        user.email = email;
        user.role = role;
        user.photo = photo;
        
        DataManager.saveUsers(users);
        showNotification('User berhasil diperbarui!', 'success');
        document.querySelector('.modal').remove();
        loadUsersPage();
    }
}

function resetUserPassword(userId) {
    const user = DataManager.getUserById(userId);
    if (!user) return;
    
    const modal = document.createElement('div');
    modal.className = 'modal animated-fade-in';
    modal.innerHTML = `
        <div class="modal-content animated-scale-in">
            <div class="modal-header">
                <h3><i class="fas fa-key"></i> Reset Password</h3>
                <button class="modal-close animated-btn" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="alert alert-info">
                    <i class="fas fa-info-circle"></i>
                    Reset password untuk user: <strong>${user.name}</strong> (${user.username})
                </div>
                <form id="resetPasswordForm">
                    <div class="form-group">
                        <label>Password Baru</label>
                        <input type="password" id="newPasswordReset" class="form-control" placeholder="Masukkan password baru" required>
                    </div>
                    <div class="form-group">
                        <label>Konfirmasi Password</label>
                        <input type="password" id="confirmPasswordReset" class="form-control" placeholder="Konfirmasi password baru" required>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary animated-btn" onclick="this.closest('.modal').remove()">Batal</button>
                <button class="btn btn-primary animated-btn" onclick="saveResetPassword('${userId}')">
                    <i class="fas fa-check"></i> Reset Password
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function saveResetPassword(userId) {
    const newPassword = document.getElementById('newPasswordReset').value;
    const confirmPassword = document.getElementById('confirmPasswordReset').value;
    
    if (!newPassword || !confirmPassword) {
        showNotification('Lengkapi semua field!', 'danger');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        showNotification('Password tidak cocok!', 'danger');
        return;
    }
    
    if (newPassword.length < 6) {
        showNotification('Password minimal 6 karakter!', 'danger');
        return;
    }
    
    const users = DataManager.getUsers();
    const user = users.find(u => u.id === userId);
    
    if (user) {
        user.password = newPassword;
        DataManager.saveUsers(users);
        
        showNotification('Password berhasil direset!', 'success');
        document.querySelector('.modal').remove();
    }
}

function deleteUser(userId) {
    const user = DataManager.getUserById(userId);
    if (!user) return;
    
    if (user.role === 'admin') {
        showNotification('Tidak dapat menghapus user admin!', 'danger');
        return;
    }
    
    if (confirmDialog(`Hapus user ${user.name}? Tindakan tidak dapat dibatalkan.`)) {
        const users = DataManager.getUsers();
        const filtered = users.filter(u => u.id !== userId);
        DataManager.saveUsers(filtered);
        
        showNotification('User berhasil dihapus!', 'success');
        loadUsersPage();
    }
}
