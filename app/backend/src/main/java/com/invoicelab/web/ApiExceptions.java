package com.invoicelab.web;

import java.util.Map;

public final class ApiExceptions {
    private ApiExceptions() {}

    public static class NotFoundException extends RuntimeException {
        public NotFoundException(String message) { super(message); }
    }

    public static class ForbiddenException extends RuntimeException {
        public ForbiddenException(String message) { super(message); }
    }

    public static class ConflictException extends RuntimeException {
        public ConflictException(String message) { super(message); }
    }

    public static class UnauthorizedException extends RuntimeException {
        public UnauthorizedException(String message) { super(message); }
    }

    /** Field name to message, for errors found in the service layer. */
    public static class FieldValidationException extends RuntimeException {
        public final Map<String, String> errors;
        public FieldValidationException(Map<String, String> errors) {
            super("Validation failed");
            this.errors = errors;
        }
    }
}
