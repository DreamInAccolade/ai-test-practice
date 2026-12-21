package com.invoicelab.repo;

import com.invoicelab.domain.Invoice;
import com.invoicelab.domain.InvoiceStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    Optional<Invoice> findByIdAndTenantId(Long id, Long tenantId);

    @Query("""
        select i from Invoice i where i.tenantId = :tenantId
        and (:status is null or i.status = :status)
        and (:customerId is null or i.customer.id = :customerId)
        and (lower(i.number) like lower(concat('%', :q, '%')) or lower(i.customer.name) like lower(concat('%', :q, '%')))""")
    Page<Invoice> search(Long tenantId, String q, InvoiceStatus status, Long customerId, Pageable pageable);

    List<Invoice> findByTenantId(Long tenantId);
    List<Invoice> findTop5ByTenantIdOrderByIssueDateDescIdDesc(Long tenantId);
    boolean existsByCustomerId(Long customerId);
    long countByTenantId(Long tenantId);

    @Query("select coalesce(max(i.number), '') from Invoice i where i.tenantId = :tenantId and i.number like concat(:prefix, '%')")
    String maxNumber(Long tenantId, String prefix);
}
