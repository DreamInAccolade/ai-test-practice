package com.invoicelab.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "products")
public class Product {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @Column(nullable = false)
    public Long tenantId;
    @Column(nullable = false)
    public String sku;
    @Column(nullable = false)
    public String name;
    @Column(nullable = false, precision = 12, scale = 2)
    public BigDecimal unitPrice;
    /** Tax rate in percent, for example 20.00 */
    @Column(nullable = false, precision = 5, scale = 2)
    public BigDecimal taxRate;
    @Column(nullable = false)
    public boolean active = true;
}
