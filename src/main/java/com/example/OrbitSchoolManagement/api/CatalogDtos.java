package com.example.OrbitSchoolManagement.api;

import java.text.SimpleDateFormat;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.TimeZone;

import com.example.OrbitSchoolManagement.model.Batch;
import com.example.OrbitSchoolManagement.model.Course;
import com.example.OrbitSchoolManagement.model.Student;
import com.example.OrbitSchoolManagement.model.Teacher;

/** Stable JSON response contracts; keeps JPA entities out of the REST layer. */
public final class CatalogDtos {

    private CatalogDtos() {
    }

    public record CourseRef(Integer id, String name) {
        static CourseRef from(Course course) {
            return course == null ? null : new CourseRef(course.getId(), course.getName());
        }
    }

    public record BatchRef(Integer id, String name) {
        static BatchRef from(Batch batch) {
            return batch == null ? null : new BatchRef(batch.getId(), batch.getName());
        }
    }

    public record StudentDto(Integer id, String name, String code, String phone, String guardian,
                             String address, String status, LocalDate admissionDate,
                             CourseRef course, BatchRef batch) {
        public static StudentDto from(Student student) {
            return new StudentDto(
                    student.getId(),
                    student.getName(),
                    student.getCode(),
                    student.getPhone(),
                    student.getGuardian(),
                    student.getAddress(),
                    student.getStatus(),
                    toLocalDate(student.getAdmissionDate()),
                    CourseRef.from(student.getCourse()),
                    BatchRef.from(student.getBatch()));
        }
    }

    public record CourseDto(Integer id, String name, String status, String room, Integer capacity) {
        public static CourseDto from(Course course) {
            return new CourseDto(course.getId(), course.getName(), course.getStatus(),
                    course.getRoom(), course.getCapacity());
        }
    }

    public record BatchDto(Integer id, String name, String academicYear, LocalDate startDate,
                           LocalDate endDate, String status, String description) {
        public static BatchDto from(Batch batch) {
            return new BatchDto(batch.getId(), batch.getName(), batch.getAcademicYear(),
                    toLocalDate(batch.getStartDate()), toLocalDate(batch.getEndDate()),
                    batch.getStatus(), batch.getDescription());
        }
    }

    public record TeacherDto(Integer id, String name, String code, String email, String phone,
                             String address, String department, String position, String specialisation,
                             String employmentType, String status, LocalDate startDate, LocalDate endDate) {
        public static TeacherDto from(Teacher teacher) {
            return new TeacherDto(teacher.getId(), teacher.getName(), teacher.getCode(),
                    teacher.getEmail(), teacher.getPhone(), teacher.getAddress(),
                    teacher.getDepartment(), teacher.getPosition(), teacher.getSpecialisation(),
                    teacher.getEmploymentType(), teacher.getStatus(),
                    toLocalDate(teacher.getStartDate()), toLocalDate(teacher.getEndDate()));
        }
    }

    /** Handles java.sql.Date and legacy java.util.Date values deterministically. */
    public static LocalDate toLocalDate(Date value) {
        if (value == null) return null;
        if (value instanceof java.sql.Date sqlDate) return sqlDate.toLocalDate();
        if (value instanceof java.sql.Timestamp timestamp) return timestamp.toLocalDateTime().toLocalDate();
        SimpleDateFormat format = new SimpleDateFormat("yyyy-MM-dd");
        format.setTimeZone(TimeZone.getDefault());
        return LocalDate.parse(format.format(value));
    }

    public static Date fromLocalDate(LocalDate value) {
        return value == null ? null : java.sql.Date.valueOf(value);
    }

    static LocalDate systemZone(Date value) {
        return value == null ? null : value.toInstant().atZone(ZoneId.systemDefault()).toLocalDate();
    }
}
