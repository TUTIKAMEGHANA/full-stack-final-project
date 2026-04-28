/**
 * Mock API Server — No MySQL required.
 * Runs on port 5000 and provides realistic demo data for all endpoints.
 * Replace with the real server.js once MySQL is configured.
 */
require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const jwt     = require('jsonwebtoken');
const bcrypt  = require('bcryptjs');

const app = express();
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

const SECRET = process.env.JWT_SECRET || 'mock_secret_key_2024';

// ── In-memory store ───────────────────────────────────────────────
const USERS = [
  { id: 1, email: 'student@demo.com', password_hash: bcrypt.hashSync('student123', 10), role: 'student', is_active: true },
  { id: 2, email: 'admin@demo.com',   password_hash: bcrypt.hashSync('admin123',   10), role: 'admin',   is_active: true },
];

const STUDENT_PROFILE = {
  id: 1, user_id: 1, student_code: 'STU2024001',
  first_name: 'Megana', last_name: 'Sharma',
  date_of_birth: '2002-03-15', gender: 'female',
  phone: '+91 9876543210', address: '12, MG Road, Bangalore - 560001',
  profile_picture: null,
  guardian_name: 'Rajesh Sharma', guardian_relation: 'Father',
  guardian_phone: '+91 9123456789', guardian_email: 'rajesh.sharma@email.com',
  previous_institution: 'Delhi Public School', previous_qualification: 'Class XII (CBSE)',
  year_of_passing: 2020, gpa_previous: 9.2,
  enrollment_year: 2021, semester: 4, department: 'Computer Science',
  user: { email: 'student@demo.com', role: 'student' },
};

const COURSES = [
  { id: 1, code: 'CS401', title: 'Data Structures & Algorithms', description: 'Comprehensive study of data structures and algorithm design.', credits: 4, department: 'Computer Science', teacher_id: null, max_seats: 60, semester: 4, is_active: true, teacher: { email: 'prof.kumar@demo.com' },
    syllabus: 'Unit 1: Arrays, Linked Lists, Stacks & Queues\nUnit 2: Trees — Binary Trees, BST, AVL Trees, Heaps\nUnit 3: Graphs — BFS, DFS, Shortest Path Algorithms\nUnit 4: Sorting & Searching — QuickSort, MergeSort, Binary Search\nUnit 5: Dynamic Programming & Greedy Algorithms\nUnit 6: Space & Time Complexity Analysis' },
  { id: 2, code: 'CS402', title: 'Database Management Systems', description: 'Relational databases, SQL, normalization and transaction management.', credits: 3, department: 'Computer Science', teacher_id: null, max_seats: 55, semester: 4, is_active: true, teacher: { email: 'prof.rao@demo.com' },
    syllabus: 'Unit 1: Introduction to DBMS — ER Model, Relational Model\nUnit 2: SQL — DDL, DML, DCL, Joins, Subqueries\nUnit 3: Normalization — 1NF, 2NF, 3NF, BCNF\nUnit 4: Transaction Management — ACID Properties, Concurrency Control\nUnit 5: Indexing & Hashing\nUnit 6: NoSQL Databases — MongoDB Basics' },
  { id: 3, code: 'CS403', title: 'Operating Systems', description: 'Process management, memory management, file systems and I/O.', credits: 4, department: 'Computer Science', teacher_id: null, max_seats: 60, semester: 4, is_active: true, teacher: { email: 'prof.singh@demo.com' },
    syllabus: 'Unit 1: OS Concepts — Processes, Threads, Scheduling Algorithms\nUnit 2: Process Synchronization — Semaphores, Monitors, Deadlocks\nUnit 3: Memory Management — Paging, Segmentation, Virtual Memory\nUnit 4: File Systems — Directory Structure, File Allocation Methods\nUnit 5: I/O Systems & Device Management\nUnit 6: Security & Protection Mechanisms' },
  { id: 4, code: 'CS404', title: 'Computer Networks', description: 'Network protocols, TCP/IP, routing and security basics.', credits: 3, department: 'Computer Science', teacher_id: null, max_seats: 50, semester: 4, is_active: true, teacher: null,
    syllabus: 'Unit 1: Network Models — OSI & TCP/IP Layers\nUnit 2: Data Link Layer — Framing, Error Control, MAC Protocols\nUnit 3: Network Layer — IP Addressing, Subnetting, Routing Protocols\nUnit 4: Transport Layer — TCP, UDP, Flow Control\nUnit 5: Application Layer — HTTP, DNS, SMTP, FTP\nUnit 6: Network Security — SSL/TLS, Firewalls, VPN' },
  { id: 5, code: 'MA401', title: 'Discrete Mathematics', description: 'Logic, sets, relations, graph theory and combinatorics.', credits: 3, department: 'Mathematics', teacher_id: null, max_seats: 80, semester: 4, is_active: true, teacher: null,
    syllabus: 'Unit 1: Mathematical Logic — Propositions, Predicates, Proofs\nUnit 2: Set Theory — Relations, Functions, Equivalence Classes\nUnit 3: Combinatorics — Permutations, Combinations, Pigeonhole Principle\nUnit 4: Graph Theory — Trees, Paths, Euler & Hamiltonian Graphs\nUnit 5: Algebraic Structures — Groups, Rings, Lattices\nUnit 6: Formal Languages & Automata' },
  { id: 6, code: 'CS301', title: 'Object-Oriented Programming', description: 'OOP concepts using Java and design patterns.', credits: 3, department: 'Computer Science', teacher_id: null, max_seats: 60, semester: 3, is_active: true, teacher: null,
    syllabus: 'Unit 1: OOP Fundamentals — Classes, Objects, Encapsulation\nUnit 2: Inheritance & Polymorphism\nUnit 3: Abstraction & Interfaces\nUnit 4: Exception Handling & File I/O\nUnit 5: Collections Framework & Generics\nUnit 6: Design Patterns — Singleton, Factory, Observer, MVC' },
];

