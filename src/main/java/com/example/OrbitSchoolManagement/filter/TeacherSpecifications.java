package com.example.OrbitSchoolManagement.filter;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.jpa.domain.Specification;

import com.example.OrbitSchoolManagement.model.Teacher;

import jakarta.persistence.criteria.Path;
import jakarta.persistence.criteria.Predicate;

/**
 * Parameterised criteria query for TEACHER. It never joins COURSE or BATCH
 * because the schema has no relationship between them and TEACHER.
 */
public final class TeacherSpecifications {

    private TeacherSpecifications() {
    }

    public static Specification<Teacher> from(TeacherFilter filter) {
        TeacherFilter f = filter == null ? new TeacherFilter() : filter;
        f.normalize();
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (f.getQ() != null) {
                String pattern = FilterNormalizer.likePattern(f.getQ());
                predicates.add(SpecificationSupport.anyContains(cb, pattern,
                        root.get("name"),
                        root.get("code"),
                        cb.coalesce(root.get("email"), ""),
                        cb.coalesce(root.get("phone"), ""),
                        cb.coalesce(root.get("department"), ""),
                        cb.coalesce(root.get("position"), ""),
                        cb.coalesce(root.get("specialisation"), "")));
            }
            if (!f.getStatus().isEmpty()) {
                predicates.add(SpecificationSupport.inUpper(cb, root.get("status"), f.getStatus()));
            }
            if (!f.getDepartment().isEmpty()) {
                predicates.add(SpecificationSupport.inIgnoringCase(cb, root.get("department"), f.getDepartment()));
            }
            if (!f.getPosition().isEmpty()) {
                predicates.add(SpecificationSupport.inIgnoringCase(cb, root.get("position"), f.getPosition()));
            }
            if (!f.getSpecialisation().isEmpty()) {
                predicates.add(SpecificationSupport.inIgnoringCase(cb, root.get("specialisation"), f.getSpecialisation()));
            }
            if (!f.getEmploymentType().isEmpty()) {
                predicates.add(SpecificationSupport.inUpper(cb, root.get("employmentType"), f.getEmploymentType()));
            }
            Path<java.util.Date> startDate = root.get("startDate");
            Path<java.util.Date> endDate = root.get("endDate");
            if (f.getStartFrom() != null) {
                predicates.add(cb.greaterThanOrEqualTo(startDate, SpecificationSupport.sqlDate(f.getStartFrom())));
            }
            if (f.getStartTo() != null) {
                predicates.add(cb.lessThanOrEqualTo(startDate, SpecificationSupport.sqlDate(f.getStartTo())));
            }
            if (f.getEndFrom() != null) {
                predicates.add(cb.greaterThanOrEqualTo(endDate, SpecificationSupport.sqlDate(f.getEndFrom())));
            }
            if (f.getEndTo() != null) {
                predicates.add(cb.lessThanOrEqualTo(endDate, SpecificationSupport.sqlDate(f.getEndTo())));
            }
            if (f.getActiveOn() != null) {
                java.sql.Date on = SpecificationSupport.sqlDate(f.getActiveOn());
                predicates.add(cb.lessThanOrEqualTo(startDate, on));
                predicates.add(cb.or(cb.isNull(endDate), cb.greaterThanOrEqualTo(endDate, on)));
            }
            return predicates.isEmpty() ? cb.conjunction() : cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
