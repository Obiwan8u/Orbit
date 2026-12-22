package com.example.OrbitSchoolManagement.filter;

import java.util.Collection;
import java.util.Map;

import org.springframework.web.util.UriComponentsBuilder;

/** Builds filter-preserving links (pagination, export) with encoded query values. */
public final class FilterUrls {

    private FilterUrls() {
    }

    public static String withParams(String path, Map<String, ?> params) {
        UriComponentsBuilder builder = UriComponentsBuilder.fromPath(path);
        if (params != null) {
            for (Map.Entry<String, ?> entry : params.entrySet()) {
                Object value = entry.getValue();
                if (value == null) continue;
                if (value instanceof Collection<?> collection) {
                    for (Object item : collection) {
                        if (item != null && !item.toString().isBlank()) {
                            builder.queryParam(entry.getKey(), item.toString());
                        }
                    }
                } else {
                    String text = value.toString();
                    if (!text.isBlank()) builder.queryParam(entry.getKey(), text);
                }
            }
        }
        return builder.build().encode().toUriString();
    }
}
