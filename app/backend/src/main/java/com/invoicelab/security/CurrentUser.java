package com.invoicelab.security;

import com.invoicelab.domain.Role;
import com.invoicelab.web.ApiExceptions.ForbiddenException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;

/** The signed-in user, read from the JWT of the current request. */
public record CurrentUser(long userId, long tenantId, String email, Role role) {

    public static CurrentUser get() {
        Jwt jwt = (Jwt) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return new CurrentUser(
                ((Number) jwt.getClaim("uid")).longValue(),
                ((Number) jwt.getClaim("tid")).longValue(),
                jwt.getSubject(),
                Role.valueOf(jwt.getClaimAsString("role")));
    }

    public boolean isAdmin() {
        return role == Role.ADMIN;
    }

    public void requireAdmin() {
        if (!isAdmin()) {
            throw new ForbiddenException("Only an admin can do this.");
        }
    }
}
