package com.example.OrbitSchoolManagement.filter;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;

/** Null-safe normalisation helpers shared by every filter and specification. */
public final class FilterNormalizer {

    private FilterNormalizer() {
    }

    public static String text(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    public static List<String> strings(List<String> values) {
        if (values == null) return new ArrayList<>();
        LinkedHashSet<String> out = new LinkedHashSet<>();
        for (String value : values) {
            String trimmed = text(value);
            if (trimmed != null) out.add(trimmed);
        }
        return new ArrayList<>(out);
    }

    public static List<String> upperStrings(List<String> values) {
        List<String> out = new ArrayList<>();
        for (String value : strings(values)) {
            out.add(value.toUpperCase(Locale.ROOT));
        }
        return out;
    }

    public static List<Integer> integers(List<Integer> values) {
        if (values == null) return new ArrayList<>();
        LinkedHashSet<Integer> out = new LinkedHashSet<>();
        for (Integer value : values) {
            if (value != null) out.add(value);
        }
        return new ArrayList<>(out);
    }

    /** Escapes LIKE wildcards so user input is always treated as literal text. */
    public static String likePattern(String query) {
        String escaped = query.toLowerCase(Locale.ROOT)
                .replace("\\", "\\\\")
                .replace("%", "\\%")
                .replace("_", "\\_");
        return "%" + escaped + "%";
    }
}