const ENROLLMENTS = [
  { id: 1, student_id: 1, course_id: 1, status: 'active', enrolled_at: '2024-01-10', course: COURSES[0] },
  { id: 2, student_id: 1, course_id: 2, status: 'active', enrolled_at: '2024-01-10', course: COURSES[1] },
  { id: 3, student_id: 1, course_id: 3, status: 'active', enrolled_at: '2024-01-10', course: COURSES[2] },
];

const ATTENDANCE = [
  { id: 1, student_id: 1, course_id: 1, session_date: '2024-03-01', status: 'present', course: { id: 1, code: 'CS401', title: 'Data Structures & Algorithms' } },
  { id: 2, student_id: 1, course_id: 1, session_date: '2024-03-03', status: 'present', course: { id: 1, code: 'CS401', title: 'Data Structures & Algorithms' } },
  { id: 3, student_id: 1, course_id: 1, session_date: '2024-03-05', status: 'absent',  course: { id: 1, code: 'CS401', title: 'Data Structures & Algorithms' } },
  { id: 4, student_id: 1, course_id: 1, session_date: '2024-03-08', status: 'present', course: { id: 1, code: 'CS401', title: 'Data Structures & Algorithms' } },
  { id: 5, student_id: 1, course_id: 1, session_date: '2024-03-10', status: 'present', course: { id: 1, code: 'CS401', title: 'Data Structures & Algorithms' } },
  { id: 6, student_id: 1, course_id: 2, session_date: '2024-03-01', status: 'present', course: { id: 2, code: 'CS402', title: 'Database Management Systems' } },
  { id: 7, student_id: 1, course_id: 2, session_date: '2024-03-04', status: 'late',    course: { id: 2, code: 'CS402', title: 'Database Management Systems' } },
  { id: 8, student_id: 1, course_id: 2, session_date: '2024-03-07', status: 'absent',  course: { id: 2, code: 'CS402', title: 'Database Management Systems' } },
  { id: 9, student_id: 1, course_id: 2, session_date: '2024-03-11', status: 'absent',  course: { id: 2, code: 'CS402', title: 'Database Management Systems' } },
  { id:10, student_id: 1, course_id: 3, session_date: '2024-03-02', status: 'present', course: { id: 3, code: 'CS403', title: 'Operating Systems' } },
  { id:11, student_id: 1, course_id: 3, session_date: '2024-03-06', status: 'present', course: { id: 3, code: 'CS403', title: 'Operating Systems' } },
  { id:12, student_id: 1, course_id: 3, session_date: '2024-03-09', status: 'present', course: { id: 3, code: 'CS403', title: 'Operating Systems' } },
];

