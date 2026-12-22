package com.example.OrbitSchoolManagement.filter;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.jpa.domain.Specification;

import com.example.OrbitSchoolManagement.model.Batch;
import com.example.OrbitSchoolManagement.model.Course;
import com.example.OrbitSchoolManagement.model.Student;

import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Path;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;

/** Parameterised criteria query for STUDENT (FK filters use course_id / batch_id). */
public final class StudentSpecifications {

    private StudentSpecifications() {
    }

    public static Specification<Student> from(StudentFilter filter) {
        StudentFilter f = filter == null ? new StudentFilter() : filter;
        f.normalize();
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            Join<Student, Course> courseJoin = null;
            Join<Student, Batch> batchJoin = null;

            if (f.getQ() != null) {
                String pattern = FilterNormalizer.likePattern(f.getQ());
                courseJoin = root.join("course", JoinType.LEFT);
                batchJoin = root.join("batch", JoinType.LEFT);
                predicates.add(SpecificationSupport.anyContains(cb, pattern,
                        root.get("name"),
                        root.get("code"),
                        coalesce(cb, root.get("phone")),
                        coalesce(cb, root.get("guardian")),
                        coalesce(cb, root.get("address")),
                        coalesce(cb, courseJoin.get("name")),
                        coalesce(cb, batchJoin.get("name"))));
            }
            if (!f.getStatus().isEmpty()) {
                predicates.add(SpecificationSupport.inUpper(cb, root.get("status"), f.getStatus()));
            }
            if (!f.getCourseId().isEmpty()) {
                predicates.add(root.get("course").get("id").in(f.getCourseId()));
            }
            if (!f.getBatchId().isEmpty()) {
                predicates.add(root.get("batch").get("id").in(f.getBatchId()));
            }
            Path<java.util.Date> admissionDate = root.get("admissionDate");
            if (f.getAdmissionFrom() != null) {
                predicates.add(cb.greaterThanOrEqualTo(admissionDate, SpecificationSupport.sqlDate(f.getAdmissionFrom())));
            }
            if (f.getAdmissionTo() != null) {
                predicates.add(cb.lessThanOrEqualTo(admissionDate, SpecificationSupport.sqlDate(f.getAdmissionTo())));
            }
            return predicates.isEmpty() ? cb.conjunction() : cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private static jakarta.persistence.criteria.Expression<String> coalesce(
            CriteriaBuilder cb, jakarta.persistence.criteria.Expression<String> expression) {
        return cb.coalesce(expression, "");
    }
}
