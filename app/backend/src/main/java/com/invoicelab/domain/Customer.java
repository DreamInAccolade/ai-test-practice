package com.invoicelab.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "customers")
public class Customer {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @Column(nullable = false)
    public Long tenantId;
    @Column(nullable = false)
    public String name;
    @Column(nullable = false)
    public String email;
    public String phone;
    public String city;
    public String country;
    public String vatNumber;
}
