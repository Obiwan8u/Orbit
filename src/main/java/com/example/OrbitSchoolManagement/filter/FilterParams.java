package com.example.OrbitSchoolManagement.filter;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;

import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;

/**
 * Safe reader for query parameters. Supports both repeated parameters
 * ({@code status=ACTIVE&status=INACTIVE}) and comma separated values
 * ({@code status=ACTIVE,INACTIVE}); blank values are ignored so optional
 * filters never turn into "match nothing" predicates.
 */
public final class FilterParams {

    private final MultiValueMap<String, String> params;

    public FilterParams(MultiValueMap<String, String> params) {
        this.params = params == null ? new LinkedMultiValueMap<>() : params;
    }

    public static FilterParams of(MultiValueMap<String, String> params) {
        return new FilterParams(params);
    }

    public String text(String key) {
        return FilterNormalizer.text(first(key));
    }

    public String text(String prefix, String key) {
        return text(qualify(prefix, key));
    }

    /** Splits comma-separated and repeated values, trims them and drops blanks. */
    public List<String> list(String key) {
        List<String> raw = params.get(key);
        if (raw == null || raw.isEmpty()) return new ArrayList<>();
        LinkedHashSet<String> out = new LinkedHashSet<>();
        for (String value : raw) {
            if (value == null) continue;
            for (String piece : value.split(",")) {
                String trimmed = FilterNormalizer.text(piece);
                if (trimmed != null) out.add(trimmed);
            }
        }
        return new ArrayList<>(out);
    }

    public List<String> list(String prefix, String key) {
        return list(qualify(prefix, key));
    }

    /** Repeated values preserved as-is (used for {@code sort=field,dir}). */
    public List<String> rawList(String key) {
        List<String> raw = params.get(key);
        if (raw == null || raw.isEmpty()) return new ArrayList<>();
        LinkedHashSet<String> out = new LinkedHashSet<>();
        for (String value : raw) {
            String trimmed = FilterNormalizer.text(value);
            if (trimmed != null) out.add(trimmed);
        }
        return new ArrayList<>(out);
    }

    public List<String> rawList(String prefix, String key) {
        return rawList(qualify(prefix, key));
    }

    public Integer integer(String key) {
        String value = text(key);
        if (value == null) return null;
        try {
            return Integer.valueOf(value);
        } catch (NumberFormatException ex) {
            throw new InvalidFilterException("Parameter '" + key + "' must be an integer.");
        }
    }

    public Integer integer(String prefix, String key) {
        return integer(qualify(prefix, key));
    }

    public List<Integer> integers(String key) {
        List<Integer> out = new ArrayList<>();
        for (String value : list(key)) {
            try {
                out.add(Integer.valueOf(value));
            } catch (NumberFormatException ex) {
                throw new InvalidFilterException("Parameter '" + key + "' must contain integers only.");
            }
        }
        return out;
    }

    public List<Integer> integers(String prefix, String key) {
        return integers(qualify(prefix, key));
    }

    public LocalDate date(String key) {
        String value = text(key);
        if (value == null) return null;
        try {
            return LocalDate.parse(value);
        } catch (DateTimeParseException ex) {
            throw new InvalidFilterException("Parameter '" + key + "' must be an ISO date (yyyy-MM-dd).");
        }
    }

    public LocalDate date(String prefix, String key) {
        return date(qualify(prefix, key));
    }

    private String first(String key) {
        List<String> values = params.get(key);
        if (values == null || values.isEmpty()) return null;
        return values.get(0);
    }

    /** {@code qualify("batch", "status")} -> {@code "batchStatus"}. */
    public static String qualify(String prefix, String key) {
        if (prefix == null || prefix.isBlank()) return key;
        return prefix + Character.toUpperCase(key.charAt(0)) + key.substring(1);
    }
}
