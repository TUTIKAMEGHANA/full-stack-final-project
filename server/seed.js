/**
 * Seed Script — populates academic_erp with realistic demo data.
 * Run: node seed.js
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User, Student, Course, Enrollment, Attendance, Exam, ExamResult, Book, BookIssue } = require('./models');

async function seed() {
  try {
    console.log('🌱 Starting seed...\n');

    // ── 1. USERS ──────────────────────────────────────────────────
    const adminPass   = await bcrypt.hash('admin123',   12);
    const studentPass = await bcrypt.hash('student123', 12);
    const studentPass2 = await bcrypt.hash('student456', 12);

    const [admin] = await User.findOrCreate({ where: { email: 'admin@demo.com' },    defaults: { password_hash: adminPass,    role: 'admin',   is_active: true } });
    const [u1]    = await User.findOrCreate({ where: { email: 'student@demo.com' },  defaults: { password_hash: studentPass,  role: 'student', is_active: true } });
    const [u2]    = await User.findOrCreate({ where: { email: 'arjun@demo.com' },    defaults: { password_hash: studentPass2, role: 'student', is_active: true } });
    const [u3]    = await User.findOrCreate({ where: { email: 'priya@demo.com' },    defaults: { password_hash: studentPass2, role: 'student', is_active: true } });
    const [u4]    = await User.findOrCreate({ where: { email: 'rohit@demo.com' },    defaults: { password_hash: studentPass2, role: 'student', is_active: true } });
    const [u5]    = await User.findOrCreate({ where: { email: 'sneha@demo.com' },    defaults: { password_hash: studentPass2, role: 'student', is_active: true } });
    console.log('✅ Users created');

    // ── 2. STUDENTS ───────────────────────────────────────────────
    const [s1] = await Student.findOrCreate({ where: { user_id: u1.id }, defaults: {
      student_code: 'STU2024001', first_name: 'Megana',  last_name: 'Sharma',
      date_of_birth: '2002-03-15', gender: 'female',
      phone: '+91 9876543210', address: '12, MG Road, Bangalore - 560001',
      guardian_name: 'Rajesh Sharma', guardian_relation: 'Father',
      guardian_phone: '+91 9123456789', guardian_email: 'rajesh.sharma@email.com',
      previous_institution: 'Delhi Public School', previous_qualification: 'Class XII (CBSE)',
      year_of_passing: 2020, gpa_previous: 9.20,
      enrollment_year: 2021, semester: 4, department: 'Computer Science',
    }});
    const [s2] = await Student.findOrCreate({ where: { user_id: u2.id }, defaults: {
      student_code: 'STU2024002', first_name: 'Arjun',   last_name: 'Nair',
      date_of_birth: '2002-07-22', gender: 'male',
      phone: '+91 9812345678', address: '45, Koramangala, Bangalore - 560034',
      guardian_name: 'Suresh Nair', guardian_relation: 'Father',
      guardian_phone: '+91 9234567890', guardian_email: 'suresh.nair@email.com',
      previous_institution: 'Kendriya Vidyalaya', previous_qualification: 'Class XII (CBSE)',
      year_of_passing: 2020, gpa_previous: 8.70,
      enrollment_year: 2021, semester: 4, department: 'Computer Science',
    }});
    const [s3] = await Student.findOrCreate({ where: { user_id: u3.id }, defaults: {
      student_code: 'STU2024003', first_name: 'Priya',   last_name: 'Patel',
      date_of_birth: '2003-01-10', gender: 'female',
      phone: '+91 9823456789', address: 'Sector 21, Gandhinagar - 382021',
      guardian_name: 'Mohan Patel', guardian_relation: 'Father',
      guardian_phone: '+91 9345678901', guardian_email: 'mohan.patel@email.com',
      previous_institution: 'Gujarat High School', previous_qualification: 'Class XII (GSEB)',
      year_of_passing: 2021, gpa_previous: 8.20,
      enrollment_year: 2022, semester: 3, department: 'Electronics',
    }});
    const [s4] = await Student.findOrCreate({ where: { user_id: u4.id }, defaults: {
      student_code: 'STU2024004', first_name: 'Rohit',   last_name: 'Gupta',
      date_of_birth: '2004-05-30', gender: 'male',
      phone: '+91 9834567890', address: '7, Civil Lines, Allahabad - 211001',
      guardian_name: 'Amit Gupta', guardian_relation: 'Father',
      guardian_phone: '+91 9456789012', guardian_email: 'amit.gupta@email.com',
      previous_institution: 'Allahabad Public School', previous_qualification: 'Class XII (UP Board)',
      year_of_passing: 2022, gpa_previous: 7.80,
      enrollment_year: 2023, semester: 2, department: 'Mechanical Engineering',
    }});
    const [s5] = await Student.findOrCreate({ where: { user_id: u5.id }, defaults: {
      student_code: 'STU2024005', first_name: 'Sneha',   last_name: 'Reddy',
      date_of_birth: '2002-11-15', gender: 'female',
      phone: '+91 9845678901', address: '34, Jubilee Hills, Hyderabad - 500033',
      guardian_name: 'Venkat Reddy', guardian_relation: 'Father',
      guardian_phone: '+91 9567890123', guardian_email: 'venkat.reddy@email.com',
      previous_institution: 'Narayana Junior College', previous_qualification: 'Class XII (AP Board)',
      year_of_passing: 2020, gpa_previous: 9.50,
      enrollment_year: 2021, semester: 4, department: 'Computer Science',
    }});
    console.log('✅ Students created');

    // ── 3. COURSES ────────────────────────────────────────────────
    const courseDefs = [
      { code:'CS401', title:'Data Structures & Algorithms', description:'Comprehensive study of data structures and algorithm design.', credits:4, department:'Computer Science', max_seats:60, semester:4, is_active:true, syllabus:'Unit 1: Arrays, Linked Lists, Stacks & Queues\nUnit 2: Trees — Binary Trees, BST, AVL Trees, Heaps\nUnit 3: Graphs — BFS, DFS, Shortest Path Algorithms\nUnit 4: Sorting & Searching — QuickSort, MergeSort, Binary Search\nUnit 5: Dynamic Programming & Greedy Algorithms\nUnit 6: Space & Time Complexity Analysis' },
      { code:'CS402', title:'Database Management Systems', description:'Relational databases, SQL, normalization and transaction management.', credits:3, department:'Computer Science', max_seats:55, semester:4, is_active:true, syllabus:'Unit 1: Introduction to DBMS — ER Model, Relational Model\nUnit 2: SQL — DDL, DML, DCL, Joins, Subqueries\nUnit 3: Normalization — 1NF, 2NF, 3NF, BCNF\nUnit 4: Transaction Management — ACID Properties, Concurrency Control\nUnit 5: Indexing & Hashing\nUnit 6: NoSQL Databases — MongoDB Basics' },
      { code:'CS403', title:'Operating Systems', description:'Process management, memory management, file systems and I/O.', credits:4, department:'Computer Science', max_seats:60, semester:4, is_active:true, syllabus:'Unit 1: OS Concepts — Processes, Threads, Scheduling Algorithms\nUnit 2: Process Synchronization — Semaphores, Monitors, Deadlocks\nUnit 3: Memory Management — Paging, Segmentation, Virtual Memory\nUnit 4: File Systems — Directory Structure, File Allocation Methods\nUnit 5: I/O Systems & Device Management\nUnit 6: Security & Protection Mechanisms' },
      { code:'CS404', title:'Computer Networks', description:'Network protocols, TCP/IP, routing and security basics.', credits:3, department:'Computer Science', max_seats:50, semester:4, is_active:true, syllabus:'Unit 1: Network Models — OSI & TCP/IP Layers\nUnit 2: Data Link Layer — Framing, Error Control, MAC Protocols\nUnit 3: Network Layer — IP Addressing, Subnetting, Routing Protocols\nUnit 4: Transport Layer — TCP, UDP, Flow Control\nUnit 5: Application Layer — HTTP, DNS, SMTP, FTP\nUnit 6: Network Security — SSL/TLS, Firewalls, VPN' },
      { code:'MA401', title:'Discrete Mathematics', description:'Logic, sets, relations, graph theory and combinatorics.', credits:3, department:'Mathematics', max_seats:80, semester:4, is_active:true, syllabus:'Unit 1: Mathematical Logic — Propositions, Predicates, Proofs\nUnit 2: Set Theory — Relations, Functions, Equivalence Classes\nUnit 3: Combinatorics — Permutations, Combinations, Pigeonhole Principle\nUnit 4: Graph Theory — Trees, Paths, Euler & Hamiltonian Graphs\nUnit 5: Algebraic Structures — Groups, Rings, Lattices\nUnit 6: Formal Languages & Automata' },
      { code:'CS301', title:'Object-Oriented Programming', description:'OOP concepts using Java and design patterns.', credits:3, department:'Computer Science', max_seats:60, semester:3, is_active:true, syllabus:'Unit 1: OOP Fundamentals — Classes, Objects, Encapsulation\nUnit 2: Inheritance & Polymorphism\nUnit 3: Abstraction & Interfaces\nUnit 4: Exception Handling & File I/O\nUnit 5: Collections Framework & Generics\nUnit 6: Design Patterns — Singleton, Factory, Observer, MVC' },
      { code:'EE301', title:'Circuits & Systems', description:'Analysis of electrical circuits and signal systems.', credits:4, department:'Electronics', max_seats:50, semester:3, is_active:true, syllabus:'Unit 1: Basic Circuit Analysis — KVL, KCL, Thevenin\nUnit 2: AC Circuits — Phasors, Impedance, Resonance\nUnit 3: Network Theorems — Superposition, Norton\nUnit 4: Two-port Networks\nUnit 5: Laplace Transform Applications\nUnit 6: Bode Plots & Frequency Response' },
      { code:'ME201', title:'Engineering Mechanics', description:'Statics and dynamics of rigid bodies.', credits:4, department:'Mechanical Engineering', max_seats:70, semester:2, is_active:true, syllabus:'Unit 1: Statics — Forces, Moments, Equilibrium\nUnit 2: Friction and its Applications\nUnit 3: Centroids and Moment of Inertia\nUnit 4: Kinematics of Particles\nUnit 5: Newton\'s Laws and Kinetics\nUnit 6: Work-Energy and Impulse-Momentum Methods' },
    ];
    const courses = [];
    for (const def of courseDefs) {
      const [c] = await Course.findOrCreate({ where: { code: def.code }, defaults: { ...def, teacher_id: admin.id } });
      courses.push(c);
    }
    console.log('✅ Courses created');

    // ── 4. ENROLLMENTS ────────────────────────────────────────────
    const enrollPairs = [
      [s1, courses[0]], [s1, courses[1]], [s1, courses[2]], [s1, courses[3]], [s1, courses[4]],
      [s2, courses[0]], [s2, courses[1]], [s2, courses[2]],
      [s3, courses[5]], [s3, courses[6]],
      [s4, courses[7]],
      [s5, courses[0]], [s5, courses[1]], [s5, courses[4]],
    ];
    const enrollments = [];
    for (const [student, course] of enrollPairs) {
      const [e] = await Enrollment.findOrCreate({ where: { student_id: student.id, course_id: course.id }, defaults: { status: 'active' } });
      enrollments.push(e);
    }
    console.log('✅ Enrollments created');

    // ── 5. ATTENDANCE ─────────────────────────────────────────────
    const attData = [
      // Megana — CS401
      { student_id: s1.id, course_id: courses[0].id, session_date: '2024-03-01', status: 'present' },
      { student_id: s1.id, course_id: courses[0].id, session_date: '2024-03-04', status: 'present' },
      { student_id: s1.id, course_id: courses[0].id, session_date: '2024-03-07', status: 'absent'  },
      { student_id: s1.id, course_id: courses[0].id, session_date: '2024-03-10', status: 'present' },
      { student_id: s1.id, course_id: courses[0].id, session_date: '2024-03-13', status: 'present' },
      // Megana — CS402
      { student_id: s1.id, course_id: courses[1].id, session_date: '2024-03-02', status: 'present' },
      { student_id: s1.id, course_id: courses[1].id, session_date: '2024-03-05', status: 'late'    },
      { student_id: s1.id, course_id: courses[1].id, session_date: '2024-03-08', status: 'absent'  },
      { student_id: s1.id, course_id: courses[1].id, session_date: '2024-03-11', status: 'absent'  },
      { student_id: s1.id, course_id: courses[1].id, session_date: '2024-03-14', status: 'present' },
      // Megana — CS403
      { student_id: s1.id, course_id: courses[2].id, session_date: '2024-03-03', status: 'present' },
      { student_id: s1.id, course_id: courses[2].id, session_date: '2024-03-06', status: 'present' },
      { student_id: s1.id, course_id: courses[2].id, session_date: '2024-03-09', status: 'present' },
      { student_id: s1.id, course_id: courses[2].id, session_date: '2024-03-12', status: 'present' },
      // Arjun — CS401
      { student_id: s2.id, course_id: courses[0].id, session_date: '2024-03-01', status: 'present' },
      { student_id: s2.id, course_id: courses[0].id, session_date: '2024-03-04', status: 'absent'  },
      { student_id: s2.id, course_id: courses[0].id, session_date: '2024-03-07', status: 'present' },
      { student_id: s2.id, course_id: courses[0].id, session_date: '2024-03-10', status: 'present' },
      // Sneha — CS401
      { student_id: s5.id, course_id: courses[0].id, session_date: '2024-03-01', status: 'present' },
      { student_id: s5.id, course_id: courses[0].id, session_date: '2024-03-04', status: 'present' },
      { student_id: s5.id, course_id: courses[0].id, session_date: '2024-03-07', status: 'present' },
      { student_id: s5.id, course_id: courses[0].id, session_date: '2024-03-10', status: 'present' },
    ];
    for (const a of attData) {
      await Attendance.findOrCreate({ where: { student_id: a.student_id, course_id: a.course_id, session_date: a.session_date }, defaults: a });
    }
    console.log('✅ Attendance records created');

    // ── 6. EXAMS ──────────────────────────────────────────────────
    const examDefs = [
      { course_id: courses[0].id, title: 'Midterm — DSA',  exam_type: 'midterm', exam_date: new Date('2024-03-20T10:00:00'), total_marks: 100, venue: 'Hall A — Room 101' },
      { course_id: courses[1].id, title: 'Midterm — DBMS', exam_type: 'midterm', exam_date: new Date('2024-03-22T10:00:00'), total_marks: 100, venue: 'Hall B — Room 202' },
      { course_id: courses[2].id, title: 'Midterm — OS',   exam_type: 'midterm', exam_date: new Date('2024-03-24T10:00:00'), total_marks: 100, venue: 'Hall A — Room 103' },
      { course_id: courses[3].id, title: 'Midterm — CN',   exam_type: 'midterm', exam_date: new Date('2024-03-26T10:00:00'), total_marks: 100, venue: 'Hall C — Room 301' },
      { course_id: courses[0].id, title: 'Final — DSA',    exam_type: 'final',   exam_date: new Date('2024-05-15T10:00:00'), total_marks: 100, venue: 'Exam Hall — Block D' },
      { course_id: courses[1].id, title: 'Final — DBMS',   exam_type: 'final',   exam_date: new Date('2024-05-18T10:00:00'), total_marks: 100, venue: 'Exam Hall — Block D' },
    ];
    const exams = [];
    for (const def of examDefs) {
      const [ex] = await Exam.findOrCreate({ where: { course_id: def.course_id, title: def.title }, defaults: def });
      exams.push(ex);
    }
    console.log('✅ Exams created');

    // ── 7. EXAM RESULTS ───────────────────────────────────────────
    const resultDefs = [
      { exam_id: exams[0].id, student_id: s1.id, marks_obtained: 87, grade: 'A',  remarks: 'Excellent performance in algorithms.' },
      { exam_id: exams[1].id, student_id: s1.id, marks_obtained: 74, grade: 'B+', remarks: 'Good understanding of SQL and normalization.' },
      { exam_id: exams[2].id, student_id: s1.id, marks_obtained: 91, grade: 'A+', remarks: 'Outstanding! Top scorer in the class.' },
      { exam_id: exams[3].id, student_id: s1.id, marks_obtained: 68, grade: 'B',  remarks: 'Fair performance. Improve on routing.' },
      { exam_id: exams[0].id, student_id: s2.id, marks_obtained: 78, grade: 'B+', remarks: 'Good work on trees and graphs.' },
      { exam_id: exams[1].id, student_id: s2.id, marks_obtained: 82, grade: 'A',  remarks: 'Strong grasp of transactions.' },
      { exam_id: exams[0].id, student_id: s5.id, marks_obtained: 95, grade: 'A+', remarks: 'Perfect score in data structures.' },
    ];
    for (const def of resultDefs) {
      await ExamResult.findOrCreate({ where: { exam_id: def.exam_id, student_id: def.student_id }, defaults: { ...def, published_at: new Date('2024-04-01') } });
    }
    console.log('✅ Exam results created');

    // ── 8. BOOKS ──────────────────────────────────────────────────
    const bookDefs = [
      { isbn: '978-0-262-03293-3', title: 'Introduction to Algorithms', author: 'Cormen, Leiserson, Rivest, Stein', publisher: 'MIT Press', category: 'Computer Science', total_copies: 5, available_copies: 3 },
      { isbn: '978-0-07-352332-3', title: 'Database System Concepts', author: 'Silberschatz, Korth, Sudarshan', publisher: 'McGraw-Hill', category: 'Databases', total_copies: 4, available_copies: 2 },
      { isbn: '978-0-13-337497-1', title: 'Operating System Concepts', author: 'Silberschatz, Galvin, Gagne', publisher: 'Wiley', category: 'Systems', total_copies: 6, available_copies: 4 },
      { isbn: '978-0-13-235088-4', title: 'Computer Networks', author: 'Andrew Tanenbaum', publisher: 'Pearson', category: 'Networks', total_copies: 3, available_copies: 1 },
      { isbn: '978-0-07-338068-1', title: 'Discrete Mathematics', author: 'Kenneth Rosen', publisher: 'McGraw-Hill', category: 'Mathematics', total_copies: 8, available_copies: 5 },
      { isbn: '978-0-13-468599-1', title: 'Clean Code', author: 'Robert C. Martin', publisher: 'Prentice Hall', category: 'Software Engineering', total_copies: 4, available_copies: 4 },
      { isbn: '978-0-201-63361-0', title: 'Design Patterns', author: 'Gang of Four', publisher: 'Addison-Wesley', category: 'Software Engineering', total_copies: 3, available_copies: 2 },
    ];
    const books = [];
    for (const def of bookDefs) {
      const [b] = await Book.findOrCreate({ where: { isbn: def.isbn }, defaults: def });
      books.push(b);
    }
    console.log('✅ Books created');

    // ── 9. BOOK ISSUES ────────────────────────────────────────────
    await BookIssue.findOrCreate({
      where: { book_id: books[0].id, student_id: s1.id, issued_at: new Date('2024-03-25') },
      defaults: { book_id: books[0].id, student_id: s1.id, issued_at: new Date('2024-03-25'), due_date: '2024-04-10', returned_at: new Date('2024-04-08'), fine_amount: 0 }
    });
    await BookIssue.findOrCreate({
      where: { book_id: books[1].id, student_id: s1.id, issued_at: new Date('2024-04-01') },
      defaults: { book_id: books[1].id, student_id: s1.id, issued_at: new Date('2024-04-01'), due_date: '2024-04-20', returned_at: null, fine_amount: 0 }
    });
    await BookIssue.findOrCreate({
      where: { book_id: books[3].id, student_id: s2.id, issued_at: new Date('2024-03-28') },
      defaults: { book_id: books[3].id, student_id: s2.id, issued_at: new Date('2024-03-28'), due_date: '2024-04-12', returned_at: new Date('2024-04-14'), fine_amount: 10 }
    });
    console.log('✅ Book issues created');

    console.log('\n🎉 Database seeded successfully!\n');
    console.log('📧 Login credentials:');
    console.log('   Student  → student@demo.com  / student123');
    console.log('   Student  → arjun@demo.com    / student456');
    console.log('   Student  → sneha@demo.com    / student456');
    console.log('   Admin    → admin@demo.com    / admin123\n');

    await sequelize.close();
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    console.error(err);
    process.exit(1);
  }
}

seed();
