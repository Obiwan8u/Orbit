package com.example.OrbitSchoolManagement.filter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Predicate;

final class SpecificationSupport {

    private SpecificationSupport() {
    }

    static Predicate contains(CriteriaBuilder cb, Expression<String> expression, String pattern) {
        return cb.like(cb.lower(expression), pattern, '\\');
    }

    @SafeVarargs
    static Predicate anyContains(CriteriaBuilder cb, String pattern, Expression<String>... expressions) {
        List<Predicate> predicates = new ArrayList<>();
        for (Expression<String> expression : expressions) {
            predicates.add(contains(cb, expression, pattern));
        }
        return cb.or(predicates.toArray(new Predicate[0]));
    }

    static Predicate inIgnoringCase(CriteriaBuilder cb, Expression<String> expression, List<String> values) {
        List<String> lowered = values.stream()
                .map(value -> value.toLowerCase(Locale.ROOT))
                .distinct()
                .toList();
        return cb.lower(expression).in(lowered);
    }

    static Predicate inUpper(CriteriaBuilder cb, Expression<String> expression, List<String> values) {
        List<String> upper = values.stream()
                .map(value -> value.toUpperCase(Locale.ROOT))
                .distinct()
                .toList();
        return cb.upper(expression).in(upper);
    }

    static java.sql.Date sqlDate(LocalDate date) {
        return java.sql.Date.valueOf(date);
    }
}
