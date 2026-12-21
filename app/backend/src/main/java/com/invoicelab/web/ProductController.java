package com.invoicelab.web;

import com.invoicelab.domain.Product;
import com.invoicelab.repo.ProductRepository;
import com.invoicelab.security.CurrentUser;
import com.invoicelab.web.ApiExceptions.*;
import com.invoicelab.web.Dtos.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/products")
@Tag(name = "Products")
public class ProductController {
    private static final Set<String> SORTABLE = Set.of("name", "sku", "unitPrice", "id");
    private final ProductRepository products;

    public ProductController(ProductRepository products) {
        this.products = products;
    }

    @GetMapping
    @Operation(summary = "Search products by name or SKU, with pages")
    public PageResponse<ProductResponse> list(@RequestParam(defaultValue = "") String q,
                                              @RequestParam(defaultValue = "0") int page,
                                              @RequestParam(defaultValue = "10") int size,
                                              @RequestParam(defaultValue = "name,asc") String sort) {
        return PageResponse.of(products.search(CurrentUser.get().tenantId(), q.trim(),
                Paging.of(page, size, sort, SORTABLE, "name")), ProductResponse::of);
    }

    @GetMapping("/{id}")
    public ProductResponse get(@PathVariable Long id) {
        return ProductResponse.of(find(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    @Operation(summary = "Create a product (admin only)")
    public ProductResponse create(@Valid @RequestBody ProductRequest request) {
        CurrentUser user = CurrentUser.get();
        user.requireAdmin();
        if (products.existsByTenantIdAndSkuIgnoreCase(user.tenantId(), request.sku())) {
            throw new FieldValidationException(Map.of("sku", "A product with this SKU already exists"));
        }
        Product p = new Product();
        p.tenantId = user.tenantId();
        apply(p, request);
        return ProductResponse.of(products.save(p));
    }

    @PutMapping("/{id}")
    @Transactional
    @Operation(summary = "Update a product (admin only)")
    public ProductResponse update(@PathVariable Long id, @Valid @RequestBody ProductRequest request) {
        CurrentUser.get().requireAdmin();
        Product p = find(id);
        if (!p.sku.equalsIgnoreCase(request.sku())
                && products.existsByTenantIdAndSkuIgnoreCase(p.tenantId, request.sku())) {
            throw new FieldValidationException(Map.of("sku", "A product with this SKU already exists"));
        }
        apply(p, request);
        return ProductResponse.of(products.save(p));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    @Operation(summary = "Delete a product (admin only). Existing invoice lines keep their copy of the price.")
    public void delete(@PathVariable Long id) {
        CurrentUser.get().requireAdmin();
        products.delete(find(id));
    }

    private Product find(Long id) {
        return products.findByIdAndTenantId(id, CurrentUser.get().tenantId())
                .orElseThrow(() -> new NotFoundException("Product " + id + " was not found."));
    }

    private static void apply(Product p, ProductRequest r) {
        p.sku = r.sku();
        p.name = r.name().trim();
        p.unitPrice = r.unitPrice();
        p.taxRate = r.taxRate();
        p.active = r.active() == null || r.active();
    }
}
