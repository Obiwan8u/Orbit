package com.example.OrbitSchoolManagement.service;

import java.util.List;
import java.util.Locale;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import com.example.OrbitSchoolManagement.model.Batch;
import com.example.OrbitSchoolManagement.model.Course;
import com.example.OrbitSchoolManagement.model.Student;
import com.example.OrbitSchoolManagement.model.Teacher;
import com.example.OrbitSchoolManagement.model.UserAccount;
import com.example.OrbitSchoolManagement.repository.BatchRepository;
import com.example.OrbitSchoolManagement.repository.CourseRepository;
import com.example.OrbitSchoolManagement.repository.StudentRepository;
import com.example.OrbitSchoolManagement.repository.TeacherRepository;
import com.example.OrbitSchoolManagement.repository.UserAccountRepository;

import jakarta.annotation.PostConstruct;

@Service
@Transactional
public class OrbitStore {

    private final TeacherRepository teachers;
    private final StudentRepository students;
    private final CourseRepository courses;
    private final BatchRepository batches;
    private final UserAccountRepository users;
    private final TransactionTemplate transactions;

    public OrbitStore(TeacherRepository teachers, StudentRepository students, CourseRepository courses,
                      BatchRepository batches, UserAccountRepository users, PlatformTransactionManager txManager) {
        this.teachers = teachers;
        this.students = students;
        this.courses = courses;
        this.batches = batches;
        this.users = users;
        this.transactions = new TransactionTemplate(txManager);
    }

    @PostConstruct
    void seedIfEmpty() {
        transactions.executeWithoutResult(status -> {
            if (users.count() > 0) return;
            seed();
        });
    }

    private void seed() {
        Course c1 = course("IT Law & Ethics", "B-108", 30, "ACTIVE");
        Course c2 = course("Fundamental Technology", "B-203", 30, "ACTIVE");
        Course c3 = course("Mathematics for IT", "B-108", 28, "ACTIVE");
        courses.save(c1);
        courses.save(c2);
        courses.save(c3);

        Batch b1 = batch("FE 2026", "2026-2027", "2026-01-05", "2026-12-20", "ACTIVE", "Foundation English intake");
        Batch b2 = batch("IP 2026", "2026-2027", "2026-01-05", "2026-12-20", "ACTIVE", "Information Processing intake");
        batches.save(b1);
        batches.save(b2);

        Teacher t1 = teacher("TCH-101", "Thiri Win", "thiri.win@orbit.edu", "+95 9 111 111 101",
                "No. 12, Inya Road, Yangon", "IT Fundamentals", "FE Instructor", "Software Engineering", "PERMANENT", "ACTIVE");
        t1.setStartDate(date("2026-01-05"));
        Teacher t2 = teacher("TCH-102", "Min Khant", "min.khant@orbit.edu", "+95 9 111 111 102",
                "No. 18, University Ave, Yangon", "Information Processing", "IP Instructor", "Data Processing", "PERMANENT", "ACTIVE");
        t2.setStartDate(date("2026-01-05"));
        Teacher t3 = teacher("TCH-103", "Zaw Lin", "zaw.lin@orbit.edu", "+95 9 111 111 103",
                "No. 24, Pyay Road, Yangon", "Languages", "Technical English Instructor", "Technical English", "PERMANENT", "ACTIVE");
        t3.setStartDate(date("2026-01-06"));
        Teacher t4 = teacher("TCH-104", "Nandar Hlaing", "nandar.hlaing@orbit.edu", "+95 9 111 111 104",
                "No. 31, Sule Road, Yangon", "General", "IT Law Lecturer", "IT Law", "PART_TIME", "ON_LEAVE");
        t4.setStartDate(date("2026-01-08"));
        Teacher t5 = teacher("TCH-105", "Ye Yint", "ye.yint@orbit.edu", "+95 9 111 111 105",
                "No. 42, Kaba Aye Road, Yangon", "IT Fundamentals", "FE Instructor", "Web Development", "PART_TIME", "ACTIVE");
        t5.setStartDate(date("2026-01-12"));
        teachers.save(t1);
        teachers.save(t2);
        teachers.save(t3);
        teachers.save(t4);
        teachers.save(t5);

        students.save(student("STU-201", "Hnin Wai", "+95 9 222 222 201", "No. 5, Baho Road, Yangon",
                "Khin Hla", "2026-01-05", c2, b1, "ACTIVE"));
        students.save(student("STU-202", "Aung Kyaw", "+95 9 222 222 202", "No. 8, Lanmadaw Road, Yangon",
                "Soe Tint", "2026-01-06", c2, b1, "ACTIVE"));
        students.save(student("STU-203", "May Thu", "+95 9 222 222 203", "No. 11, Anawrahta Road, Yangon",
                "Myo Min", "2026-01-08", c3, b2, "ACTIVE"));
        students.save(student("STU-204", "Kyaw Zin", "+95 9 222 222 204", "No. 15, Maha Bandula Road, Yangon",
                "San San", "2026-01-10", c1, b2, "INACTIVE"));

        users.save(user("admin", "admin123", "ADMIN", "Kaung Htet Aung", "kaunghtetaung@orbit.edu", null, null));
        users.save(user("teacher", "teacher123", "TEACHER", "Thiri Win", "thiri.win@orbit.edu", t1.getId(), null));
        users.save(user("student", "student123", "STUDENT", "Hnin Wai", "hnin.wai@orbit.edu", null,
                students.findAll(Sort.by("id")).get(0).getId()));
    }

