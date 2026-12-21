package com.invoicelab.repo;

import com.invoicelab.domain.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {
    Optional<Product> findByIdAndTenantId(Long id, Long tenantId);

    @Query("""
        select p from Product p where p.tenantId = :tenantId and
        (lower(p.name) like lower(concat('%', :q, '%')) or lower(p.sku) like lower(concat('%', :q, '%')))""")
    Page<Product> search(Long tenantId, String q, Pageable pageable);

    boolean existsByTenantIdAndSkuIgnoreCase(Long tenantId, String sku);
    long countByTenantId(Long tenantId);
}
