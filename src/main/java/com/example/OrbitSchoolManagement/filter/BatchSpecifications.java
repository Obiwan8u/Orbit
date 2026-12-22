package com.example.OrbitSchoolManagement.filter;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.jpa.domain.Specification;

import com.example.OrbitSchoolManagement.model.Batch;

import jakarta.persistence.criteria.Path;
import jakarta.persistence.criteria.Predicate;

/**
 * Parameterised criteria query for BATCH. {@code activeOn} uses:
 * startDate <= date AND (endDate IS NULL OR endDate >= date).
 */
public final class BatchSpecifications {

    private BatchSpecifications() {
    }

    public static Specification<Batch> from(BatchFilter filter) {
        BatchFilter f = filter == null ? new BatchFilter() : filter;
        f.normalize();
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (f.getQ() != null) {
                String pattern = FilterNormalizer.likePattern(f.getQ());
                predicates.add(SpecificationSupport.anyContains(cb, pattern,
                        root.get("name"),
                        cb.coalesce(root.get("academicYear"), ""),
                        cb.coalesce(root.get("description"), "")));
            }
            if (!f.getStatus().isEmpty()) {
                predicates.add(SpecificationSupport.inUpper(cb, root.get("status"), f.getStatus()));
            }
            if (!f.getAcademicYear().isEmpty()) {
                predicates.add(SpecificationSupport.inIgnoringCase(cb, root.get("academicYear"), f.getAcademicYear()));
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
