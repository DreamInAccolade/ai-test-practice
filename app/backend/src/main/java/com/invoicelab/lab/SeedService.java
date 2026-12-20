package com.invoicelab.lab;

import com.invoicelab.domain.*;
import com.invoicelab.repo.*;
import com.invoicelab.web.Dtos.InvoiceLineRequest;
import com.invoicelab.web.Dtos.InvoiceRequest;
import com.invoicelab.web.InvoiceService;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * Synthetic, deterministic data. The same rows, ids and amounts come back after every reset,
 * so tests can rely on them. Dates are relative to today. No real person or company is used.
 */
@Service
public class SeedService {
    public static final String PASSWORD = "Invoice!Lab1";

    private static final String[] COMPANY_A = {"Northwind", "Bluepeak", "Silverline", "Greenfield", "Redstone",
            "Brightwave", "Ironbridge", "Clearwater", "Goldcrest", "Stonegate", "Maplewood", "Skyline", "Oakridge"};
    private static final String[] COMPANY_B = {"Logistics", "Studios", "Consulting", "Foods", "Robotics", "Media",
            "Labs", "Travel", "Energy", "Textiles"};
    private static final String[][] CITIES = {{"Paris", "France"}, {"Lyon", "France"}, {"Berlin", "Germany"},
            {"Madrid", "Spain"}, {"Milan", "Italy"}, {"Lisbon", "Portugal"}, {"Brussels", "Belgium"},
            {"Amsterdam", "Netherlands"}};
    private static final String[][] PRODUCTS = {
            {"CONS-HOUR", "Consulting hour", "120.00", "20.00"}, {"DEV-DAY", "Development day", "640.00", "20.00"},
            {"AUDIT-STD", "Standard audit", "1490.00", "20.00"}, {"TRAIN-SEAT", "Training seat", "349.99", "20.00"},
            {"SUPPORT-M", "Monthly support", "89.90", "20.00"}, {"HOST-BASIC", "Basic hosting", "19.99", "20.00"},
            {"HOST-PRO", "Pro hosting", "59.95", "20.00"}, {"BOOK-GUIDE", "Printed guide", "24.50", "5.50"},
            {"EBOOK-QA", "QA handbook (ebook)", "14.99", "5.50"}, {"LIC-TEAM", "Team licence", "299.00", "20.00"},
            {"WORKSHOP", "On-site workshop", "2150.00", "10.00"}, {"DOMAIN-YR", "Domain name, 1 year", "12.49", "20.00"}};

    private final JdbcTemplate jdbc;
    private final TenantRepository tenants;
    private final UserRepository users;
    private final CustomerRepository customers;
    private final ProductRepository products;
    private final InvoiceService invoiceService;
    private final PasswordEncoder passwords;
    private final Defects defects;

    public SeedService(JdbcTemplate jdbc, TenantRepository tenants, UserRepository users,
                       CustomerRepository customers, ProductRepository products, InvoiceService invoiceService,
                       PasswordEncoder passwords, Defects defects) {
        this.defects = defects;
        this.jdbc = jdbc; this.tenants = tenants; this.users = users; this.customers = customers;
        this.products = products; this.invoiceService = invoiceService; this.passwords = passwords;
    }

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void seedIfEmpty() {
        if (tenants.count() == 0) {
            seed();
        }
    }

    /** Wipes every table, restarts the id counters and loads the seed data again. */
    @Transactional
    public void reset() {
        jdbc.execute("truncate table invoice_lines, invoices, products, customers, users, tenants restart identity cascade");
        seed();
    }

    private void seed() {
        // The seed data is always healthy: planted defects are paused while it is written.
        var active = defects.active();
        defects.set(java.util.List.of());
        try {
            writeSeedData();
        } finally {
            defects.set(active);
        }
    }

