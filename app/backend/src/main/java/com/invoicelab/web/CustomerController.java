package com.invoicelab.web;

import com.invoicelab.domain.Customer;
import com.invoicelab.lab.Defect;
import com.invoicelab.lab.Defects;
import com.invoicelab.repo.CustomerRepository;
import com.invoicelab.repo.InvoiceRepository;
import com.invoicelab.security.CurrentUser;
import com.invoicelab.web.ApiExceptions.*;
import com.invoicelab.web.Dtos.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/customers")
@Tag(name = "Customers")
public class CustomerController {
    private static final Set<String> SORTABLE = Set.of("name", "email", "city", "country", "id");
    private final CustomerRepository customers;
    private final InvoiceRepository invoices;
    private final Defects defects;

    public CustomerController(CustomerRepository customers, InvoiceRepository invoices, Defects defects) {
        this.customers = customers; this.invoices = invoices; this.defects = defects;
    }

    @GetMapping
    @Operation(summary = "Search customers by name, email or city, with pages")
    public PageResponse<CustomerResponse> list(@RequestParam(defaultValue = "") String q,
                                               @RequestParam(defaultValue = "0") int page,
                                               @RequestParam(defaultValue = "10") int size,
                                               @RequestParam(defaultValue = "name,asc") String sort) {
        long tenantId = CurrentUser.get().tenantId();
        PageRequest request = Paging.of(page, size, sort, SORTABLE, "name");
        Pageable pageable = defects.on(Defect.PAGINATION_OVERLAP) ? Paging.overlapping(request) : request;
        var result = defects.on(Defect.SEARCH_CASE)
                ? customers.searchCaseSensitive(tenantId, q.trim(), pageable)
                : customers.search(tenantId, q.trim(), pageable);
        return PageResponse.of(result, CustomerResponse::of);
    }

    @GetMapping("/{id}")
    public CustomerResponse get(@PathVariable Long id) {
        return CustomerResponse.of(find(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public CustomerResponse create(@Valid @RequestBody CustomerRequest request) {
        long tenantId = CurrentUser.get().tenantId();
        if (customers.existsByTenantIdAndEmailIgnoreCase(tenantId, request.email().trim())) {
            throw new FieldValidationException(Map.of("email", "A customer with this email already exists"));
        }
        Customer c = new Customer();
        c.tenantId = tenantId;
        apply(c, request);
        return CustomerResponse.of(customers.save(c));
    }

    @PutMapping("/{id}")
    @Transactional
    public CustomerResponse update(@PathVariable Long id, @Valid @RequestBody CustomerRequest request) {
        Customer c = find(id);
        if (!c.email.equalsIgnoreCase(request.email().trim())
                && customers.existsByTenantIdAndEmailIgnoreCase(c.tenantId, request.email().trim())) {
            throw new FieldValidationException(Map.of("email", "A customer with this email already exists"));
        }
        apply(c, request);
        return CustomerResponse.of(customers.save(c));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    @Operation(summary = "Delete a customer (admin only, refused when the customer has invoices)")
    public void delete(@PathVariable Long id) {
        if (!defects.on(Defect.ROLE_DELETE)) {
            CurrentUser.get().requireAdmin();
        }
        Customer c = find(id);
        if (invoices.existsByCustomerId(c.id)) {
            throw new ConflictException("This customer has invoices and cannot be deleted.");
        }
        customers.delete(c);
    }

    private Customer find(Long id) {
        return customers.findByIdAndTenantId(id, CurrentUser.get().tenantId())
                .orElseThrow(() -> new NotFoundException("Customer " + id + " was not found."));
    }

    private static void apply(Customer c, CustomerRequest r) {
        c.name = r.name().trim();
        c.email = r.email().trim().toLowerCase();
        c.phone = blankToNull(r.phone());
        c.city = blankToNull(r.city());
        c.country = blankToNull(r.country());
        c.vatNumber = blankToNull(r.vatNumber());
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