    private static java.util.Date date(String iso) {
        return java.sql.Date.valueOf(iso);
    }

    private static Course course(String name, String room, int capacity, String status) {
        Course c = new Course();
        c.setName(name);
        c.setRoom(room);
        c.setCapacity(capacity);
        c.setStatus(status);
        return c;
    }

    private static Batch batch(String name, String year, String start, String end, String status, String description) {
        Batch b = new Batch();
        b.setName(name);
        b.setAcademicYear(year);
        b.setStartDate(date(start));
        b.setEndDate(date(end));
        b.setStatus(status);
        b.setDescription(description);
        return b;
    }

    private static Teacher teacher(String code, String name, String email, String phone, String address,
                                   String department, String position, String specialisation,
                                   String employmentType, String status) {
        Teacher t = new Teacher();
        t.setCode(code);
        t.setName(name);
        t.setEmail(email);
        t.setPhone(phone);
        t.setAddress(address);
        t.setDepartment(department);
        t.setPosition(position);
        t.setSpecialisation(specialisation);
        t.setEmploymentType(employmentType);
        t.setStatus(status);
        return t;
    }

    private static Student student(String code, String name, String phone, String address, String guardian,
                                   String admission, Course course, Batch batch, String status) {
        Student s = new Student();
        s.setCode(code);
        s.setName(name);
        s.setPhone(phone);
        s.setAddress(address);
        s.setGuardian(guardian);
        s.setAdmissionDate(date(admission));
        s.setCourse(course);
        s.setBatch(batch);
        s.setStatus(status);
        return s;
    }

    private static UserAccount user(String username, String password, String role, String name, String email,
                                    Integer teacherId, Integer studentId) {
        UserAccount u = new UserAccount();
        u.setUsername(username);
        u.setPassword(password);
        u.setRole(role);
        u.setName(name);
        u.setEmail(email);
        u.setTeacherId(teacherId);
        u.setStudentId(studentId);
        return u;
    }

    public List<Teacher> getTeachers() {
        return teachers.findAll(Sort.by("id"));
    }

    public Teacher findTeacher(int id) {
        return teachers.findById(id).orElse(null);
    }

    public List<Student> getStudents() {
        return students.findAll(Sort.by("id"));
    }

    public Student findStudent(int id) {
        return students.findById(id).orElse(null);
    }

    public List<Course> getCourses() {
        return courses.findAll(Sort.by("id"));
    }

    public Course findCourse(int id) {
        return courses.findById(id).orElse(null);
    }

    public List<Batch> getBatches() {
        return batches.findAll(Sort.by("id"));
    }

    public Batch findBatch(int id) {
        return batches.findById(id).orElse(null);
    }

    public UserAccount findUserById(int id) {
        return users.findById(id).orElse(null);
    }

    public UserAccount findUserByUsername(String username) {
        if (username == null || username.isBlank()) return null;
        return users.findByUsernameIgnoreCase(username.trim()).orElse(null);
    }

    public boolean emailExists(String email) {
        if (email == null || email.isBlank()) return false;
        String wanted = email.trim();
        return users.existsByEmailIgnoreCase(wanted) || teachers.existsByEmailIgnoreCase(wanted);
    }

