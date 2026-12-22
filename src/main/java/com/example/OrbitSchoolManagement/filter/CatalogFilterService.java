package com.example.OrbitSchoolManagement.filter;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.OrbitSchoolManagement.model.Batch;
import com.example.OrbitSchoolManagement.model.Course;
import com.example.OrbitSchoolManagement.model.Student;
import com.example.OrbitSchoolManagement.model.Teacher;
import com.example.OrbitSchoolManagement.repository.BatchRepository;
import com.example.OrbitSchoolManagement.repository.CourseRepository;
import com.example.OrbitSchoolManagement.repository.StudentRepository;
import com.example.OrbitSchoolManagement.repository.TeacherRepository;

/**
 * Single entry point for filtered, sorted and paginated catalogue queries.
 * All user values are bound as JPA criteria parameters, never concatenated
 * into SQL, and sort keys come from per-entity whitelists.
 */
@Service
@Transactional(readOnly = true)
public class CatalogFilterService {

    public static final Map<String, String> STUDENT_SORTS = sorts(
            "id", "id",
            "name", "name",
            "code", "code",
            "status", "status",
            "phone", "phone",
            "guardian", "guardian",
            "admissionDate", "admissionDate",
            "course", "course.name",
            "courseName", "course.name",
            "batch", "batch.name",
            "batchName", "batch.name");

    public static final Map<String, String> COURSE_SORTS = sorts(
            "id", "id",
            "name", "name",
            "status", "status",
            "room", "room",
            "capacity", "capacity");

    public static final Map<String, String> BATCH_SORTS = sorts(
            "id", "id",
            "name", "name",
            "academicYear", "academicYear",
            "status", "status",
            "startDate", "startDate",
            "endDate", "endDate");

    public static final Map<String, String> TEACHER_SORTS = sorts(
            "id", "id",
            "name", "name",
            "code", "code",
            "email", "email",
            "department", "department",
            "position", "position",
            "specialisation", "specialisation",
            "employmentType", "employmentType",
            "status", "status",
            "startDate", "startDate",
            "endDate", "endDate");

    private static final Sort DEFAULT_ID = Sort.by(Sort.Order.asc("id"));

    private final StudentRepository students;
    private final CourseRepository courses;
    private final BatchRepository batches;
    private final TeacherRepository teachers;

    public CatalogFilterService(StudentRepository students, CourseRepository courses,
                                BatchRepository batches, TeacherRepository teachers) {
        this.students = students;
        this.courses = courses;
        this.batches = batches;
        this.teachers = teachers;
    }

    /* ----------------------------- STUDENT ----------------------------- */

    public PageResponse<Student> studentPage(StudentFilter filter, PageQuery query, List<String> rawSort) {
        StudentFilter f = filter == null ? new StudentFilter() : filter;
        f.normalize();
        Sort sort = SortResolver.resolve(rawSort, STUDENT_SORTS, DEFAULT_ID);
        Page<Student> page = students.findAll(StudentSpecifications.from(f), query.toPageable(sort));
        return PageResponse.of(page, sort);
    }

    public List<Student> studentList(StudentFilter filter, List<String> rawSort) {
        StudentFilter f = filter == null ? new StudentFilter() : filter;
        f.normalize();
        Sort sort = SortResolver.resolve(rawSort, STUDENT_SORTS, DEFAULT_ID);
        return students.findAll(StudentSpecifications.from(f), sort);
    }

    /* ----------------------------- COURSE ------------------------------ */

    public PageResponse<Course> coursePage(CourseFilter filter, PageQuery query, List<String> rawSort) {
        CourseFilter f = filter == null ? new CourseFilter() : filter;
        f.normalize();
        Sort sort = SortResolver.resolve(rawSort, COURSE_SORTS, DEFAULT_ID);
        Page<Course> page = courses.findAll(CourseSpecifications.from(f), query.toPageable(sort));
        return PageResponse.of(page, sort);
    }

    public List<Course> courseList(CourseFilter filter, List<String> rawSort) {
        CourseFilter f = filter == null ? new CourseFilter() : filter;
        f.normalize();
        Sort sort = SortResolver.resolve(rawSort, COURSE_SORTS, DEFAULT_ID);
        return courses.findAll(CourseSpecifications.from(f), sort);
    }

    /* ------------------------------ BATCH ------------------------------ */

    public PageResponse<Batch> batchPage(BatchFilter filter, PageQuery query, List<String> rawSort) {
        BatchFilter f = filter == null ? new BatchFilter() : filter;
        f.normalize();
        Sort sort = SortResolver.resolve(rawSort, BATCH_SORTS, DEFAULT_ID);
        Page<Batch> page = batches.findAll(BatchSpecifications.from(f), query.toPageable(sort));
        return PageResponse.of(page, sort);
    }

    public List<Batch> batchList(BatchFilter filter, List<String> rawSort) {
        BatchFilter f = filter == null ? new BatchFilter() : filter;
        f.normalize();
        Sort sort = SortResolver.resolve(rawSort, BATCH_SORTS, DEFAULT_ID);
        return batches.findAll(BatchSpecifications.from(f), sort);
    }

    /* ----------------------------- TEACHER ----------------------------- */

    public PageResponse<Teacher> teacherPage(TeacherFilter filter, PageQuery query, List<String> rawSort) {
        TeacherFilter f = filter == null ? new TeacherFilter() : filter;
        f.normalize();
        Sort sort = SortResolver.resolve(rawSort, TEACHER_SORTS, DEFAULT_ID);
        Page<Teacher> page = teachers.findAll(TeacherSpecifications.from(f), query.toPageable(sort));
        return PageResponse.of(page, sort);
    }

    public List<Teacher> teacherList(TeacherFilter filter, List<String> rawSort) {
        TeacherFilter f = filter == null ? new TeacherFilter() : filter;
        f.normalize();
        Sort sort = SortResolver.resolve(rawSort, TEACHER_SORTS, DEFAULT_ID);
        return teachers.findAll(TeacherSpecifications.from(f), sort);
    }

    private static Map<String, String> sorts(String... pairs) {
        Map<String, String> map = new LinkedHashMap<>();
        for (int i = 0; i + 1 < pairs.length; i += 2) {
            map.put(pairs[i], pairs[i + 1]);
        }
        return Map.copyOf(map);
    }
}