const EXAMS = [
  { id: 1, course_id: 1, title: 'Midterm Exam - DSA', exam_type: 'midterm', exam_date: '2024-03-20T10:00:00', total_marks: 100, venue: 'Hall A', course: { id:1, code:'CS401', title:'Data Structures & Algorithms' } },
  { id: 2, course_id: 2, title: 'Midterm Exam - DBMS', exam_type: 'midterm', exam_date: '2024-03-22T10:00:00', total_marks: 100, venue: 'Hall B', course: { id:2, code:'CS402', title:'Database Management Systems' } },
  { id: 3, course_id: 3, title: 'Midterm Exam - OS',   exam_type: 'midterm', exam_date: '2024-03-25T10:00:00', total_marks: 100, venue: 'Hall A', course: { id:3, code:'CS403', title:'Operating Systems' } },
  { id: 4, course_id: 1, title: 'Final Exam - DSA',    exam_type: 'final',   exam_date: '2024-05-15T10:00:00', total_marks: 100, venue: 'Hall C', course: { id:1, code:'CS401', title:'Data Structures & Algorithms' } },
];

const EXAM_RESULTS = [
  { id:1, exam_id:1, student_id:1, marks_obtained:87, grade:'A',  remarks:'Excellent performance', published_at:'2024-03-25', exam: { ...EXAMS[0] } },
  { id:2, exam_id:2, student_id:1, marks_obtained:74, grade:'B+', remarks:'Good understanding of SQL', published_at:'2024-03-27', exam: { ...EXAMS[1] } },
  { id:3, exam_id:3, student_id:1, marks_obtained:91, grade:'A+', remarks:'Outstanding!', published_at:'2024-03-30', exam: { ...EXAMS[2] } },
];

const BOOKS = [
  { id:1, isbn:'978-0-13-110362-7', title:'Introduction to Algorithms', author:'Cormen, Leiserson, Rivest', publisher:'MIT Press', category:'Computer Science', total_copies:5, available_copies:3 },
  { id:2, isbn:'978-0-13-468599-1', title:'Database System Concepts', author:'Silberschatz, Korth', publisher:'McGraw-Hill', category:'Databases', total_copies:4, available_copies:2 },
  { id:3, isbn:'978-0-13-313499-7', title:'Operating System Concepts', author:'Silberschatz, Galvin', publisher:'Wiley', category:'Systems', total_copies:6, available_copies:4 },
  { id:4, isbn:'978-0-13-235088-4', title:'Computer Networks', author:'Tanenbaum', publisher:'Pearson', category:'Networks', total_copies:3, available_copies:1 },
  { id:5, isbn:'978-0-13-227349-5', title:'Discrete Mathematics', author:'Rosen', publisher:'McGraw-Hill', category:'Mathematics', total_copies:8, available_copies:5 },
];

const BOOK_ISSUES = [
  { id:1, book_id:1, student_id:1, due_date:'2024-04-10', returned_at:'2024-04-08', fine_amount:0, issued_at:'2024-03-25', book: BOOKS[0] },
  { id:2, book_id:2, student_id:1, due_date:'2024-04-15', returned_at:null, fine_amount:0, issued_at:'2024-04-01', book: BOOKS[1] },
];

