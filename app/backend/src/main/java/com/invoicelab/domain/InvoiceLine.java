package com.invoicelab.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "invoice_lines")
public class InvoiceLine {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    public Invoice invoice;
    public Long productId;
    @Column(nullable = false)
    public String description;
    @Column(nullable = false)
    public int quantity;
    @Column(nullable = false, precision = 12, scale = 2)
    public BigDecimal unitPrice;
    @Column(nullable = false, precision = 5, scale = 2)
    public BigDecimal taxRate;
    @Column(nullable = false, precision = 14, scale = 2)
    public BigDecimal lineNet;
    @Column(nullable = false, precision = 14, scale = 2)
    public BigDecimal lineTax;
}
