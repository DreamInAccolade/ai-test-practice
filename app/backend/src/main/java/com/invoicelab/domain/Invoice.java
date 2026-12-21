package com.invoicelab.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "invoices", uniqueConstraints = @UniqueConstraint(columnNames = {"tenantId", "number"}))
public class Invoice {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @Column(nullable = false)
    public Long tenantId;
    @Column(nullable = false)
    public String number;
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    public Customer customer;
    @Enumerated(EnumType.STRING) @Column(nullable = false)
    public InvoiceStatus status = InvoiceStatus.DRAFT;
    @Column(nullable = false)
    public LocalDate issueDate;
    @Column(nullable = false)
    public LocalDate dueDate;
    public LocalDate paidDate;
    @Column(length = 1000)
    public String notes;
    @OneToMany(mappedBy = "invoice", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id")
    public List<InvoiceLine> lines = new ArrayList<>();
    @Column(nullable = false, precision = 14, scale = 2)
    public BigDecimal subtotal = BigDecimal.ZERO;
    @Column(nullable = false, precision = 14, scale = 2)
    public BigDecimal taxTotal = BigDecimal.ZERO;
    @Column(nullable = false, precision = 14, scale = 2)
    public BigDecimal total = BigDecimal.ZERO;

    public boolean isOverdue(LocalDate today) {
        return status == InvoiceStatus.SENT && dueDate.isBefore(today);
    }
}