const STUDENTS_LIST = [
  { id:1, user_id:1, student_code:'STU2024001', first_name:'Megana', last_name:'Sharma', department:'Computer Science', semester:4, enrollment_year:2021, phone:'+91 9876543210', gender:'female', guardian_name:'Rajesh Sharma', guardian_phone:'+91 9123456789', user:{email:'student@demo.com', is_active:true} },
  { id:2, user_id:3, student_code:'STU2024002', first_name:'Arjun',  last_name:'Nair',   department:'Computer Science', semester:4, enrollment_year:2021, phone:'+91 9812345678', gender:'male',   guardian_name:'Suresh Nair',    guardian_phone:'+91 9234567890', user:{email:'arjun@demo.com',  is_active:true} },
  { id:3, user_id:4, student_code:'STU2024003', first_name:'Priya',  last_name:'Patel',  department:'Electronics',     semester:3, enrollment_year:2022, phone:'+91 9823456789', gender:'female', guardian_name:'Mohan Patel',    guardian_phone:'+91 9345678901', user:{email:'priya@demo.com',  is_active:true} },
  { id:4, user_id:5, student_code:'STU2024004', first_name:'Rohit',  last_name:'Gupta',  department:'Mechanical',      semester:2, enrollment_year:2023, phone:'+91 9834567890', gender:'male',   guardian_name:'Amit Gupta',     guardian_phone:'+91 9456789012', user:{email:'rohit@demo.com',  is_active:true} },
  { id:5, user_id:6, student_code:'STU2024005', first_name:'Sneha',  last_name:'Reddy',  department:'Computer Science', semester:4, enrollment_year:2021, phone:'+91 9845678901', gender:'female', guardian_name:'Venkat Reddy',   guardian_phone:'+91 9567890123', user:{email:'sneha@demo.com',  is_active:true} },
];

// ── Auth helpers ───────────────────────────────────────────────────
const makeToken = (u) => jwt.sign({ id: u.id, role: u.role, email: u.email }, SECRET, { expiresIn: '2h' });

const authMw = (req, res, next) => {
  const h = req.headers.authorization;
  if (!h) return res.status(401).json({ message: 'No token' });
  try { req.user = jwt.verify(h.split(' ')[1], SECRET); next(); }
  catch { res.status(401).json({ message: 'Invalid token' }); }
};

// ── Auth Routes ────────────────────────────────────────────────────
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = USERS.find(u => u.email === email);
  if (!user || !(await bcrypt.compare(password, user.password_hash)))
    return res.status(401).json({ message: 'Invalid credentials.' });

  if (user.role === 'admin') {
    // Simulate OTP — in demo just echo it to console
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    console.log(`\n🔐 DEMO OTP for ${email}: ${otp}\n`);
    return res.json({ otpRequired: true, userId: user.id, message: 'OTP sent. Check server console for demo OTP.' });
  }

  const token = makeToken(user);
  res.json({
    accessToken: token, refreshToken: token,
    user: { id: user.id, email: user.email, role: user.role, name: 'Megana Sharma', studentCode: 'STU2024001', department: 'Computer Science', semester: 4 },
  });
});

app.post('/api/auth/admin/verify-otp', (req, res) => {
  // In demo mode, accept any 6-digit OTP
  const { userId, otp } = req.body;
  if (!otp || otp.length !== 6) return res.status(400).json({ message: 'Enter 6-digit OTP.' });
  const user = USERS.find(u => u.id === parseInt(userId));
  if (!user) return res.status(404).json({ message: 'User not found.' });
  const token = makeToken(user);
  res.json({ accessToken: token, refreshToken: token, user: { id: user.id, email: user.email, role: user.role, name: 'Administrator' } });
});

app.post('/api/auth/admin/request-otp', (req, res) => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  console.log(`\n🔐 DEMO OTP resent: ${otp}\n`);
  res.json({ message: 'OTP resent. Check server console for demo OTP.' });
});