    public Teacher addTeacher(Teacher form) {
        Teacher t = new Teacher();
        boolean generatedCode = form.getCode() == null || form.getCode().isBlank();
        t.setCode(generatedCode ? "TCH-NEW" : form.getCode().trim().toUpperCase(Locale.ROOT));
        t.setName(value(form.getName(), ""));
        t.setEmail(value(form.getEmail(), ""));
        t.setPhone(value(form.getPhone(), ""));
        t.setAddress(value(form.getAddress(), ""));
        t.setDepartment(value(form.getDepartment(), "General"));
        t.setPosition(value(form.getPosition(), "Instructor"));
        t.setSpecialisation(value(form.getSpecialisation(), ""));
        t.setEmploymentType(value(form.getEmploymentType(), "PERMANENT"));
        t.setStatus(value(form.getStatus(), "ACTIVE"));
        t.setStartDate(form.getStartDate() != null ? form.getStartDate() : date(java.time.LocalDate.now().toString()));
        t.setEndDate(form.getEndDate());
        teachers.save(t);
        if (generatedCode) {
            t.setCode(String.format("TCH-%d", 100 + t.getId()));
            teachers.save(t);
        }
        createLinkedAccount("TEACHER", t.getCode(), "orbit123", t.getName(), t.getEmail(), t.getId(), null);
        return t;
    }

    public void updateTeacher(int id, Teacher form) {
        Teacher t = findTeacher(id);
        if (t == null) return;
        t.setCode(value(form.getCode(), t.getCode()).toUpperCase(Locale.ROOT));
        t.setName(value(form.getName(), t.getName()));
        t.setEmail(value(form.getEmail(), t.getEmail()));
        t.setPhone(value(form.getPhone(), ""));
        t.setAddress(value(form.getAddress(), ""));
        t.setDepartment(value(form.getDepartment(), t.getDepartment()));
        t.setPosition(value(form.getPosition(), t.getPosition()));
        t.setSpecialisation(value(form.getSpecialisation(), t.getSpecialisation()));
        t.setEmploymentType(value(form.getEmploymentType(), "PERMANENT"));
        t.setStatus(value(form.getStatus(), "ACTIVE"));
        t.setStartDate(form.getStartDate() != null ? form.getStartDate() : t.getStartDate());
        t.setEndDate(form.getEndDate());
        teachers.save(t);
        for (UserAccount u : users.findByTeacherId(id)) {
            u.setName(t.getName());
            u.setEmail(t.getEmail());
            users.save(u);
        }
    }

    public void deleteTeacher(int id) {
        users.deleteAll(users.findByTeacherId(id));
        teachers.deleteById(id);
    }

    public void resolveStudentReferences(Student form) {
        if (form == null) return;
        Course c = form.getCourse();
        if (c != null && c.getId() != null && c.getId() > 0) {
            form.setCourse(findCourse(c.getId()));
        } else {
            form.setCourse(null);
        }
        Batch b = form.getBatch();
        if (b != null && b.getId() != null && b.getId() > 0) {
            form.setBatch(findBatch(b.getId()));
        } else {
            form.setBatch(null);
        }
    }

    public Student addStudent(Student form) {
        resolveStudentReferences(form);
        Student s = new Student();
        boolean generatedCode = form.getCode() == null || form.getCode().isBlank();
        s.setCode(generatedCode ? "STU-NEW" : form.getCode().trim().toUpperCase(Locale.ROOT));
        s.setName(value(form.getName(), ""));
        s.setPhone(value(form.getPhone(), ""));
        s.setAddress(value(form.getAddress(), ""));
        s.setGuardian(value(form.getGuardian(), "Not provided"));
        s.setAdmissionDate(form.getAdmissionDate());
        s.setCourse(form.getCourse());
        s.setBatch(form.getBatch());
        s.setStatus(value(form.getStatus(), "ACTIVE"));
        students.save(s);
        if (generatedCode) {
            s.setCode(String.format("STU-%d", 200 + s.getId()));
            students.save(s);
        }
        String email = s.getCode().toLowerCase(Locale.ROOT) + "@orbit.edu";
        createLinkedAccount("STUDENT", s.getCode(), "orbit123", s.getName(), email, null, s.getId());
        return s;
    }

    public void updateStudent(int id, Student form) {
        Student s = findStudent(id);
        if (s == null) return;
        resolveStudentReferences(form);
        s.setCode(value(form.getCode(), s.getCode()).toUpperCase(Locale.ROOT));
        s.setName(value(form.getName(), s.getName()));
        s.setPhone(value(form.getPhone(), ""));
        s.setAddress(value(form.getAddress(), ""));
        s.setGuardian(value(form.getGuardian(), "Not provided"));
        s.setAdmissionDate(form.getAdmissionDate());
        s.setCourse(form.getCourse());
        s.setBatch(form.getBatch());
        s.setStatus(value(form.getStatus(), "ACTIVE"));
        students.save(s);
        for (UserAccount u : users.findByStudentId(id)) {
            u.setName(s.getName());
            users.save(u);
        }
    }

    public void deleteStudent(int id) {
        users.deleteAll(users.findByStudentId(id));
        students.deleteById(id);
    }

