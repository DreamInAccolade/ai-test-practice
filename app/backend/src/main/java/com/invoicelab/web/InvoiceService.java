package com.invoicelab.web;

import com.invoicelab.domain.*;
import com.invoicelab.lab.Defect;
import com.invoicelab.lab.Defects;
import com.invoicelab.repo.CustomerRepository;
import com.invoicelab.repo.InvoiceRepository;
import com.invoicelab.repo.ProductRepository;
import com.invoicelab.web.ApiExceptions.*;
import com.invoicelab.web.Dtos.InvoiceLineRequest;
import com.invoicelab.web.Dtos.InvoiceRequest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;

/** Business rules of invoices: numbering, totals and the status life cycle. */
@Service
public class InvoiceService {
    private static final BigDecimal HUNDRED = new BigDecimal("100");
    private final InvoiceRepository invoices;
    private final CustomerRepository customers;
    private final ProductRepository products;
    private final Defects defects;
    private final JdbcTemplate jdbc;

    public InvoiceService(InvoiceRepository invoices, CustomerRepository customers, ProductRepository products,
                          Defects defects, JdbcTemplate jdbc) {
        this.invoices = invoices; this.customers = customers; this.products = products;
        this.defects = defects; this.jdbc = jdbc;
    }

    @Transactional
    public Invoice create(long tenantId, InvoiceRequest request) {
        Invoice invoice = new Invoice();
        invoice.tenantId = tenantId;
        invoice.number = nextNumber(tenantId, request.issueDate().getYear());
        fill(invoice, request);
        return invoices.save(invoice);
    }

    @Transactional
    public Invoice update(Invoice invoice, InvoiceRequest request) {
        if (invoice.status != InvoiceStatus.DRAFT && !defects.on(Defect.PAID_EDITABLE)) {
            throw new ConflictException("Only a draft invoice can be edited.");
        }
        fill(invoice, request);
        return invoices.save(invoice);
    }

    @Transactional
    public Invoice changeStatus(Invoice invoice, InvoiceStatus next) {
        if (!invoice.status.canMoveTo(next) && !defects.on(Defect.PAID_EDITABLE)) {
            throw new ConflictException("An invoice cannot go from " + invoice.status + " to " + next + ".");
        }
        invoice.status = next;
        invoice.paidDate = next == InvoiceStatus.PAID ? LocalDate.now() : null;
        return invoices.save(invoice);
    }

    /** Numbers look like INV-2026-0001 and count up per company and per year. */
    String nextNumber(long tenantId, int year) {
        // Two requests of the same company must not read the same "last number".
        // The lock is held until the surrounding transaction ends.
        jdbc.query("select pg_advisory_xact_lock(?)", rs -> { }, tenantId);
        String prefix = "INV-" + year + "-";
        String max = invoices.maxNumber(tenantId, prefix);
        int next = max.isEmpty() ? 1 : Integer.parseInt(max.substring(prefix.length())) + 1;
        return prefix + String.format("%04d", next);
    }

    private void fill(Invoice invoice, InvoiceRequest request) {
        Map<String, String> errors = new LinkedHashMap<>();
        Customer customer = customers.findByIdAndTenantId(request.customerId(), invoice.tenantId).orElse(null);
        if (customer == null) {
            errors.put("customerId", "Customer not found");
        }
        if (request.dueDate().isBefore(request.issueDate())) {
            errors.put("dueDate", "Due date cannot be before the issue date");
        }
        invoice.lines.clear();
        for (int i = 0; i < request.lines().size(); i++) {
            InvoiceLineRequest r = request.lines().get(i);
            String field = "lines[" + i + "].";
            Product product = r.productId() == null ? null
                    : products.findByIdAndTenantId(r.productId(), invoice.tenantId).orElse(null);
            if (r.productId() != null && product == null) {
                errors.put(field + "productId", "Product not found");
                continue;
            }
            if (r.quantity() < 1 && !defects.on(Defect.NEGATIVE_QUANTITY)) {
                errors.put(field + "quantity", "Quantity must be at least 1");
            }
            InvoiceLine line = new InvoiceLine();
            line.invoice = invoice;
            line.productId = r.productId();
            line.description = firstNonBlank(r.description(), product == null ? null : product.name);
            line.unitPrice = r.unitPrice() != null ? r.unitPrice() : product == null ? null : product.unitPrice;
            line.taxRate = r.taxRate() != null ? r.taxRate() : product == null ? null : product.taxRate;
            if (line.description == null) {
                errors.put(field + "description", "Description is required when no product is chosen");
            }
            if (line.unitPrice == null) {
                errors.put(field + "unitPrice", "Unit price is required when no product is chosen");
            }
            if (line.taxRate == null) {
                errors.put(field + "taxRate", "Tax rate is required when no product is chosen");
            }
            if (line.description == null || line.unitPrice == null || line.taxRate == null) {
                continue;
            }
            line.quantity = r.quantity();
            line.lineNet = line.unitPrice.multiply(BigDecimal.valueOf(line.quantity)).setScale(2, RoundingMode.HALF_UP);
            // Healthy rule: tax is rounded half up to the cent, per line.
            RoundingMode taxRounding = defects.on(Defect.TOTAL_ROUNDING) ? RoundingMode.DOWN : RoundingMode.HALF_UP;
            line.lineTax = line.lineNet.multiply(line.taxRate).divide(HUNDRED, 2, taxRounding);
            invoice.lines.add(line);
        }
        if (!errors.isEmpty()) {
            throw new FieldValidationException(errors);
        }
        invoice.customer = customer;
        invoice.issueDate = request.issueDate();
        invoice.dueDate = request.dueDate();
        invoice.notes = request.notes() == null || request.notes().isBlank() ? null : request.notes().trim();
        invoice.subtotal = invoice.lines.stream().map(l -> l.lineNet).reduce(BigDecimal.ZERO, BigDecimal::add);
        invoice.taxTotal = invoice.lines.stream().map(l -> l.lineTax).reduce(BigDecimal.ZERO, BigDecimal::add);
        invoice.total = invoice.subtotal.add(invoice.taxTotal);
    }

    private static String firstNonBlank(String a, String b) {
        return a != null && !a.isBlank() ? a.trim() : b;
    }
}