// ── Self-Registration ──────────────────────────────────────────────
app.post('/api/auth/register', async (req, res) => {
  const { email, password, role = 'student', studentData } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' });
  if (USERS.find(u => u.email === email))
    return res.status(409).json({ message: 'An account with this email already exists.' });

  const hash = await bcrypt.hash(password, 10);
  const newUser = { id: USERS.length + 1, email, password_hash: hash, role: 'student', is_active: true };
  USERS.push(newUser);

  if (studentData) {
    const s = {
      id: STUDENTS_LIST.length + 1,
      user_id: newUser.id,
      student_code: studentData.student_code || `STU${Date.now()}`,
      first_name: studentData.first_name || '',
      last_name: studentData.last_name || '',
      department: studentData.department || '',
      semester: studentData.semester || 1,
      enrollment_year: studentData.enrollment_year || new Date().getFullYear(),
      phone: studentData.phone || '',
      gender: studentData.gender || '',
      guardian_name: '', guardian_phone: '',
      user: { email, is_active: true },
    };
    STUDENTS_LIST.push(s);
    console.log(`\n✅ New student registered: ${email} (${s.student_code})\n`);
  }

  res.status(201).json({ message: 'Account created successfully. Please log in.', email });
});

app.post('/api/auth/register-admin', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' });
  if (USERS.find(u => u.email === email))
    return res.status(409).json({ message: 'An account with this email already exists.' });

  const hash = await bcrypt.hash(password, 10);
  USERS.push({ id: USERS.length + 1, email, password_hash: hash, role: 'admin', is_active: true });
  console.log(`\n✅ New admin registered: ${email}\n`);
  res.status(201).json({ message: 'Admin account created. You will need OTP verification to log in.', email });
});

// ── Student Routes ─────────────────────────────────────────────────
app.get('/api/students/profile', authMw, (req, res) => res.json(STUDENT_PROFILE));
app.put('/api/students/profile', authMw, (req, res) => { Object.assign(STUDENT_PROFILE, req.body); res.json({ message: 'Profile updated.', student: STUDENT_PROFILE }); });

app.get('/api/students/courses', authMw, (req, res) => res.json(ENROLLMENTS));

app.get('/api/students/attendance', authMw, (req, res) => {
  const records = ATTENDANCE;
  const summary = {};
  records.forEach(r => {
    if (!summary[r.course_id]) summary[r.course_id] = { course: r.course, total:0, present:0, absent:0, late:0, excused:0 };
    summary[r.course_id].total++;
    summary[r.course_id][r.status]++;
  });
  res.json({ records, summary: Object.values(summary) });
});

app.get('/api/students/exam/results', authMw, (req, res) => res.json(EXAM_RESULTS));
app.get('/api/students/library', authMw, (req, res) => res.json(BOOK_ISSUES));

app.post('/api/students/registration', authMw, (req, res) => {
  const { courseId } = req.body;
  const already = ENROLLMENTS.find(e => e.course_id === courseId && e.status === 'active');
  if (already) return res.status(409).json({ message: 'Already enrolled in this course.' });
  const course = COURSES.find(c => c.id === courseId);
  if (!course) return res.status(404).json({ message: 'Course not found.' });
  const newEnr = { id: ENROLLMENTS.length + 1, student_id: 1, course_id: courseId, status: 'active', enrolled_at: new Date().toISOString(), course };
  ENROLLMENTS.push(newEnr);
  res.status(201).json({ message: 'Enrolled successfully.', enrollment: newEnr });
});

app.delete('/api/students/registration/:courseId', authMw, (req, res) => {
  const idx = ENROLLMENTS.findIndex(e => e.course_id === parseInt(req.params.courseId) && e.status === 'active');
  if (idx === -1) return res.status(404).json({ message: 'Enrollment not found.' });
  ENROLLMENTS[idx].status = 'dropped';
  res.json({ message: 'Course dropped.' });
});

