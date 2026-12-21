package com.invoicelab.web;

import com.invoicelab.domain.Invoice;
import com.invoicelab.domain.InvoiceStatus;
import com.invoicelab.lab.Defect;
import com.invoicelab.lab.Defects;
import com.invoicelab.repo.InvoiceRepository;
import com.invoicelab.security.CurrentUser;
import com.invoicelab.web.ApiExceptions.*;
import com.invoicelab.web.Dtos.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.Set;

@RestController
@RequestMapping("/api/invoices")
@Tag(name = "Invoices")
public class InvoiceController {
    private static final Set<String> SORTABLE = Set.of("number", "issueDate", "dueDate", "total", "status", "id");
    private final InvoiceRepository invoices;
    private final InvoiceService service;
    private final Defects defects;

    public InvoiceController(InvoiceRepository invoices, InvoiceService service, Defects defects) {
        this.invoices = invoices; this.service = service; this.defects = defects;
    }

    @GetMapping
    @Transactional(readOnly = true)
    @Operation(summary = "Search invoices by number or customer name, filter by status or customer, with pages")
    public PageResponse<InvoiceSummary> list(@RequestParam(defaultValue = "") String q,
                                             @RequestParam(required = false) InvoiceStatus status,
                                             @RequestParam(required = false) Long customerId,
                                             @RequestParam(defaultValue = "0") int page,
                                             @RequestParam(defaultValue = "10") int size,
                                             @RequestParam(defaultValue = "number,desc") String sort) {
        return PageResponse.of(invoices.search(CurrentUser.get().tenantId(), q.trim(), status, customerId,
                Paging.of(page, size, sort, SORTABLE, "number")), InvoiceSummary::of);
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public InvoiceResponse get(@PathVariable Long id) {
        if (defects.on(Defect.TENANT_LEAK)) {
            return InvoiceResponse.of(invoices.findById(id)
                    .orElseThrow(() -> new NotFoundException("Invoice " + id + " was not found.")));
        }
        return InvoiceResponse.of(find(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    @Operation(summary = "Create a draft invoice. Totals are computed by the server.")
    public InvoiceResponse create(@Valid @RequestBody InvoiceRequest request) {
        return InvoiceResponse.of(service.create(CurrentUser.get().tenantId(), request));
    }

    @PutMapping("/{id}")
    @Transactional
    @Operation(summary = "Replace a draft invoice. Answers 409 when the invoice is no longer a draft.")
    public InvoiceResponse update(@PathVariable Long id, @Valid @RequestBody InvoiceRequest request) {
        return InvoiceResponse.of(service.update(find(id), request));
    }

    @PatchMapping("/{id}/status")
    @Transactional
    @Operation(summary = "Move an invoice: DRAFT to SENT or CANCELLED, SENT to PAID or CANCELLED")
    public InvoiceResponse changeStatus(@PathVariable Long id, @Valid @RequestBody StatusRequest request) {
        return InvoiceResponse.of(service.changeStatus(find(id), request.status()));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    @Operation(summary = "Delete a draft invoice (admin only)")
    public void delete(@PathVariable Long id) {
        CurrentUser.get().requireAdmin();
        Invoice invoice = find(id);
        if (invoice.status != InvoiceStatus.DRAFT) {
            throw new ConflictException("Only a draft invoice can be deleted.");
        }
        invoices.delete(invoice);
    }

    private Invoice find(Long id) {
        return invoices.findByIdAndTenantId(id, CurrentUser.get().tenantId())
                .orElseThrow(() -> new NotFoundException("Invoice " + id + " was not found."));
    }
}
