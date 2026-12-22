package com.example.OrbitSchoolManagement.filter;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.jpa.domain.Specification;

import com.example.OrbitSchoolManagement.model.Course;

import jakarta.persistence.criteria.Predicate;

/** Parameterised criteria query for COURSE. */
public final class CourseSpecifications {

    private CourseSpecifications() {
    }

    public static Specification<Course> from(CourseFilter filter) {
        CourseFilter f = filter == null ? new CourseFilter() : filter;
        f.normalize();
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (f.getQ() != null) {
                String pattern = FilterNormalizer.likePattern(f.getQ());
                predicates.add(cb.or(
                        SpecificationSupport.contains(cb, root.get("name"), pattern),
                        SpecificationSupport.contains(cb, cb.coalesce(root.get("room"), ""), pattern)));
            }
            if (!f.getStatus().isEmpty()) {
                predicates.add(SpecificationSupport.inUpper(cb, root.get("status"), f.getStatus()));
            }
            if (!f.getRoom().isEmpty()) {
                predicates.add(SpecificationSupport.inIgnoringCase(cb, root.get("room"), f.getRoom()));
            }
            if (f.getCapacityMin() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("capacity"), f.getCapacityMin()));
            }
            if (f.getCapacityMax() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("capacity"), f.getCapacityMax()));
            }
            return predicates.isEmpty() ? cb.conjunction() : cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
