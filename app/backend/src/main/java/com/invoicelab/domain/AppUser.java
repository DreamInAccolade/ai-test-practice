package com.invoicelab.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class AppUser {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @Column(nullable = false)
    public Long tenantId;
    @Column(nullable = false, unique = true)
    public String email;
    @Column(nullable = false)
    public String name;
    @Column(nullable = false)
    public String passwordHash;
    @Enumerated(EnumType.STRING) @Column(nullable = false)
    public Role role;

    public AppUser() {}
    public AppUser(Long tenantId, String email, String name, String passwordHash, Role role) {
        this.tenantId = tenantId; this.email = email; this.name = name;
        this.passwordHash = passwordHash; this.role = role;
    }
}