    private void writeSeedData() {
        String hash = passwords.encode(PASSWORD);
        Tenant acme = tenants.save(new Tenant("Acme Trading"));
        Tenant globex = tenants.save(new Tenant("Globex Services"));
        users.save(new AppUser(acme.id, "admin@acme.test", "Alice Admin", hash, Role.ADMIN));
        users.save(new AppUser(acme.id, "accountant@acme.test", "Adam Accountant", hash, Role.ACCOUNTANT));
        users.save(new AppUser(globex.id, "admin@globex.test", "Gina Admin", hash, Role.ADMIN));
        Tenant umbrella = tenants.save(new Tenant("Umbrella Retail"));
        users.save(new AppUser(umbrella.id, "admin@umbrella.test", "Uma Admin", hash, Role.ADMIN));
        users.save(new AppUser(umbrella.id, "accountant@umbrella.test", "Umar Accountant", hash, Role.ACCOUNTANT));
        // Acme is the sandbox where tests create and change data.
        seedTenant(acme.id, 37, 12, 45, new Random(42));
        // Globex is a small second company, used to prove that tenants cannot see each other.
        seedTenant(globex.id, 5, 3, 4, new Random(7));
        // Umbrella is the stable company: tests only read it, so its counts and totals never move.
        seedTenant(umbrella.id, 23, 12, 18, new Random(99));
    }

    private void seedTenant(long tenantId, int customerCount, int productCount, int invoiceCount, Random random) {
        List<Customer> tenantCustomers = new ArrayList<>();
        for (int i = 0; i < customerCount; i++) {
            Customer c = new Customer();
            String name = COMPANY_A[i % COMPANY_A.length] + " " + COMPANY_B[(i / COMPANY_A.length + i) % COMPANY_B.length];
            String[] place = CITIES[i % CITIES.length];
            c.tenantId = tenantId;
            c.name = name;
            c.email = "billing@" + name.toLowerCase().replace(' ', '-') + ".example";
            c.phone = String.format("+33 1 55 50 %02d %02d", i, (i * 7) % 100);
            c.city = place[0];
            c.country = place[1];
            c.vatNumber = i % 3 == 0 ? null : String.format("FR%011d", 10000000000L + tenantId * 1000 + i);
            tenantCustomers.add(customers.save(c));
        }
        List<Product> tenantProducts = new ArrayList<>();
        for (int i = 0; i < productCount; i++) {
            Product p = new Product();
            p.tenantId = tenantId;
            p.sku = PRODUCTS[i][0];
            p.name = PRODUCTS[i][1];
            p.unitPrice = new BigDecimal(PRODUCTS[i][2]);
            p.taxRate = new BigDecimal(PRODUCTS[i][3]);
            tenantProducts.add(products.save(p));
        }
        LocalDate today = LocalDate.now();
        for (int i = 0; i < invoiceCount; i++) {
            LocalDate issue = today.minusDays(90L - i * 2L);
            List<InvoiceLineRequest> lines = new ArrayList<>();
            int lineCount = 1 + random.nextInt(3);
            for (int l = 0; l < lineCount; l++) {
                Product p = tenantProducts.get(random.nextInt(tenantProducts.size()));
                lines.add(new InvoiceLineRequest(p.id, null, 1 + random.nextInt(5), null, null));
            }
            Customer customer = tenantCustomers.get(random.nextInt(tenantCustomers.size()));
            Invoice invoice = invoiceService.create(tenantId,
                    new InvoiceRequest(customer.id, issue, issue.plusDays(30), null, lines));
            // Oldest invoices are mostly paid, the middle ones sent (some now overdue), the newest stay drafts.
            int bucket = i * 10 / invoiceCount;
            if (bucket < 5) {
                invoiceService.changeStatus(invoice, InvoiceStatus.SENT);
                if (i % 9 == 4) {
                    invoiceService.changeStatus(invoice, InvoiceStatus.CANCELLED);
                } else {
                    invoiceService.changeStatus(invoice, InvoiceStatus.PAID);
                    invoice.paidDate = issue.plusDays(12 + (i % 10));
                }
            } else if (bucket < 8) {
                invoiceService.changeStatus(invoice, InvoiceStatus.SENT);
            }
        }
    }
}