// ── Course Routes ──────────────────────────────────────────────────
app.get('/api/courses', authMw, (req, res) => res.json(COURSES));
app.post('/api/courses', authMw, (req, res) => {
  const c = { id: COURSES.length + 1, ...req.body, is_active: true, teacher: null };
  COURSES.push(c);
  res.status(201).json({ message: 'Course created.', course: c });
});
app.put('/api/courses/:id', authMw, (req, res) => {
  const idx = COURSES.findIndex(c => c.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ message: 'Not found.' });
  Object.assign(COURSES[idx], req.body);
  res.json({ message: 'Course updated.', course: COURSES[idx] });
});
app.delete('/api/courses/:id', authMw, (req, res) => {
  const c = COURSES.find(c => c.id === parseInt(req.params.id));
  if (!c) return res.status(404).json({ message: 'Not found.' });
  c.is_active = false;
  res.json({ message: 'Course deactivated.' });
});

// ── Library Routes ─────────────────────────────────────────────────
app.get('/api/library/books', authMw, (req, res) => {
  const { q } = req.query;
  const results = q ? BOOKS.filter(b => b.title.toLowerCase().includes(q.toLowerCase()) || b.author.toLowerCase().includes(q.toLowerCase())) : BOOKS;
  res.json(results);
});

// ── Exam Routes ────────────────────────────────────────────────────
app.get('/api/exams', authMw, (req, res) => res.json(EXAMS));

// ── Admin Routes ───────────────────────────────────────────────────
app.get('/api/admin/dashboard/stats', authMw, (req, res) => {
  res.json({ totalStudents: 5, totalCourses: 6, totalEnrollments: 3, totalExams: 4, attendanceRate: 76.5 });
});

app.get('/api/admin/students', authMw, (req, res) => {
  const { q, page = 1, limit = 15 } = req.query;
  let list = STUDENTS_LIST;
  if (q) list = list.filter(s => `${s.first_name} ${s.last_name} ${s.student_code}`.toLowerCase().includes(q.toLowerCase()));
  res.json({ total: list.length, page: parseInt(page), students: list });
});

app.get('/api/admin/students/:id', authMw, (req, res) => {
  const s = STUDENTS_LIST.find(s => s.id === parseInt(req.params.id));
  if (!s) return res.status(404).json({ message: 'Not found.' });
  res.json(s);
});

app.post('/api/admin/users', authMw, (req, res) => {
  const { email, studentData } = req.body;
  const newStudent = { id: STUDENTS_LIST.length + 1, user_id: 100 + STUDENTS_LIST.length, ...studentData, user: { email, is_active: true } };
  STUDENTS_LIST.push(newStudent);
  res.status(201).json({ message: 'User created.', user: { email }, student: newStudent });
});

app.delete('/api/admin/users/:id', authMw, (req, res) => {
  res.json({ message: 'User deactivated.' });
});

// ── DB Viewer (admin only) ────────────────────────────────────────
app.get('/api/admin/db-viewer', authMw, (req, res) => {
  res.json({
    users:    USERS.map(u => ({ id: u.id, email: u.email, role: u.role, is_active: u.is_active })),
    students: STUDENTS_LIST,
    courses:  COURSES,
    enrollments: ENROLLMENTS,
    attendance:  ATTENDANCE.map(a => ({ id: a.id, student_id: a.student_id, course_id: a.course_id, session_date: a.session_date, status: a.status })),
    exams:       EXAMS,
    exam_results: EXAM_RESULTS,
    books:       BOOKS,
    book_issues: BOOK_ISSUES.map(i => ({ id: i.id, book_id: i.book_id, student_id: i.student_id, issued_at: i.issued_at, due_date: i.due_date, returned_at: i.returned_at, fine_amount: i.fine_amount })),
  });
});

// ── Health ─────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => res.json({ status: 'ok (mock)', timestamp: new Date() }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Mock API Server running on http://localhost:${PORT}`);
  console.log('📧 Demo credentials:');
  console.log('   Student → student@demo.com / student123');
  console.log('   Admin   → admin@demo.com   / admin123');
  console.log('🔐 OTP demo: any 6-digit number works (real OTP printed to console)\n');
});
