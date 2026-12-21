package com.invoicelab.web;

import com.invoicelab.domain.Invoice;
import com.invoicelab.domain.InvoiceStatus;
import com.invoicelab.lab.Defect;
import com.invoicelab.lab.Defects;
import com.invoicelab.repo.CustomerRepository;
import com.invoicelab.repo.InvoiceRepository;
import com.invoicelab.repo.ProductRepository;
import com.invoicelab.security.CurrentUser;
import com.invoicelab.web.Dtos.DashboardResponse;
import com.invoicelab.web.Dtos.InvoiceSummary;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@RestController
@RequestMapping("/api/dashboard")
@Tag(name = "Dashboard")
public class DashboardController {
    private final CustomerRepository customers;
    private final ProductRepository products;
    private final InvoiceRepository invoices;
    private final Defects defects;

    public DashboardController(CustomerRepository customers, ProductRepository products,
                               InvoiceRepository invoices, Defects defects) {
        this.customers = customers; this.products = products; this.invoices = invoices; this.defects = defects;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public DashboardResponse dashboard() throws InterruptedException {
        if (defects.on(Defect.SLOW_DASHBOARD)) {
            Thread.sleep(ThreadLocalRandom.current().nextLong(1500, 4000));
        }
        long tenantId = CurrentUser.get().tenantId();
        List<Invoice> all = invoices.findByTenantId(tenantId);
        LocalDate today = LocalDate.now();
        return new DashboardResponse(
                customers.countByTenantId(tenantId),
                products.countByTenantId(tenantId),
                all.size(),
                count(all, InvoiceStatus.DRAFT), count(all, InvoiceStatus.SENT),
                count(all, InvoiceStatus.PAID), count(all, InvoiceStatus.CANCELLED),
                all.stream().filter(i -> i.isOverdue(today)).count(),
                sum(all, InvoiceStatus.PAID), sum(all, InvoiceStatus.SENT),
                invoices.findTop5ByTenantIdOrderByIssueDateDescIdDesc(tenantId).stream()
                        .map(InvoiceSummary::of).toList());
    }

    private static long count(List<Invoice> all, InvoiceStatus status) {
        return all.stream().filter(i -> i.status == status).count();
    }

    private static BigDecimal sum(List<Invoice> all, InvoiceStatus status) {
        return all.stream().filter(i -> i.status == status).map(i -> i.total)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
