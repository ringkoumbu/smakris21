// =========================================
// LocalStorage Management
// =========================================

const STORAGE_KEYS = {
    STUDENTS: 'absensi_students',
    TEACHERS: 'absensi_teachers',
    CLASSES: 'absensi_classes',
    SUBJECTS: 'absensi_subjects',
    ATTENDANCE: 'absensi_attendance',
    JOURNAL: 'absensi_journal',
    USERS: 'absensi_users',
    SETTINGS: 'absensi_settings',
    CURRENT_USER: 'absensi_current_user',
    SCHEDULES: 'absensi_schedules'
};

// Storage wrapper with error handling
const Storage = {
    get(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('Error reading from storage:', e);
            return null;
        }
    },
    
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Error writing to storage:', e);
            return false;
        }
    },
    
    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (e) {
            console.error('Error removing from storage:', e);
            return false;
        }
    },
    
    clear() {
        try {
            Object.values(STORAGE_KEYS).forEach(key => {
                if (key !== STORAGE_KEYS.CURRENT_USER) {
                    localStorage.removeItem(key);
                }
            });
            return true;
        } catch (e) {
            console.error('Error clearing storage:', e);
            return false;
        }
    }
};

// Initialize default data
function initializeDefaultData() {
    // Check if data already exists
    if (Storage.get(STORAGE_KEYS.STUDENTS)) {
        return; // Data already initialized
    }
    
    // Settings
    const defaultSettings = {
        schoolName: 'SMA Kristen Waibakul',
        schoolLogo: getDefaultSchoolLogo(),
        schoolHours: {
            start: '07:15',
            end: '14:30'
        },
        academicYear: getCurrentAcademicYear(),
        semester: getCurrentSemester()
    };
    Storage.set(STORAGE_KEYS.SETTINGS, defaultSettings);
    
    // Classes
    const classes = [];
    const grades = [
        { grade: 'X', sections: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'] },
        { grade: 'XI', sections: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'] },
        { grade: 'XII', sections: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'] }
    ];
    
    grades.forEach(({ grade, sections }) => {
        sections.forEach(section => {
            classes.push({
                id: generateId(),
                name: `${grade} ${section}`,
                grade: grade,
                section: section,
                capacity: 36,
                currentStudents: 0,
                waliKelas: null
            });
        });
    });
    Storage.set(STORAGE_KEYS.CLASSES, classes);
    
    // Subjects
    const subjects = [
        { id: generateId(), name: 'Matematika', code: 'MAT' },
        { id: generateId(), name: 'Bahasa Indonesia', code: 'BIN' },
        { id: generateId(), name: 'Bahasa Inggris', code: 'BING' },
        { id: generateId(), name: 'Fisika', code: 'FIS' },
        { id: generateId(), name: 'Kimia', code: 'KIM' },
        { id: generateId(), name: 'Biologi', code: 'BIO' },
        { id: generateId(), name: 'Sejarah', code: 'SEJ' },
        { id: generateId(), name: 'Geografi', code: 'GEO' },
        { id: generateId(), name: 'Ekonomi', code: 'EKO' },
        { id: generateId(), name: 'Sosiologi', code: 'SOS' },
        { id: generateId(), name: 'Pendidikan Agama', code: 'PAK' },
        { id: generateId(), name: 'PJOK', code: 'PJOK' },
        { id: generateId(), name: 'Seni Budaya', code: 'SB' },
        { id: generateId(), name: 'Prakarya', code: 'PKW' }
    ];
    Storage.set(STORAGE_KEYS.SUBJECTS, subjects);
    
    // Teachers
    const teachers = [
        {
            id: 'T001',
            nip: '196501011990031001',
            name: 'Dr. Maria Magdalena, S.Pd., M.Pd',
            email: 'maria@smawaibakul.sch.id',
            phone: '081234567801',
            gender: 'Perempuan',
            address: 'Jl. Pendidikan No. 123, Waibakul',
            subjects: [subjects[0].id, subjects[3].id],
            photo: getDefaultAvatar('Maria Magdalena'),
            role: 'Kepala Sekolah',
            isWaliKelas: false,
            classId: null
        },
        {
            id: 'T002',
            nip: '197002021995121002',
            name: 'Bapak Yohanes Setiawan, S.Pd',
            email: 'yohanes@smawaibakul.sch.id',
            phone: '081234567802',
            gender: 'Laki-laki',
            address: 'Jl. Guru No. 45, Waibakul',
            subjects: [subjects[0].id],
            photo: getDefaultAvatar('Yohanes Setiawan'),
            role: 'Guru',
            isWaliKelas: true,
            classId: classes[0].id
        },
        {
            id: 'T003',
            nip: '198103031999032001',
            name: 'Ibu Elisabeth Tandirerung, S.Pd',
            email: 'elisabeth@smawaibakul.sch.id',
            phone: '081234567803',
            gender: 'Perempuan',
            address: 'Jl. Pendidik No. 12, Waibakul',
            subjects: [subjects[1].id],
            photo: getDefaultAvatar('Elisabeth Tandirerung'),
            role: 'Guru',
            isWaliKelas: true,
            classId: classes[1].id
        },
        {
            id: 'T004',
            nip: '197504042000041001',
            name: 'Bapak Petrus Ratu, S.Pd., M.Pd',
            email: 'petrus@smawaibakul.sch.id',
            phone: '081234567804',
            gender: 'Laki-laki',
            address: 'Jl. Pahlawan No. 89, Waibakul',
            subjects: [subjects[2].id],
            photo: getDefaultAvatar('Petrus Ratu'),
            role: 'Guru',
            isWaliKelas: false,
            classId: null
        },
        {
            id: 'T005',
            nip: '198205052005052002',
            name: 'Ibu Agnes Parera, S.Si',
            email: 'agnes@smawaibakul.sch.id',
            phone: '081234567805',
            gender: 'Perempuan',
            address: 'Jl. Ilmu No. 56, Waibakul',
            subjects: [subjects[4].id, subjects[5].id],
            photo: getDefaultAvatar('Agnes Parera'),
            role: 'Guru',
            isWaliKelas: true,
            classId: classes[2].id
        }
    ];
    
    // Update wali kelas in classes
    classes[0].waliKelas = teachers[1].id;
    classes[1].waliKelas = teachers[2].id;
    classes[2].waliKelas = teachers[4].id;
    
    Storage.set(STORAGE_KEYS.TEACHERS, teachers);
    Storage.set(STORAGE_KEYS.CLASSES, classes);
    
    // Students (sample data)
    const students = [];
    const firstNames = ['Agus', 'Budi', 'Citra', 'Dina', 'Eko', 'Fajar', 'Gita', 'Hadi', 'Indah', 'Joko', 'Kartika', 'Lina', 'Made', 'Nina', 'Oscar', 'Putri', 'Rendi', 'Sari', 'Tono', 'Umi'];
    const lastNames = ['Pratama', 'Santoso', 'Wijaya', 'Kusuma', 'Saputra', 'Lestari', 'Handoko', 'Permata', 'Nugraha', 'Cahaya'];
    
    classes.forEach((classData, classIndex) => {
        const studentsPerClass = 30 + Math.floor(Math.random() * 6);
        
        for (let i = 0; i < studentsPerClass; i++) {
            const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
            const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
            const fullName = `${firstName} ${lastName}`;
            const studentNumber = (classIndex * 100 + i + 1).toString().padStart(4, '0');
            
            students.push({
                id: `S${studentNumber}`,
                nis: `2024${studentNumber}`,
                nisn: `00${studentNumber}${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
                name: fullName,
                classId: classData.id,
                gender: Math.random() > 0.5 ? 'Laki-laki' : 'Perempuan',
                birthDate: `200${Math.floor(Math.random() * 9)}-0${Math.floor(Math.random() * 9) + 1}-${Math.floor(Math.random() * 28) + 1}`,
                address: `Jl. Siswa No. ${i + 1}, Waibakul`,
                phone: `0812345678${(10 + i).toString().padStart(2, '0')}`,
                parentName: `Orang Tua ${fullName}`,
                parentPhone: `0823456789${(10 + i).toString().padStart(2, '0')}`,
                photo: getDefaultAvatar(fullName),
                qrCode: null,
                status: 'active'
            });
        }
        
        classData.currentStudents = studentsPerClass;
    });
    
    Storage.set(STORAGE_KEYS.STUDENTS, students);
    Storage.set(STORAGE_KEYS.CLASSES, classes);
    
    // Users
    const users = [
        {
            id: 'U001',
            username: 'admin',
            password: 'admin123',
            role: 'admin',
            name: 'Administrator',
            email: 'admin@smawaibakul.sch.id',
            photo: getDefaultAvatar('Admin')
        },
        {
            id: 'U002',
            username: 'kepsek',
            password: 'kepsek123',
            role: 'kepsek',
            teacherId: teachers[0].id,
            name: teachers[0].name,
            email: teachers[0].email,
            photo: teachers[0].photo
        },
        {
            id: 'U003',
            username: 'guru1',
            password: 'guru123',
            role: 'guru',
            teacherId: teachers[1].id,
            name: teachers[1].name,
            email: teachers[1].email,
            photo: teachers[1].photo
        },
        {
            id: 'U004',
            username: 'wali1',
            password: 'wali123',
            role: 'wali',
            teacherId: teachers[1].id,
            name: teachers[1].name,
            email: teachers[1].email,
            photo: teachers[1].photo
        },
        {
            id: 'U005',
            username: 'guru2',
            password: 'guru123',
            role: 'guru',
            teacherId: teachers[2].id,
            name: teachers[2].name,
            email: teachers[2].email,
            photo: teachers[2].photo
        }
    ];
    Storage.set(STORAGE_KEYS.USERS, users);
    
    // Initialize empty arrays for attendance and journal
    Storage.set(STORAGE_KEYS.ATTENDANCE, []);
    Storage.set(STORAGE_KEYS.JOURNAL, []);
    
    // Initialize sample schedules
    const schedules = [
        // Senin
        { id: generateId(), day: 'Senin', period: 1, startTime: '07:15', endTime: '08:45', teacherId: teachers[1].id, subjectId: subjects[0].id, classId: classes[0].id },
        { id: generateId(), day: 'Senin', period: 2, startTime: '08:45', endTime: '10:15', teacherId: teachers[2].id, subjectId: subjects[1].id, classId: classes[1].id },
        { id: generateId(), day: 'Senin', period: 3, startTime: '10:30', endTime: '12:00', teacherId: teachers[3].id, subjectId: subjects[2].id, classId: classes[2].id },
        
        // Selasa
        { id: generateId(), day: 'Selasa', period: 1, startTime: '07:15', endTime: '08:45', teacherId: teachers[4].id, subjectId: subjects[4].id, classId: classes[0].id },
        { id: generateId(), day: 'Selasa', period: 2, startTime: '08:45', endTime: '10:15', teacherId: teachers[1].id, subjectId: subjects[0].id, classId: classes[2].id },
        
        // Rabu
        { id: generateId(), day: 'Rabu', period: 1, startTime: '07:15', endTime: '08:45', teacherId: teachers[1].id, subjectId: subjects[0].id, classId: classes[1].id },
        { id: generateId(), day: 'Rabu', period: 2, startTime: '08:45', endTime: '10:15', teacherId: teachers[2].id, subjectId: subjects[1].id, classId: classes[0].id },
        
        // Kamis
        { id: generateId(), day: 'Kamis', period: 1, startTime: '07:15', endTime: '08:45', teacherId: teachers[3].id, subjectId: subjects[2].id, classId: classes[0].id },
        { id: generateId(), day: 'Kamis', period: 2, startTime: '08:45', endTime: '10:15', teacherId: teachers[4].id, subjectId: subjects[5].id, classId: classes[1].id },
        
        // Jumat
        { id: generateId(), day: 'Jumat', period: 1, startTime: '07:15', endTime: '08:45', teacherId: teachers[1].id, subjectId: subjects[0].id, classId: classes[0].id },
        { id: generateId(), day: 'Jumat', period: 2, startTime: '08:45', endTime: '10:15', teacherId: teachers[2].id, subjectId: subjects[1].id, classId: classes[2].id }
    ];
    Storage.set(STORAGE_KEYS.SCHEDULES, schedules);
    
    console.log('Default data initialized successfully');
}

// Data access functions
const DataManager = {
    // Students
    getStudents() {
        return Storage.get(STORAGE_KEYS.STUDENTS) || [];
    },
    
    getStudentById(id) {
        const students = this.getStudents();
        return students.find(s => s.id === id);
    },
    
    getStudentsByClass(classId) {
        const students = this.getStudents();
        return students.filter(s => s.classId === classId);
    },
    
    saveStudent(student) {
        const students = this.getStudents();
        const index = students.findIndex(s => s.id === student.id);
        
        if (index >= 0) {
            students[index] = student;
        } else {
            students.push(student);
        }
        
        return Storage.set(STORAGE_KEYS.STUDENTS, students);
    },
    
    deleteStudent(id) {
        const students = this.getStudents();
        const filtered = students.filter(s => s.id !== id);
        return Storage.set(STORAGE_KEYS.STUDENTS, filtered);
    },
    
    // Teachers
    getTeachers() {
        return Storage.get(STORAGE_KEYS.TEACHERS) || [];
    },
    
    getTeacherById(id) {
        const teachers = this.getTeachers();
        return teachers.find(t => t.id === id);
    },
    
    saveTeacher(teacher) {
        const teachers = this.getTeachers();
        const index = teachers.findIndex(t => t.id === teacher.id);
        
        if (index >= 0) {
            teachers[index] = teacher;
        } else {
            teachers.push(teacher);
        }
        
        return Storage.set(STORAGE_KEYS.TEACHERS, teachers);
    },
    
    deleteTeacher(id) {
        const teachers = this.getTeachers();
        const filtered = teachers.filter(t => t.id !== id);
        return Storage.set(STORAGE_KEYS.TEACHERS, filtered);
    },
    
    // Classes
    getClasses() {
        return Storage.get(STORAGE_KEYS.CLASSES) || [];
    },
    
    getClassById(id) {
        const classes = this.getClasses();
        return classes.find(c => c.id === id);
    },
    
    saveClass(classData) {
        const classes = this.getClasses();
        const index = classes.findIndex(c => c.id === classData.id);
        
        if (index >= 0) {
            classes[index] = classData;
        } else {
            classes.push(classData);
        }
        
        return Storage.set(STORAGE_KEYS.CLASSES, classes);
    },
    
    deleteClass(id) {
        const classes = this.getClasses();
        const filtered = classes.filter(c => c.id !== id);
        return Storage.set(STORAGE_KEYS.CLASSES, filtered);
    },
    
    // Subjects
    getSubjects() {
        return Storage.get(STORAGE_KEYS.SUBJECTS) || [];
    },
    
    getSubjectById(id) {
        const subjects = this.getSubjects();
        return subjects.find(s => s.id === id);
    },
    
    saveSubject(subject) {
        const subjects = this.getSubjects();
        const index = subjects.findIndex(s => s.id === subject.id);
        
        if (index >= 0) {
            subjects[index] = subject;
        } else {
            subjects.push(subject);
        }
        
        return Storage.set(STORAGE_KEYS.SUBJECTS, subjects);
    },
    
    deleteSubject(id) {
        const subjects = this.getSubjects();
        const filtered = subjects.filter(s => s.id !== id);
        return Storage.set(STORAGE_KEYS.SUBJECTS, filtered);
    },
    
    // Attendance
    getAttendance() {
        return Storage.get(STORAGE_KEYS.ATTENDANCE) || [];
    },
    
    getAttendanceByDate(date) {
        const attendance = this.getAttendance();
        const dateStr = new Date(date).toDateString();
        return attendance.filter(a => new Date(a.date).toDateString() === dateStr);
    },
    
    getAttendanceByStudent(studentId, startDate, endDate) {
        const attendance = this.getAttendance();
        return attendance.filter(a => {
            if (a.studentId !== studentId) return false;
            const date = new Date(a.date);
            return date >= new Date(startDate) && date <= new Date(endDate);
        });
    },
    
    saveAttendance(record) {
        const attendance = this.getAttendance();
        const index = attendance.findIndex(a => a.id === record.id);
        
        if (index >= 0) {
            attendance[index] = record;
        } else {
            attendance.push(record);
        }
        
        return Storage.set(STORAGE_KEYS.ATTENDANCE, attendance);
    },
    
    // Journal
    getJournal() {
        return Storage.get(STORAGE_KEYS.JOURNAL) || [];
    },
    
    getJournalByTeacher(teacherId) {
        const journal = this.getJournal();
        return journal.filter(j => j.teacherId === teacherId);
    },
    
    getJournalByDate(date) {
        const journal = this.getJournal();
        const dateStr = new Date(date).toDateString();
        return journal.filter(j => new Date(j.date).toDateString() === dateStr);
    },
    
    saveJournal(entry) {
        const journal = this.getJournal();
        const index = journal.findIndex(j => j.id === entry.id);
        
        if (index >= 0) {
            journal[index] = entry;
        } else {
            journal.push(entry);
        }
        
        return Storage.set(STORAGE_KEYS.JOURNAL, journal);
    },
    
    deleteJournal(id) {
        const journal = this.getJournal();
        const filtered = journal.filter(j => j.id !== id);
        return Storage.set(STORAGE_KEYS.JOURNAL, filtered);
    },
    
    // Users
    getUsers() {
        return Storage.get(STORAGE_KEYS.USERS) || [];
    },
    
    getUserById(id) {
        const users = this.getUsers();
        return users.find(u => u.id === id);
    },
    
    getUserByUsername(username) {
        const users = this.getUsers();
        return users.find(u => u.username === username);
    },
    
    saveUsers(users) {
        return Storage.set(STORAGE_KEYS.USERS, users);
    },
    
    // Settings
    getSettings() {
        return Storage.get(STORAGE_KEYS.SETTINGS) || {
            schoolName: 'SMA Kristen Waibakul',
            schoolLogo: getDefaultSchoolLogo(),
            schoolHours: { start: '07:15', end: '14:30' }
        };
    },
    
    saveSettings(settings) {
        return Storage.set(STORAGE_KEYS.SETTINGS, settings);
    },
    
    // Current User
    getCurrentUser() {
        return Storage.get(STORAGE_KEYS.CURRENT_USER);
    },
    
    setCurrentUser(user) {
        return Storage.set(STORAGE_KEYS.CURRENT_USER, user);
    },
    
    clearCurrentUser() {
        return Storage.remove(STORAGE_KEYS.CURRENT_USER);
    },
    
    // Schedules
    getSchedules() {
        return Storage.get(STORAGE_KEYS.SCHEDULES) || [];
    },
    
    getSchedulesByTeacher(teacherId) {
        const schedules = this.getSchedules();
        return schedules.filter(s => s.teacherId === teacherId);
    },
    
    getSchedulesByDay(day) {
        const schedules = this.getSchedules();
        return schedules.filter(s => s.day === day);
    },
    
    getSchedulesByClass(classId) {
        const schedules = this.getSchedules();
        return schedules.filter(s => s.classId === classId);
    },
    
    getTodayScheduleForTeacher(teacherId) {
        const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
        const today = days[new Date().getDay()];
        const schedules = this.getSchedules();
        return schedules.filter(s => s.teacherId === teacherId && s.day === today);
    },
    
    saveSchedule(schedule) {
        const schedules = this.getSchedules();
        const index = schedules.findIndex(s => s.id === schedule.id);
        
        if (index >= 0) {
            schedules[index] = schedule;
        } else {
            schedules.push(schedule);
        }
        
        return Storage.set(STORAGE_KEYS.SCHEDULES, schedules);
    },
    
    deleteSchedule(id) {
        const schedules = this.getSchedules();
        const filtered = schedules.filter(s => s.id !== id);
        return Storage.set(STORAGE_KEYS.SCHEDULES, filtered);
    },
    
    // Barcode validation
    isBarcodeUnique(barcode, excludeStudentId = null) {
        const students = this.getStudents();
        return !students.some(s => 
            s.qrCode === barcode && s.id !== excludeStudentId
        );
    },
    
    getStudentByBarcode(barcode) {
        const students = this.getStudents();
        return students.find(s => s.qrCode === barcode);
    },
    
    // Attendance validation
    hasAttendedToday(studentId) {
        const today = new Date().toDateString();
        const attendance = this.getAttendanceByDate(today);
        return attendance.some(a => a.studentId === studentId && a.checkIn);
    },
    
    deleteAttendance(id) {
        const attendance = this.getAttendance();
        const filtered = attendance.filter(a => a.id !== id);
        return Storage.set(STORAGE_KEYS.ATTENDANCE, filtered);
    }
};
