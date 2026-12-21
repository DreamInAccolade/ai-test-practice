package com.invoicelab.web;

import com.invoicelab.domain.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.data.domain.Page;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.function.Function;

public final class Dtos {
    private Dtos() {}

    public record PageResponse<T>(List<T> content, int page, int size, long totalElements, int totalPages) {
        public static <E, T> PageResponse<T> of(Page<E> page, Function<E, T> mapper) {
            return new PageResponse<>(page.getContent().stream().map(mapper).toList(),
                    page.getNumber(), page.getSize(), page.getTotalElements(), page.getTotalPages());
        }
    }

    // ---- auth
    public record LoginRequest(@NotBlank(message = "Email is required") @Email(message = "Enter a valid email") String email,
                               @NotBlank(message = "Password is required") String password) {}

    public record UserResponse(Long id, String email, String name, Role role, Long tenantId, String tenantName) {}

    public record LoginResponse(String token, UserResponse user) {}

    // ---- customers
    public record CustomerRequest(
            @NotBlank(message = "Name is required") @Size(max = 120, message = "Name is at most 120 characters") String name,
            @NotBlank(message = "Email is required") @Email(message = "Enter a valid email") String email,
            @Size(max = 30, message = "Phone is at most 30 characters") String phone,
            @Size(max = 80, message = "City is at most 80 characters") String city,
            @Size(max = 80, message = "Country is at most 80 characters") String country,
            @Pattern(regexp = "^$|^[A-Z]{2}[A-Z0-9]{2,12}$", message = "VAT number looks like FR12345678901") String vatNumber) {}

    public record CustomerResponse(Long id, String name, String email, String phone, String city, String country,
                                   String vatNumber) {
        public static CustomerResponse of(Customer c) {
            return new CustomerResponse(c.id, c.name, c.email, c.phone, c.city, c.country, c.vatNumber);
        }
    }

    // ---- products
    public record ProductRequest(
            @NotBlank(message = "SKU is required") @Pattern(regexp = "^[A-Z0-9-]{3,20}$", message = "SKU uses capital letters, digits and dashes (3 to 20)") String sku,
            @NotBlank(message = "Name is required") @Size(max = 120, message = "Name is at most 120 characters") String name,
            @NotNull(message = "Unit price is required") @DecimalMin(value = "0.00", message = "Unit price cannot be negative") @Digits(integer = 10, fraction = 2, message = "Unit price has at most 2 decimals") BigDecimal unitPrice,
            @NotNull(message = "Tax rate is required") @DecimalMin(value = "0.00", message = "Tax rate is between 0 and 100") @DecimalMax(value = "100.00", message = "Tax rate is between 0 and 100") BigDecimal taxRate,
            Boolean active) {}

    public record ProductResponse(Long id, String sku, String name, BigDecimal unitPrice, BigDecimal taxRate, boolean active) {
        public static ProductResponse of(Product p) {
            return new ProductResponse(p.id, p.sku, p.name, p.unitPrice, p.taxRate, p.active);
        }
    }

    // ---- invoices
    public record InvoiceLineRequest(
            Long productId,
            @Size(max = 200, message = "Description is at most 200 characters") String description,
            @NotNull(message = "Quantity is required") Integer quantity,
            @DecimalMin(value = "0.00", message = "Unit price cannot be negative") BigDecimal unitPrice,
            @DecimalMin(value = "0.00", message = "Tax rate is between 0 and 100") @DecimalMax(value = "100.00", message = "Tax rate is between 0 and 100") BigDecimal taxRate) {}

    public record InvoiceRequest(
            @NotNull(message = "Customer is required") Long customerId,
            @NotNull(message = "Issue date is required") LocalDate issueDate,
            @NotNull(message = "Due date is required") LocalDate dueDate,
            @Size(max = 1000, message = "Notes are at most 1000 characters") String notes,
            @NotEmpty(message = "Add at least one line") List<@Valid InvoiceLineRequest> lines) {}

    public record StatusRequest(@NotNull(message = "Status is required") InvoiceStatus status) {}

    public record InvoiceLineResponse(Long id, Long productId, String description, int quantity, BigDecimal unitPrice,
                                      BigDecimal taxRate, BigDecimal lineNet, BigDecimal lineTax) {
        public static InvoiceLineResponse of(InvoiceLine l) {
            return new InvoiceLineResponse(l.id, l.productId, l.description, l.quantity, l.unitPrice, l.taxRate,
                    l.lineNet, l.lineTax);
        }
    }

    public record InvoiceSummary(Long id, String number, Long customerId, String customerName, InvoiceStatus status,
                                 boolean overdue, LocalDate issueDate, LocalDate dueDate, BigDecimal total) {
        public static InvoiceSummary of(Invoice i) {
            return new InvoiceSummary(i.id, i.number, i.customer.id, i.customer.name, i.status,
                    i.isOverdue(LocalDate.now()), i.issueDate, i.dueDate, i.total);
        }
    }

    public record InvoiceResponse(Long id, String number, CustomerResponse customer, InvoiceStatus status,
                                  boolean overdue, LocalDate issueDate, LocalDate dueDate, LocalDate paidDate,
                                  String notes, List<InvoiceLineResponse> lines, BigDecimal subtotal,
                                  BigDecimal taxTotal, BigDecimal total) {
        public static InvoiceResponse of(Invoice i) {
            return new InvoiceResponse(i.id, i.number, CustomerResponse.of(i.customer), i.status,
                    i.isOverdue(LocalDate.now()), i.issueDate, i.dueDate, i.paidDate, i.notes,
                    i.lines.stream().map(InvoiceLineResponse::of).toList(), i.subtotal, i.taxTotal, i.total);
        }
    }

    // ---- dashboard
    public record DashboardResponse(long customers, long products, long invoices, long draft, long sent, long paid,
                                    long cancelled, long overdue, BigDecimal paidRevenue, BigDecimal outstanding,
                                    List<InvoiceSummary> recentInvoices) {}
}
