package com.example.OrbitSchoolManagement.filter;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeSet;

import org.springframework.data.domain.Sort;

/**
 * Whitelisted sorting. Field names supplied by clients are mapped to trusted
 * entity property paths, so no user text ever reaches ORDER BY directly.
 */
public final class SortResolver {

    private SortResolver() {
    }

    public static Sort resolve(List<String> rawSorts, Map<String, String> allowedFields, Sort fallback) {
        List<Sort.Order> orders = new ArrayList<>();
        if (rawSorts != null) {
            for (String raw : rawSorts) {
                if (raw == null || raw.isBlank()) continue;
                String[] parts = raw.split(",");
                for (int i = 0; i < parts.length; i += 2) {
                    String field = parts[i].trim();
                    if (field.isEmpty()) continue;
                    String directionText = i + 1 < parts.length ? parts[i + 1].trim() : "asc";
                    String property = allowedFields.get(field);
                    if (property == null) {
                        throw new InvalidFilterException("Unsupported sort field '" + field
                                + "'. Allowed fields: " + String.join(", ", new TreeSet<>(allowedFields.keySet())) + ".");
                    }
                    Sort.Direction direction;
                    if ("asc".equalsIgnoreCase(directionText)) {
                        direction = Sort.Direction.ASC;
                    } else if ("desc".equalsIgnoreCase(directionText)) {
                        direction = Sort.Direction.DESC;
                    } else {
                        throw new InvalidFilterException("Invalid sort direction '" + directionText
                                + "' for field '" + field + "'. Use asc or desc.");
                    }
                    orders.add(new Sort.Order(direction, property));
                }
            }
        }
        return orders.isEmpty() ? fallback : Sort.by(orders);
    }
}