    public Course addCourse(Course form) {
        Course c = new Course();
        c.setName(value(form.getName(), ""));
        c.setRoom(value(form.getRoom(), ""));
        c.setCapacity(form.getCapacity() == null ? 0 : form.getCapacity());
        c.setStatus(value(form.getStatus(), "ACTIVE"));
        return courses.save(c);
    }

    public void updateCourse(int id, Course form) {
        Course c = findCourse(id);
        if (c == null) return;
        c.setName(value(form.getName(), c.getName()));
        c.setRoom(value(form.getRoom(), c.getRoom()));
        c.setCapacity(form.getCapacity() == null ? c.getCapacity() : form.getCapacity());
        c.setStatus(value(form.getStatus(), "ACTIVE"));
        courses.save(c);
    }

    public void deleteCourse(int id) {
        for (Student s : students.findByCourse_Id(id)) {
            s.setCourse(null);
            students.save(s);
        }
        students.flush();
        courses.deleteById(id);
    }

    public Batch addBatch(Batch form) {
        Batch b = new Batch();
        b.setName(value(form.getName(), ""));
        b.setAcademicYear(value(form.getAcademicYear(), ""));
        b.setStartDate(form.getStartDate());
        b.setEndDate(form.getEndDate());
        b.setStatus(value(form.getStatus(), "ACTIVE"));
        b.setDescription(value(form.getDescription(), ""));
        return batches.save(b);
    }

    public void updateBatch(int id, Batch form) {
        Batch b = findBatch(id);
        if (b == null) return;
        b.setName(value(form.getName(), b.getName()));
        b.setAcademicYear(value(form.getAcademicYear(), b.getAcademicYear()));
        b.setStartDate(form.getStartDate());
        b.setEndDate(form.getEndDate());
        b.setStatus(value(form.getStatus(), "ACTIVE"));
        b.setDescription(value(form.getDescription(), ""));
        batches.save(b);
    }

    public void deleteBatch(int id) {
        for (Student s : students.findByBatch_Id(id)) {
            s.setBatch(null);
            students.save(s);
        }
        students.flush();
        batches.deleteById(id);
    }

    public UserAccount registerUser(String name, String email, String username, String password, String role) {
        UserAccount u = new UserAccount();
        u.setUsername(username.trim().toLowerCase(Locale.ROOT));
        u.setPassword(password);
        u.setRole(role);
        u.setName(name.trim());
        u.setEmail(email.trim());

        if ("TEACHER".equals(role)) {
            Teacher t = new Teacher();
            t.setCode("TCH-NEW");
            t.setName(name.trim());
            t.setEmail(email.trim());
            t.setPhone("");
            t.setAddress("Not provided");
            t.setDepartment("General");
            t.setPosition("Instructor");
            t.setSpecialisation("");
            t.setEmploymentType("PERMANENT");
            t.setStatus("ACTIVE");
            t.setStartDate(date(java.time.LocalDate.now().toString()));
            teachers.save(t);
            t.setCode(String.format("TCH-%d", 100 + t.getId()));
            teachers.save(t);
            u.setTeacherId(t.getId());
        } else if ("STUDENT".equals(role)) {
            List<Course> courseList = getCourses();
            List<Batch> batchList = getBatches();
            Student s = new Student();
            s.setCode("STU-NEW");
            s.setName(name.trim());
            s.setPhone("");
            s.setAddress("Not provided");
            s.setGuardian("Not provided");
            s.setAdmissionDate(date(java.time.LocalDate.now().toString()));
            s.setStatus("ACTIVE");
            s.setCourse(courseList.isEmpty() ? null : courseList.get(0));
            s.setBatch(batchList.isEmpty() ? null : batchList.get(0));
            students.save(s);
            s.setCode(String.format("STU-%d", 200 + s.getId()));
            students.save(s);
            u.setStudentId(s.getId());
        }
        return users.save(u);
    }

    private void createLinkedAccount(String role, String baseUsername, String password, String name, String email,
                                     Integer teacherId, Integer studentId) {
        String base = baseUsername == null ? "" : baseUsername.trim().toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9._-]", "");
        if (base.isBlank()) base = role.toLowerCase(Locale.ROOT) + (users.count() + 1);
        String username = base;
        int suffix = 1;
        while (findUserByUsername(username) != null) {
            username = base + (++suffix);
        }
        users.save(user(username, password, role, name == null ? "" : name,
                email == null || email.isBlank() ? username + "@orbit.edu" : email, teacherId, studentId));
    }

    private static String value(String input, String fallback) {
        return input == null || input.isBlank() ? fallback : input.trim();
    }
}
