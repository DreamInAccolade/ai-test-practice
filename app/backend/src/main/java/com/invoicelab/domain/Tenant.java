package com.invoicelab.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "tenants")
public class Tenant {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @Column(nullable = false, unique = true)
    public String name;

    public Tenant() {}
    public Tenant(String name) { this.name = name; }
}
