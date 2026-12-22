package com.example.OrbitSchoolManagement.filter;

/**
 * Raised when a filter, sort or pagination parameter cannot be parsed or is not
 * allowed. Mapped to HTTP 400 by the REST API and to a safe redirect on pages.
 */
public class InvalidFilterException extends RuntimeException {

    public InvalidFilterException(String message) {
        super(message);
    }
}
