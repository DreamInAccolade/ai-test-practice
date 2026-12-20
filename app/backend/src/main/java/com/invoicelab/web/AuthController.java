package com.invoicelab.web;

import com.invoicelab.domain.AppUser;
import com.invoicelab.repo.TenantRepository;
import com.invoicelab.repo.UserRepository;
import com.invoicelab.security.CurrentUser;
import com.invoicelab.security.JwtService;
import com.invoicelab.web.ApiExceptions.UnauthorizedException;
import com.invoicelab.web.Dtos.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Auth")
public class AuthController {
    private final UserRepository users;
    private final TenantRepository tenants;
    private final PasswordEncoder passwords;
    private final JwtService jwt;
    private final JwtEncoder encoder;

    public AuthController(UserRepository users, TenantRepository tenants, PasswordEncoder passwords,
                          JwtService jwt, JwtEncoder encoder) {
        this.users = users; this.tenants = tenants; this.passwords = passwords;
        this.jwt = jwt; this.encoder = encoder;
    }

    @PostMapping("/login")
    @SecurityRequirements
    @Operation(summary = "Sign in and get a bearer token")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        AppUser user = users.findByEmailIgnoreCase(request.email().trim())
                .filter(u -> passwords.matches(request.password(), u.passwordHash))
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password."));
        return new LoginResponse(jwt.issue(user, encoder), toResponse(user));
    }

    @GetMapping("/me")
    @Operation(summary = "The signed-in user")
    public UserResponse me() {
        return toResponse(users.findById(CurrentUser.get().userId())
                .orElseThrow(() -> new UnauthorizedException("This user no longer exists.")));
    }

    private UserResponse toResponse(AppUser u) {
        String tenantName = tenants.findById(u.tenantId).map(t -> t.name).orElse("");
        return new UserResponse(u.id, u.email, u.name, u.role, u.tenantId, tenantName);
    }
}
